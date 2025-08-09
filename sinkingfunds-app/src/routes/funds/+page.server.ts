import { prisma } from '$lib/server/prisma';
import type { PageServerLoad } from './$types';

export const load = (async () => {
	const funds = await prisma.fund.findMany({
		where: {
			active: true
		},
		orderBy: [
			{ displayOrder: 'asc' },
			{ createdAt: 'asc' }
		]
	});

	return {
		funds
	};
}) satisfies PageServerLoad;
