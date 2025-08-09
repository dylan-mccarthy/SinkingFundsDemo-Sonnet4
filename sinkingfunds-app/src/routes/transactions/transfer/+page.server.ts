import { prisma } from '$lib/db';
import { getCurrentPeriod } from '$lib/periods';
import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { randomUUID } from 'crypto';

export const load = (async () => {
	// Get all active funds for source/destination selection
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		},
		orderBy: [
			{ displayOrder: 'asc' },
			{ name: 'asc' }
		]
	});

	// Calculate current balances for each fund
	const fundBalances = new Map();
	
	for (const fund of funds) {
		const transactions = await prisma.transaction.findMany({
			where: {
				fundId: fund.id
			}
		});

		let balance = 0;
		for (const tx of transactions) {
			switch (tx.type) {
				case 'ALLOCATION':
				case 'INCOME':
				case 'TRANSFER_IN':
					balance += tx.amountCents;
					break;
				case 'EXPENSE':
				case 'TRANSFER_OUT':
					balance -= tx.amountCents;
					break;
			}
		}
		
		fundBalances.set(fund.id, balance);
	}

	const fundsWithBalance = funds.map(fund => ({
		...fund,
		currentBalance: fundBalances.get(fund.id) || 0
	}));

	return {
		funds: fundsWithBalance
	};
}) satisfies PageServerLoad;

export const actions = {
	transfer: async ({ request }) => {
		const userId = 'demo-user-id'; // TODO: Get from session
		const formData = await request.formData();
		
		const fromFundId = formData.get('fromFundId')?.toString();
		const toFundId = formData.get('toFundId')?.toString();
		const amountCents = parseInt(formData.get('amountCents')?.toString() || '0');
		const note = formData.get('note')?.toString() || '';

		// Validation
		if (!fromFundId || !toFundId) {
			return { error: 'Source and destination funds are required' };
		}

		if (fromFundId === toFundId) {
			return { error: 'Cannot transfer to the same fund' };
		}

		if (amountCents <= 0) {
			return { error: 'Transfer amount must be greater than zero' };
		}

		try {
			// Get current period
			const currentPeriod = await getCurrentPeriod(userId);
			
			// Generate unique transfer group ID for atomic pairing
			const transferGroupId = randomUUID();
			const transferDate = new Date();

			// Check source fund balance
			const sourceTransactions = await prisma.transaction.findMany({
				where: { fundId: fromFundId }
			});

			let sourceBalance = 0;
			for (const tx of sourceTransactions) {
				switch (tx.type) {
					case 'ALLOCATION':
					case 'INCOME':
					case 'TRANSFER_IN':
						sourceBalance += tx.amountCents;
						break;
					case 'EXPENSE':
					case 'TRANSFER_OUT':
						sourceBalance -= tx.amountCents;
						break;
				}
			}

			if (sourceBalance < amountCents) {
				return { 
					error: `Insufficient funds. Available: $${(sourceBalance / 100).toFixed(2)}, Requested: $${(amountCents / 100).toFixed(2)}` 
				};
			}

			// Get fund details for transaction notes
			const [fromFund, toFund] = await Promise.all([
				prisma.fund.findUnique({ where: { id: fromFundId }, select: { name: true } }),
				prisma.fund.findUnique({ where: { id: toFundId }, select: { name: true } })
			]);

			// Create atomic transfer: TRANSFER_OUT from source
			const transferOut = await prisma.transaction.create({
				data: {
					userId,
					periodId: currentPeriod.id,
					fundId: fromFundId,
					type: 'TRANSFER_OUT',
					amountCents,
					date: transferDate,
					payee: `Transfer to ${toFund?.name || 'Fund'}`,
					note: note || `Transfer to ${toFund?.name || 'Fund'}`,
					transferGroupId
				}
			});

			// Create atomic transfer: TRANSFER_IN to destination  
			const transferIn = await prisma.transaction.create({
				data: {
					userId,
					periodId: currentPeriod.id,
					fundId: toFundId,
					type: 'TRANSFER_IN',
					amountCents,
					date: transferDate,
					payee: `Transfer from ${fromFund?.name || 'Fund'}`,
					note: note || `Transfer from ${fromFund?.name || 'Fund'}`,
					transferGroupId
				}
			});

			return { 
				success: true, 
				message: `Successfully transferred $${(amountCents / 100).toFixed(2)} from ${fromFund?.name} to ${toFund?.name}`,
				transferGroupId 
			};

		} catch (error) {
			console.error('Transfer error:', error);
			return { error: 'Failed to complete transfer' };
		}
	}
} satisfies Actions;
