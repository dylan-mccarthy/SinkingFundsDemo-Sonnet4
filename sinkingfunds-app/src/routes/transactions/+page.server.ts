import { prisma } from '$lib/db';
import type { PageServerLoad } from './$types';

export const load = (async ({ url }) => {
	const limit = 50;
	const page = parseInt(url.searchParams.get('page') || '1', 10);
	const offset = (page - 1) * limit;
	const fundId = url.searchParams.get('fund') || undefined;
	const type = url.searchParams.get('type') || undefined;

	const where = {
		...(fundId && { fundId }),
		...(type && { type: type as any })
	};

	const [transactions, funds, totalCount] = await Promise.all([
		prisma.transaction.findMany({
			where,
			orderBy: {
				date: 'desc'
			},
			take: limit,
			skip: offset
		}),
		prisma.fund.findMany({
			where: { active: true },
			select: { id: true, name: true, color: true, icon: true },
			orderBy: { name: 'asc' }
		}),
		prisma.transaction.count({ where })
	]);

	return {
		transactions,
		funds,
		pagination: {
			page,
			limit,
			totalCount,
			totalPages: Math.ceil(totalCount / limit)
		},
		filters: {
			fundId,
			type
		}
	};
}) satisfies PageServerLoad;
