import { prisma } from './db';
import type { PeriodStatus } from './types';

/**
 * Period Management Library
 * Handles automatic period creation, rollover, and start-of-month jobs
 */

export interface PeriodInfo {
	id: string;
	year: number;
	month: number;
	status: PeriodStatus;
	startedAt: Date;
	closedAt?: Date;
}

export interface RolloverResult {
	periodId: string;
	fundBalances: Record<string, number>;
	totalRollover: number;
}

/**
 * Get the current period, creating it if it doesn't exist
 */
export async function getCurrentPeriod(userId: string): Promise<PeriodInfo> {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth() + 1; // JavaScript months are 0-indexed

	// Try to find existing period
	let period = await prisma.period.findUnique({
		where: {
			userId_year_month: {
				userId,
				year,
				month
			}
		}
	});

	// Create period if it doesn't exist
	if (!period) {
		period = await prisma.period.create({
			data: {
				userId,
				year,
				month,
				status: 'OPEN',
				startedAt: new Date()
			}
		});
	}

	return {
		id: period.id,
		year: period.year,
		month: period.month,
		status: period.status as PeriodStatus,
		startedAt: period.startedAt,
		closedAt: period.closedAt || undefined
	};
}

/**
 * Get period by year and month
 */
export async function getPeriod(userId: string, year: number, month: number): Promise<PeriodInfo | null> {
	const period = await prisma.period.findUnique({
		where: {
			userId_year_month: {
				userId,
				year,
				month
			}
		}
	});

	if (!period) return null;

	return {
		id: period.id,
		year: period.year,
		month: period.month,
		status: period.status as PeriodStatus,
		startedAt: period.startedAt,
		closedAt: period.closedAt || undefined
	};
}

/**
 * Calculate fund balances for a specific period
 */
export async function calculateFundBalances(userId: string, periodId?: string): Promise<Record<string, number>> {
	const whereClause: any = { userId };
	if (periodId) {
		whereClause.OR = [
			{ periodId },
			{ periodId: null } // Include transactions without period (historical)
		];
	}

	// Get all transactions for the user/period
	const transactions = await prisma.transaction.findMany({
		where: whereClause,
		include: {
			// We need to know which fund each transaction belongs to
		}
	});

	const balances: Record<string, number> = {};

	// Calculate balance for each fund
	for (const tx of transactions) {
		if (!tx.fundId) continue;

		if (!balances[tx.fundId]) {
			balances[tx.fundId] = 0;
		}

		// Apply transaction based on type
		switch (tx.type) {
			case 'ALLOCATION':
			case 'INCOME':
			case 'TRANSFER_IN':
				balances[tx.fundId] += tx.amountCents;
				break;
			case 'EXPENSE':
			case 'TRANSFER_OUT':
				balances[tx.fundId] -= tx.amountCents;
				break;
		}
	}

	return balances;
}

/**
 * Calculate rollover amounts from previous period
 */
export async function calculateRollover(userId: string, currentYear: number, currentMonth: number): Promise<RolloverResult> {
	// Get previous period
	let prevYear = currentYear;
	let prevMonth = currentMonth - 1;
	
	if (prevMonth === 0) {
		prevMonth = 12;
		prevYear--;
	}

	const prevPeriod = await getPeriod(userId, prevYear, prevMonth);
	const currentPeriod = await getCurrentPeriod(userId);

	// Calculate balances from previous period
	const fundBalances = prevPeriod 
		? await calculateFundBalances(userId, prevPeriod.id)
		: {};

	const totalRollover = Object.values(fundBalances).reduce((sum, balance) => sum + balance, 0);

	return {
		periodId: currentPeriod.id,
		fundBalances,
		totalRollover
	};
}

/**
 * Execute start-of-month job: rollover + allocations
 */
