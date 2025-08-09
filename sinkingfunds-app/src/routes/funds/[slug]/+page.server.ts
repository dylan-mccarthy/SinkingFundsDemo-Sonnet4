import { prisma } from '$lib/db';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load = (async ({ params }) => {
	const fundId = params.slug;

	// Get fund details
	const fund = await prisma.fund.findUnique({
		where: { id: fundId }
	});

	if (!fund) {
		throw error(404, 'Fund not found');
	}

	// Get all transactions for this fund
	const transactions = await prisma.transaction.findMany({
		where: {
			fundId: fundId
		},
		orderBy: {
			date: 'desc'
		}
	});

	// Calculate balance history and current balance
	let runningBalance = 0;
	const balanceHistory: Array<{
		date: Date;
		balance: number;
		transaction?: (typeof transactions)[0];
	}> = [];

	// Process transactions in chronological order for balance calculation
	const chronologicalTransactions = [...transactions].reverse();

	for (const transaction of chronologicalTransactions) {
		// Apply transaction to running balance
		switch (transaction.type) {
			case 'ALLOCATION':
			case 'INCOME':
			case 'TRANSFER_IN':
				runningBalance += transaction.amountCents;
				break;
			case 'EXPENSE':
			case 'TRANSFER_OUT':
				runningBalance -= transaction.amountCents;
				break;
		}

		balanceHistory.push({
			date: transaction.date,
			balance: runningBalance,
			transaction
		});
	}

	// Reverse to show most recent first for display
	balanceHistory.reverse();

	// Calculate statistics
	const totalIncome = transactions
		.filter((t) => ['ALLOCATION', 'INCOME', 'TRANSFER_IN'].includes(t.type))
		.reduce((sum, t) => sum + t.amountCents, 0);

	const totalExpenses = transactions
		.filter((t) => ['EXPENSE', 'TRANSFER_OUT'].includes(t.type))
		.reduce((sum, t) => sum + t.amountCents, 0);

	const currentBalance = runningBalance;
	const progressToTarget = fund.targetCents ? (currentBalance / fund.targetCents) * 100 : null;

	// Get monthly spending patterns (last 6 months)
	const sixMonthsAgo = new Date();
	sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

	const recentTransactions = transactions.filter((t) => t.date >= sixMonthsAgo);
	const monthlySpending = new Map<string, number>();

	recentTransactions.forEach((transaction) => {
		const monthKey = `${transaction.date.getFullYear()}-${String(transaction.date.getMonth() + 1).padStart(2, '0')}`;

		if (transaction.type === 'EXPENSE') {
			monthlySpending.set(monthKey, (monthlySpending.get(monthKey) || 0) + transaction.amountCents);
		}
	});

	return {
		fund,
		transactions,
		balanceHistory,
		stats: {
			currentBalance,
			totalIncome,
			totalExpenses,
			progressToTarget,
			transactionCount: transactions.length
		},
		monthlySpending: Array.from(monthlySpending.entries()).map(([month, amount]) => ({
			month,
			amount
		}))
	};
}) satisfies PageServerLoad;
