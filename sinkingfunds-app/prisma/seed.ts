import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	console.log('🌱 Seeding database...');

	// Create a default user
	const user = await prisma.user.upsert({
		where: { email: 'demo@example.com' },
		update: {},
		create: {
			email: 'demo@example.com',
			passwordHash: 'demo-hash' // In a real app, this would be properly hashed
		}
	});

	// Create sample funds
	const funds = await Promise.all([
		prisma.fund.create({
			data: {
				userId: user.id,
				name: 'Emergency Fund',
				description: 'Fund for unexpected expenses',
				targetCents: 100000, // $1,000
				minReserveCents: 25000, // $250
				color: '#dc2626', // red-600
				icon: '🚨',
				displayOrder: 1,
				active: true
			}
		}),
		prisma.fund.create({
			data: {
				userId: user.id,
				name: 'Car Maintenance',
				description: 'Regular car maintenance and repairs',
				targetCents: 150000, // $1,500
				minReserveCents: 50000, // $500
				color: '#2563eb', // blue-600
				icon: '🚗',
				displayOrder: 2,
				active: true
			}
		}),
		prisma.fund.create({
			data: {
				userId: user.id,
				name: 'Home Repairs',
				description: 'House maintenance and improvements',
				targetCents: 300000, // $3,000
				minReserveCents: 100000, // $1,000
				color: '#16a34a', // green-600
				icon: '🏠',
				displayOrder: 3,
				active: true
			}
		}),
		prisma.fund.create({
			data: {
				userId: user.id,
				name: 'Vacation',
				description: 'Annual vacation and travel expenses',
				targetCents: 200000, // $2,000
				color: '#ca8a04', // yellow-600
				icon: '✈️',
				displayOrder: 4,
				active: true
			}
		})
	]);

	// Create some sample transactions
	const transactions = await Promise.all([
		prisma.transaction.create({
			data: {
				userId: user.id,
				fundId: funds[0].id, // Emergency Fund
				type: 'INCOME',
				amountCents: 25000, // $250
				date: new Date('2025-01-15'),
				payee: 'Monthly Savings Transfer',
				note: 'Regular monthly contribution'
			}
		}),
		prisma.transaction.create({
			data: {
				userId: user.id,
				fundId: funds[1].id, // Car Maintenance
				type: 'INCOME',
				amountCents: 10000, // $100
				date: new Date('2025-02-01'),
				payee: 'Monthly Car Fund',
				note: 'Regular contribution'
			}
		}),
		prisma.transaction.create({
			data: {
				userId: user.id,
				fundId: funds[1].id, // Car Maintenance
				type: 'EXPENSE',
				amountCents: 7500, // $75
				date: new Date('2025-02-10'),
				payee: 'QuickLube',
				note: 'Oil change and filter'
			}
		}),
		prisma.transaction.create({
			data: {
				userId: user.id,
				fundId: funds[2].id, // Home Repairs
				type: 'INCOME',
				amountCents: 20000, // $200
				date: new Date('2025-02-15'),
				payee: 'Monthly Home Fund',
				note: 'Regular contribution'
			}
		})
	]);

	console.log(`✅ Created ${funds.length} sample funds`);
	console.log(`✅ Created ${transactions.length} sample transactions`);
	console.log('🌱 Seeding completed!');
}

main()
	.catch((e) => {
		console.error('❌ Seeding failed:', e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
