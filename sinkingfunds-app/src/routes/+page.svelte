<script lang="ts">
	import { onMount } from 'svelte';
	import { formatCurrency } from '$lib/types';

	// Mock data for initial development
	let totalBalance = 0;
	let monthlyDeposit = 150000; // $1500 in cents
	let fundsCount = 0;
	let recentTransactions = [];

	onMount(async () => {
		// TODO: Load real data from API
		totalBalance = 287500; // $2875 in cents
		fundsCount = 6;
		recentTransactions = [
			{ id: '1', type: 'EXPENSE', amount: 5000, payee: 'Grocery Store', fund: 'Groceries', date: new Date() },
			{ id: '2', type: 'ALLOCATION', amount: 25000, payee: null, fund: 'Emergency Fund', date: new Date() },
			{ id: '3', type: 'EXPENSE', amount: 8000, payee: 'Gas Station', fund: 'Car Maintenance', date: new Date() }
		];
	});
</script>

<svelte:head>
	<title>Dashboard - Sinking Funds Manager</title>
	<meta name="description" content="Track your sinking funds and spending" />
</svelte:head>

<div class="space-y-8">
	<h1 class="h1 text-center">Dashboard</h1>
	
	<!-- Summary Cards -->
	<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
		<div class="card variant-filled-primary p-6">
			<div class="text-center">
				<h2 class="h2 text-primary-50">Total Balance</h2>
				<p class="text-3xl font-bold text-primary-50">{formatCurrency(totalBalance)}</p>
			</div>
		</div>
		
		<div class="card variant-filled-secondary p-6">
			<div class="text-center">
				<h2 class="h2 text-secondary-50">Monthly Deposit</h2>
				<p class="text-3xl font-bold text-secondary-50">{formatCurrency(monthlyDeposit)}</p>
			</div>
		</div>
		
		<div class="card variant-filled-tertiary p-6">
			<div class="text-center">
				<h2 class="h2 text-tertiary-50">Active Funds</h2>
				<p class="text-3xl font-bold text-tertiary-50">{fundsCount}</p>
			</div>
		</div>
	</div>

	<!-- Quick Actions -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Quick Actions</h2>
		<div class="flex flex-wrap gap-4">
			<a href="/transactions/new" class="btn variant-filled-primary">
				<span>➕</span>
				<span>Add Expense</span>
			</a>
			<a href="/funds/new" class="btn variant-filled-secondary">
				<span>💰</span>
				<span>Create Fund</span>
			</a>
			<a href="/allocations" class="btn variant-filled-tertiary">
				<span>📊</span>
				<span>Run Allocations</span>
			</a>
			<a href="/transactions/transfer" class="btn variant-filled-warning">
				<span>🔄</span>
				<span>Transfer Funds</span>
			</a>
		</div>
	</div>

	<!-- Recent Transactions -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Recent Transactions</h2>
		{#if recentTransactions.length > 0}
			<div class="space-y-3">
				{#each recentTransactions as transaction}
					<div class="flex justify-between items-center p-3 bg-surface-100-800-token rounded-lg">
						<div>
							<p class="font-semibold">
								{#if transaction.type === 'EXPENSE'}
									<span class="text-error-500">-{formatCurrency(transaction.amount)}</span>
								{:else if transaction.type === 'ALLOCATION'}
									<span class="text-success-500">+{formatCurrency(transaction.amount)}</span>
								{:else}
									{formatCurrency(transaction.amount)}
								{/if}
							</p>
							<p class="text-sm text-surface-500">
								{transaction.payee || transaction.fund} • {transaction.fund}
							</p>
						</div>
						<div class="text-right">
							<p class="text-sm text-surface-500">
								{transaction.date.toLocaleDateString()}
							</p>
						</div>
					</div>
				{/each}
			</div>
			<div class="text-center mt-4">
				<a href="/transactions" class="btn variant-ghost-primary">View All Transactions</a>
			</div>
		{:else}
			<div class="text-center py-8 text-surface-500">
				<p>No recent transactions</p>
				<a href="/transactions/new" class="btn variant-filled-primary mt-4">Add Your First Transaction</a>
			</div>
		{/if}
	</div>

	<!-- Gamification Panel (Placeholder) -->
	<div class="card p-6">
		<h2 class="h2 mb-4">🎮 Your Progress</h2>
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			<div class="text-center p-4 bg-surface-100-800-token rounded-lg">
				<div class="text-2xl mb-2">🔥</div>
				<p class="font-semibold">Streak</p>
				<p class="text-2xl font-bold text-warning-500">7 days</p>
			</div>
			<div class="text-center p-4 bg-surface-100-800-token rounded-lg">
				<div class="text-2xl mb-2">🏆</div>
				<p class="font-semibold">Badges</p>
				<p class="text-2xl font-bold text-success-500">3</p>
			</div>
			<div class="text-center p-4 bg-surface-100-800-token rounded-lg">
				<div class="text-2xl mb-2">⭐</div>
				<p class="font-semibold">Level</p>
				<p class="text-2xl font-bold text-primary-500">5</p>
			</div>
		</div>
	</div>
</div>
