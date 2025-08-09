import { prisma } from '$lib/db';
import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';

export const load = (async ({ url }) => {
	const funds = await prisma.fund.findMany({
		where: { active: true },
		orderBy: { name: 'asc' }
	});

	const selectedFundId = url.searchParams.get('fund');

	return {
		funds,
		selectedFundId
	};
}) satisfies PageServerLoad;

export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const type = data.get('type') as string;
		const amountCents = data.get('amountCents') as string;
		const date = data.get('date') as string;
		const payee = data.get('payee') as string;
		const note = data.get('note') as string;
		const fundId = data.get('fundId') as string;
		const tags = data.get('tags') as string;

		// Basic validation
		if (!type || !amountCents || !date) {
			return fail(400, { missing: true });
		}

		if (!fundId && (type === 'EXPENSE' || type === 'INCOME')) {
			return fail(400, { error: 'Fund is required for expenses and income' });
		}

		try {
			const parsedTags = tags
				? tags
						.split(',')
						.map((t) => t.trim())
						.filter(Boolean)
				: [];

			await prisma.transaction.create({
				data: {
					userId: 'temp-user', // TODO: Replace with real user ID from session
					type: type as any,
					amountCents: parseInt(amountCents, 10),
					date: new Date(date),
					payee: payee?.trim() || null,
					note: note?.trim() || null,
					fundId: fundId || null,
					tags: parsedTags.length > 0 ? JSON.stringify(parsedTags) : null
				}
			});

			throw redirect(302, '/transactions');
		} catch (error) {
			console.error('Error creating transaction:', error);
			return fail(500, { error: 'Failed to create transaction' });
		}
	}
} satisfies Actions;