export async function executeStartOfMonth(userId: string, depositCents: number): Promise<{
	periodId: string;
	rolloverResult: RolloverResult;
	allocationRunId?: string;
}> {
	const currentPeriod = await getCurrentPeriod(userId);
	
	// 1. Calculate rollover from previous month
	const rolloverResult = await calculateRollover(userId, currentPeriod.year, currentPeriod.month);

	// 2. Get active allocation rules
	const allocationRules = await prisma.allocationRule.findMany({
		where: {
			userId,
			active: true
		},
		orderBy: {
			priority: 'asc'
		}
	});

	// 3. Execute allocations if we have rules and deposit
	let allocationRunId: string | undefined;
	
	if (allocationRules.length > 0 && depositCents > 0) {
		// Create allocation run
		const allocationRun = await prisma.allocationRun.create({
			data: {
				userId,
				periodId: currentPeriod.id,
				depositCents,
				executedAt: new Date(),
				hash: `${currentPeriod.id}-${Date.now()}`
			}
		});

		allocationRunId = allocationRun.id;

		// Process each allocation rule
		let remainingDeposit = depositCents;

		for (const rule of allocationRules) {
			let allocationAmount = 0;

			if (rule.mode === 'FIXED' && rule.fixedCents) {
				allocationAmount = Math.min(rule.fixedCents, remainingDeposit);
			} else if (rule.mode === 'PERCENT' && rule.percentBp) {
				allocationAmount = Math.floor((depositCents * rule.percentBp) / 10000);
				allocationAmount = Math.min(allocationAmount, remainingDeposit);
			}

			if (allocationAmount > 0) {
				// Create allocation line
				await prisma.allocationLine.create({
					data: {
						allocationRunId: allocationRun.id,
						fundId: rule.fundId,
						amountCents: allocationAmount
					}
				});

				// Create allocation transaction
				await prisma.transaction.create({
					data: {
						userId,
						periodId: currentPeriod.id,
						fundId: rule.fundId,
						type: 'ALLOCATION',
						amountCents: allocationAmount,
						date: new Date(),
						note: `Monthly allocation - ${rule.mode === 'FIXED' ? '$' + (rule.fixedCents! / 100).toFixed(2) : (rule.percentBp! / 100).toFixed(1) + '%'}`
					}
				});

				remainingDeposit -= allocationAmount;
			}

			if (remainingDeposit <= 0) break;
		}
	}

	return {
		periodId: currentPeriod.id,
		rolloverResult,
		allocationRunId
	};
}

/**
 * Close a period (prevent further modifications)
 */
export async function closePeriod(userId: string, year: number, month: number): Promise<PeriodInfo> {
	const period = await prisma.period.update({
		where: {
			userId_year_month: {
				userId,
				year,
				month
			}
		},
		data: {
			status: 'CLOSED',
			closedAt: new Date()
		}
	});

	return {
		id: period.id,
		year: period.year,
		month: period.month,
		status: period.status as PeriodStatus,
		startedAt: period.startedAt,
		closedAt: period.closedAt || undefined
	};
}

/**
 * Reopen a closed period
 */
export async function reopenPeriod(userId: string, year: number, month: number): Promise<PeriodInfo> {
	const period = await prisma.period.update({
		where: {
			userId_year_month: {
				userId,
				year,
				month
			}
		},
		data: {
			status: 'OPEN',
			closedAt: null
		}
	});

	return {
		id: period.id,
		year: period.year,
		month: period.month,
		status: period.status as PeriodStatus,
		startedAt: period.startedAt,
		closedAt: period.closedAt || undefined
	};
}

/**
 * Get period summary for display
 */
export async function getPeriodSummary(userId: string, year: number, month: number) {
	const period = await getPeriod(userId, year, month);
	if (!period) return null;

	const fundBalances = await calculateFundBalances(userId, period.id);
	const totalBalance = Object.values(fundBalances).reduce((sum, balance) => sum + balance, 0);

	// Get allocation runs for this period
	const allocationRuns = await prisma.allocationRun.findMany({
		where: {
			userId,
			periodId: period.id
		},
		include: {
			AllocationLine: true
		}
	});

	return {
		period,
		fundBalances,
		totalBalance,
		allocationRuns
	};
}
