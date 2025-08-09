import { getCurrentPeriod, executeStartOfMonth, getPeriodSummary } from '$lib/periods';
import { prisma } from '$lib/db';
import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load = (async ({ url, params }) => {
	const userId = 'demo-user'; // TODO: Get from auth session

	// Get current period info
	const currentPeriod = await getCurrentPeriod(userId);
	
	// Get period summary
	const summary = await getPeriodSummary(userId, currentPeriod.year, currentPeriod.month);

	// Get recent periods for history
	const recentPeriods = await prisma.period.findMany({
		where: { userId },
		orderBy: [
			{ year: 'desc' },
			{ month: 'desc' }
		],
		take: 6
	});

	return {
		currentPeriod,
		summary,
		recentPeriods: recentPeriods.map(p => ({
			id: p.id,
			year: p.year,
			month: p.month,
			status: p.status,
			startedAt: p.startedAt.toISOString(),
			closedAt: p.closedAt?.toISOString()
		})),
		monthlyDeposit: 300000 // TODO: Get from user settings (default $3000)
	};
}) satisfies PageServerLoad;

export const actions = {
	startMonth: async ({ request }) => {
		const userId = 'demo-user'; // TODO: Get from auth session
		const formData = await request.formData();
		const depositCents = parseInt(formData.get('depositCents') as string) || 300000;

		try {
			const result = await executeStartOfMonth(userId, depositCents);
			return {
				success: true,
				result
			};
		} catch (error) {
			console.error('Start month error:', error);
			return {
				success: false,
				error: 'Failed to start month'
			};
		}
	},

	closePeriod: async ({ request }) => {
		const userId = 'demo-user'; // TODO: Get from auth session
		const formData = await request.formData();
		const year = parseInt(formData.get('year') as string);
		const month = parseInt(formData.get('month') as string);

		try {
			const { closePeriod } = await import('$lib/periods');
			await closePeriod(userId, year, month);
			return {
				success: true
			};
		} catch (error) {
			console.error('Close period error:', error);
			return {
				success: false,
				error: 'Failed to close period'
			};
		}
	},

	reopenPeriod: async ({ request }) => {
		const userId = 'demo-user'; // TODO: Get from auth session
		const formData = await request.formData();
		const year = parseInt(formData.get('year') as string);
		const month = parseInt(formData.get('month') as string);

		try {
			const { reopenPeriod } = await import('$lib/periods');
			await reopenPeriod(userId, year, month);
			return {
				success: true
			};
		} catch (error) {
			console.error('Reopen period error:', error);
			return {
				success: false,
				error: 'Failed to reopen period'
			};
		}
	}
} satisfies Actions;
