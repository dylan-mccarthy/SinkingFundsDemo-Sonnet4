import { prisma } from '$lib/db';
import { getCurrentPeriod } from '$lib/periods';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { createHash } from 'crypto';

export const load = (async () => {
	// Get all active funds
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		},
		orderBy: [
			{ displayOrder: 'asc' },
			{ name: 'asc' }
		]
	});

	// Get existing allocation rules
	const allocationRules = await prisma.allocationRule.findMany({
		where: {
			active: true
		},
		orderBy: {
			priority: 'asc'
		}
	});

	// Get the most recent allocation run to show history
	const recentAllocationRun = await prisma.allocationRun.findFirst({
		orderBy: {
			executedAt: 'desc'
		}
	});

	let recentAllocationLines: any[] = [];
	if (recentAllocationRun) {
		recentAllocationLines = await prisma.allocationLine.findMany({
			where: {
				allocationRunId: recentAllocationRun.id
			}
		});
	}

	// Get fund details for the allocation lines
	const fundIds = recentAllocationLines.map(line => line.fundId);
	const fundMap = new Map();
	
	if (fundIds.length > 0) {
		const linesFunds = await prisma.fund.findMany({
			where: {
				id: {
					in: fundIds
				}
			},
			select: {
				id: true,
				name: true,
				color: true,
				icon: true
			}
		});
		
		linesFunds.forEach(fund => {
			fundMap.set(fund.id, fund);
		});
	}

	// Format allocation lines for display
	const formattedAllocationLines = recentAllocationLines.map(line => ({
		...line,
		fund: fundMap.get(line.fundId)
	}));

	return {
		funds,
		allocationRules,
		recentAllocationRun,
		recentAllocationLines: formattedAllocationLines,
		monthlyDeposit: 150000 // TODO: Make this configurable
	};
}) satisfies PageServerLoad;

export const actions: Actions = {
	runAllocation: async ({ request }) => {
		const formData = await request.formData();
		const depositAmountStr = formData.get('depositAmount')?.toString();
		
		if (!depositAmountStr) {
			return { error: 'Deposit amount is required' };
		}
		
		const depositAmount = parseInt(depositAmountStr, 10);
		if (isNaN(depositAmount) || depositAmount <= 0) {
			return { error: 'Invalid deposit amount' };
		}

		try {
			// Get active allocation rules
			const allocationRules = await prisma.allocationRule.findMany({
				where: {
					active: true
				},
				orderBy: {
					priority: 'asc'
				}
			});

			// Calculate allocations
			const allocations: { fundId: string; amount: number }[] = [];
			let remainingAmount = depositAmount;

			for (const rule of allocationRules) {
				let amount = 0;
				
				if (rule.mode === 'FIXED' && rule.fixedCents) {
					amount = Math.min(rule.fixedCents, remainingAmount);
				} else if (rule.mode === 'PERCENT' && rule.percentBp) {
					// percentBp is basis points (100 basis points = 1%)
					amount = Math.floor((depositAmount * rule.percentBp) / 10000);
					amount = Math.min(amount, remainingAmount);
				}
				
				if (amount > 0) {
					allocations.push({
						fundId: rule.fundId,
						amount
					});
					remainingAmount -= amount;
				}
			}

			// Get or create current period
			const userId = 'demo-user-id'; // TODO: Get from session
			const currentPeriod = await getCurrentPeriod(userId);

			// Create allocation run record
			const hash = createHash('sha256')
				.update(`${depositAmount}-${Date.now()}-${JSON.stringify(allocations)}`)
				.digest('hex')
				.substring(0, 16);

			const allocationRun = await prisma.allocationRun.create({
				data: {
					userId,
					periodId: currentPeriod.id,
					depositCents: depositAmount,
					hash
				}
			});

			// Create allocation lines and corresponding transactions
			for (const allocation of allocations) {
				// Create allocation line
				await prisma.allocationLine.create({
					data: {
						allocationRunId: allocationRun.id,
						fundId: allocation.fundId,
						amountCents: allocation.amount
					}
				});

				// Create transaction
				await prisma.transaction.create({
					data: {
						userId,
						periodId: currentPeriod.id,
						fundId: allocation.fundId,
						type: 'ALLOCATION',
						amountCents: allocation.amount,
						date: new Date(),
						payee: 'Monthly Allocation',
						note: `Automatic allocation from ${hash}`
					}
				});
			}

			return { success: true, message: `Allocated ${depositAmount} cents across ${allocations.length} funds` };
		} catch (error) {
			console.error('Allocation error:', error);
			return { error: 'Failed to run allocation' };
		}
	}
};
