import { prisma } from '$lib/server/prisma';
import type { PageServerLoad } from './$types';

export const load = (async () => {
	// Get all active funds
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		}
	});

	// Get recent transactions (last 10)
	const recentTransactions = await prisma.transaction.findMany({
		take: 10,
		orderBy: {
			date: 'desc'
		}
	});

	// Get fund names for the transactions
	const fundIds = [...new Set(recentTransactions.map(t => t.fundId).filter((id): id is string => id !== null))];
	const fundMap = new Map();
	
	if (fundIds.length > 0) {
		const transactionFunds = await prisma.fund.findMany({
			where: {
				id: {
					in: fundIds
				}
			},
			select: {
				id: true,
				name: true
			}
		});
		
		transactionFunds.forEach(fund => {
			fundMap.set(fund.id, fund.name);
		});
	}

	// Calculate total balance from all transactions
	// This is a simple calculation - in a real app you'd want to optimize this
	let totalBalance = 0;
	for (const fund of funds) {
		const transactions = await prisma.transaction.findMany({
			where: {
				fundId: fund.id
			}
		});
		
		const balance = transactions.reduce((sum, transaction) => {
			if (transaction.type === 'INCOME' || transaction.type === 'ALLOCATION') {
				return sum + transaction.amountCents;
			} else if (transaction.type === 'EXPENSE') {
				return sum - transaction.amountCents;
			}
			return sum;
		}, 0);
		
		totalBalance += balance;
	}

	// Format recent transactions for display
	const formattedTransactions = recentTransactions.map(transaction => ({
		id: transaction.id,
		type: transaction.type,
		amountCents: transaction.amountCents,
		payee: transaction.payee,
		fundName: transaction.fundId ? fundMap.get(transaction.fundId) : null,
		date: transaction.date,
		note: transaction.note
	}));

	return {
		funds,
		totalBalance,
		fundsCount: funds.length,
		recentTransactions: formattedTransactions,
		monthlyDeposit: 150000 // TODO: Make this configurable in settings
	};
}) satisfies PageServerLoad;
