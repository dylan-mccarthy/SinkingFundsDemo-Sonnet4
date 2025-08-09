import { prisma } from '$lib/server/prisma';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const description = data.get('description') as string;
		const color = data.get('color') as string;
		const icon = data.get('icon') as string;
		const targetCents = data.get('targetCents') as string;
		const minReserveCents = data.get('minReserveCents') as string;

		// Basic validation
		if (!name || name.trim().length === 0) {
			return fail(400, { missing: true, name: 'Fund name is required' });
		}

		try {
			const fund = await prisma.fund.create({
				data: {
					userId: 'temp-user', // TODO: Replace with real user ID from session
					name: name.trim(),
					description: description?.trim() || null,
					color: color || null,
					icon: icon || null,
					targetCents: targetCents ? parseInt(targetCents, 10) : null,
					minReserveCents: minReserveCents ? parseInt(minReserveCents, 10) : null
				}
			});

			throw redirect(302, `/funds/${fund.id}`);
		} catch (error) {
			console.error('Error creating fund:', error);
			return fail(500, { error: 'Failed to create fund' });
		}
	}
} satisfies Actions;
