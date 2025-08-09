import { prisma } from '$lib/server/prisma';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load = (async () => {
	// Get all active funds for the dropdown
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		},
		orderBy: [
			{ displayOrder: 'asc' },
			{ name: 'asc' }
		]
	});

	return {
		funds
	};
}) satisfies PageServerLoad;

export const actions: Actions = {
	createRule: async ({ request }) => {
		const formData = await request.formData();
		const fundId = formData.get('fundId')?.toString();
		const mode = formData.get('mode')?.toString();
		const priorityStr = formData.get('priority')?.toString();
		
		if (!fundId || !mode || !priorityStr) {
			return { error: 'All fields are required' };
		}

		const priority = parseInt(priorityStr, 10);
		if (isNaN(priority) || priority < 1) {
			return { error: 'Priority must be a positive number' };
		}

		try {
			let fixedCents = null;
			let percentBp = null;

			if (mode === 'FIXED') {
				const fixedCentsStr = formData.get('fixedCents')?.toString();
				if (!fixedCentsStr) {
					return { error: 'Fixed amount is required' };
				}
				fixedCents = parseInt(fixedCentsStr, 10);
				if (isNaN(fixedCents) || fixedCents <= 0) {
					return { error: 'Invalid fixed amount' };
				}
			} else if (mode === 'PERCENT') {
				const percentBpStr = formData.get('percentBp')?.toString();
				if (!percentBpStr) {
					return { error: 'Percentage is required' };
				}
				percentBp = parseInt(percentBpStr, 10);
				if (isNaN(percentBp) || percentBp <= 0 || percentBp > 10000) {
					return { error: 'Invalid percentage (must be between 0.01% and 100%)' };
				}
			}

			// Create the allocation rule
			await prisma.allocationRule.create({
				data: {
					userId: 'demo-user-id', // TODO: Get from session
					fundId,
					mode,
					fixedCents,
					percentBp,
					priority,
					active: true
				}
			});

			throw redirect(302, '/allocations');
		} catch (error) {
			if (error instanceof Response) {
				throw error; // Re-throw redirect
			}
			console.error('Create rule error:', error);
			return { error: 'Failed to create allocation rule' };
		}
	}
};
