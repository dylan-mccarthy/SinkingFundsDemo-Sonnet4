<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Dashboard - Sinking Funds Manager</title>
	<meta name="description" content="Track your sinking funds and spending" />
</svelte:head>

<div class="space-y-8">
	<h1 class="h1 text-center">Dashboard</h1>
	
	<!-- Summary Cards -->
	<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
		<div class="card p-6 bg-blue-500 text-white">
			<div class="text-center">
				<h2 class="h2">Total Balance</h2>
				<p class="text-3xl font-bold">{formatCurrency(data.totalBalance)}</p>
			</div>
		</div>
		
		<div class="card p-6 bg-green-500 text-white">
			<div class="text-center">
				<h2 class="h2">Monthly Deposit</h2>
				<p class="text-3xl font-bold">{formatCurrency(data.monthlyDeposit)}</p>
			</div>
		</div>
		
		<div class="card p-6 bg-purple-500 text-white">
			<div class="text-center">
				<h2 class="h2">Active Funds</h2>
				<p class="text-3xl font-bold">{data.fundsCount}</p>
			</div>
		</div>
	</div>

	<!-- Quick Actions -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Quick Actions</h2>
		<div class="flex flex-wrap gap-4">
			<a href="/transactions/new" class="btn btn-primary">
				<span>➕</span>
				<span>Add Expense</span>
			</a>
			<a href="/funds/new" class="btn btn-secondary">
				<span>💰</span>
				<span>Create Fund</span>
			</a>
			<a href="/allocations" class="btn btn-secondary">
				<span>📊</span>
				<span>Run Allocations</span>
			</a>
			<a href="/transactions/transfer" class="btn btn-ghost">
				<span>🔄</span>
				<span>Transfer Funds</span>
			</a>
		</div>
	</div>

	<!-- Recent Transactions -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Recent Transactions</h2>
		{#if data.recentTransactions.length > 0}
			<div class="space-y-3">
				{#each data.recentTransactions as transaction}
					<div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
						<div>
							<p class="font-semibold">
								{#if transaction.type === 'EXPENSE'}
									<span class="text-red-500">-{formatCurrency(transaction.amountCents)}</span>
								{:else if transaction.type === 'INCOME' || transaction.type === 'ALLOCATION'}
									<span class="text-green-500">+{formatCurrency(transaction.amountCents)}</span>
								{:else}
									{formatCurrency(transaction.amountCents)}
								{/if}
							</p>
							<p class="text-sm text-gray-500 dark:text-gray-400">
								{transaction.payee || 'No payee'} • {transaction.fundName || 'No fund'}
							</p>
						</div>
						<div class="text-right">
							<p class="text-sm text-gray-500 dark:text-gray-400">
								{new Date(transaction.date).toLocaleDateString()}
							</p>
						</div>
					</div>
				{/each}
			</div>
			<div class="text-center mt-4">
				<a href="/transactions" class="btn btn-ghost">View All Transactions</a>
			</div>
		{:else}
			<div class="text-center py-8 text-gray-500 dark:text-gray-400">
				<p>No recent transactions</p>
				<a href="/transactions/new" class="btn btn-primary mt-4">Add Your First Transaction</a>
			</div>
		{/if}
	</div>

	<!-- Gamification Panel (Placeholder) -->
	<div class="card p-6">
		<h2 class="h2 mb-4">🎮 Your Progress</h2>
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			<div class="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
				<div class="text-2xl mb-2">🔥</div>
				<p class="font-semibold">Streak</p>
				<p class="text-2xl font-bold text-orange-500">7 days</p>
			</div>
			<div class="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
				<div class="text-2xl mb-2">🏆</div>
				<p class="font-semibold">Badges</p>
				<p class="text-2xl font-bold text-green-500">3</p>
			</div>
			<div class="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
				<div class="text-2xl mb-2">⭐</div>
				<p class="font-semibold">Level</p>
				<p class="text-2xl font-bold text-blue-500">5</p>
			</div>
		</div>
	</div>
</div>
