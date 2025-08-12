import { prisma } from '$lib/db';
import { redirect, error } from '@sveltejs/kit';
import type { ServerLoad, Actions } from '@sveltejs/kit';

export const load: ServerLoad = async ({ params }) => {
	const ruleId = params.id as string;

	// Get the allocation rule
	const rule = await prisma.allocationRule.findUnique({
		where: { id: ruleId }
	});

	if (!rule) {
		throw error(404, 'Allocation rule not found');
	}

	// Get all active funds for the dropdown
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		},
		orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }]
	});

	return {
		rule,
		funds
	};
};

export const actions: Actions = {
	updateRule: async ({ request, params }) => {
		const ruleId = params.id as string;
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

			// Update the allocation rule
			await prisma.allocationRule.update({
				where: { id: ruleId },
				data: {
					fundId,
					mode,
					fixedCents,
					percentBp,
					priority
				}
			});

			redirect(302, '/allocations');
		} catch (error) {
			console.error('Update rule error:', error);
			return { error: 'Failed to update allocation rule' };
		}
	},

	deleteRule: async ({ params }) => {
		const ruleId = params.id as string;

		try {
			await prisma.allocationRule.delete({
				where: { id: ruleId }
			});

			redirect(302, '/allocations');
		} catch (error) {
			console.error('Delete rule error:', error);
			return { error: 'Failed to delete allocation rule' };
		}
	}
};
