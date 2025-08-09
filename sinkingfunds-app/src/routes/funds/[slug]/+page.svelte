<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Helper functions
	function getTransactionIcon(type: string): string {
		switch (type) {
			case 'ALLOCATION':
				return '📥';
			case 'INCOME':
				return '💰';
			case 'EXPENSE':
				return '💸';
			case 'TRANSFER_IN':
				return '⬅️';
			case 'TRANSFER_OUT':
				return '➡️';
			default:
				return '📄';
		}
	}

	function getTransactionColor(type: string): string {
		switch (type) {
			case 'ALLOCATION':
				return 'text-blue-600 bg-blue-100';
			case 'INCOME':
				return 'text-green-600 bg-green-100';
			case 'EXPENSE':
				return 'text-red-600 bg-red-100';
			case 'TRANSFER_IN':
				return 'text-purple-600 bg-purple-100';
			case 'TRANSFER_OUT':
				return 'text-orange-600 bg-orange-100';
			default:
				return 'text-gray-600 bg-gray-100';
		}
	}

	function formatMonth(monthKey: string): string {
		const [year, month] = monthKey.split('-');
		const date = new Date(parseInt(year), parseInt(month) - 1);
		return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
	}

	function getProgressColor(progress: number): string {
		if (progress >= 100) return 'bg-green-500';
		if (progress >= 75) return 'bg-blue-500';
		if (progress >= 50) return 'bg-yellow-500';
		return 'bg-gray-400';
	}
</script>

<svelte:head>
	<title>{data.fund.name} - Fund Details</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center justify-between">
		<div class="flex items-center space-x-4">
			<a href="/funds" class="btn btn-ghost">← Back to Funds</a>
			<div>
				<h1 class="text-3xl font-bold flex items-center space-x-2">
					{#if data.fund.icon}
						<span class="text-4xl">{data.fund.icon}</span>
					{/if}
					<span>{data.fund.name}</span>
				</h1>
				{#if data.fund.description}
					<p class="text-gray-600 mt-1">{data.fund.description}</p>
				{/if}
			</div>
		</div>
		<div class="flex space-x-2">
			<a href="/transactions/new?fundId={data.fund.id}" class="btn btn-primary">
				📝 Add Transaction
			</a>
			<a href="/transactions/transfer?fromFund={data.fund.id}" class="btn btn-ghost">
				🔄 Transfer
			</a>
		</div>
	</div>

	<!-- Stats Cards -->
	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
		<!-- Current Balance -->
		<div class="bg-white rounded-2xl shadow-sm border p-6">
			<div class="text-2xl font-bold text-gray-900">
				{formatCurrency(data.stats.currentBalance)}
			</div>
			<div class="text-sm text-gray-500">Current Balance</div>
			{#if data.fund.minReserveCents && data.stats.currentBalance < data.fund.minReserveCents}
				<div class="text-xs text-orange-600 mt-1">⚠️ Below minimum reserve</div>
			{/if}
		</div>

		<!-- Progress to Target -->
		{#if data.fund.targetCents && data.stats.progressToTarget !== null}
			<div class="bg-white rounded-2xl shadow-sm border p-6">
				<div class="text-2xl font-bold text-gray-900">
					{data.stats.progressToTarget.toFixed(1)}%
				</div>
				<div class="text-sm text-gray-500 mb-2">Target Progress</div>
				<div class="w-full bg-gray-200 rounded-full h-2">
					<div
						class="h-2 rounded-full {getProgressColor(data.stats.progressToTarget)}"
						style="width: {Math.min(data.stats.progressToTarget, 100)}%"
					></div>
				</div>
				<div class="text-xs text-gray-500 mt-1">
					Target: {formatCurrency(data.fund.targetCents)}
				</div>
			</div>
		{/if}

		<!-- Total Income -->
		<div class="bg-green-50 rounded-2xl border border-green-200 p-6">
			<div class="text-2xl font-bold text-green-900">
				{formatCurrency(data.stats.totalIncome)}
			</div>
			<div class="text-sm text-green-600">Total Income</div>
		</div>

		<!-- Total Expenses -->
		<div class="bg-red-50 rounded-2xl border border-red-200 p-6">
			<div class="text-2xl font-bold text-red-900">
				{formatCurrency(data.stats.totalExpenses)}
			</div>
			<div class="text-sm text-red-600">Total Expenses</div>
		</div>
	</div>

	<!-- Monthly Spending Chart -->
	{#if data.monthlySpending.length > 0}
		<div class="bg-white rounded-2xl shadow-sm border p-6">
			<h2 class="text-lg font-semibold mb-4">Monthly Spending (Last 6 Months)</h2>
			{#snippet spendingChart()}
				{@const maxSpending = Math.max(...data.monthlySpending.map((m) => m.amount))}
				<div class="space-y-3">
					{#each data.monthlySpending as month}
						<div class="flex items-center justify-between">
							<div class="text-sm font-medium">{formatMonth(month.month)}</div>
							<div class="flex items-center space-x-3">
								<div class="text-sm font-bold">{formatCurrency(month.amount)}</div>
								<div class="w-32 bg-gray-200 rounded-full h-2">
									<div
										class="bg-red-500 h-2 rounded-full"
										style="width: {maxSpending > 0 ? (month.amount / maxSpending) * 100 : 0}%"
									></div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/snippet}
			{@render spendingChart()}
		</div>
	{/if}

	<!-- Balance History -->
	<div class="bg-white rounded-2xl shadow-sm border p-6">
		<h2 class="text-lg font-semibold mb-4">Balance History</h2>

		{#if data.balanceHistory.length > 0}
			<div class="space-y-2 max-h-96 overflow-y-auto">
				{#each data.balanceHistory as historyItem}
					<div class="flex items-center justify-between py-2 border-b border-gray-100">
						<div class="flex items-center space-x-3">
							{#if historyItem.transaction}
								<span
									class="text-xs px-2 py-1 rounded-full font-medium {getTransactionColor(
										historyItem.transaction.type
									)}"
								>
									{getTransactionIcon(historyItem.transaction.type)}
									{historyItem.transaction.type.replace('_', ' ')}
								</span>
								<div>
									<div class="text-sm font-medium">
										{historyItem.transaction.payee || 'Transaction'}
									</div>
									{#if historyItem.transaction.note}
										<div class="text-xs text-gray-500">{historyItem.transaction.note}</div>
									{/if}
								</div>
							{/if}
						</div>
						<div class="text-right">
							<div class="text-sm font-bold">
								{formatCurrency(historyItem.balance)}
							</div>
							<div class="text-xs text-gray-500">
								{historyItem.date.toLocaleDateString()}
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-8 text-gray-500">
				<div class="text-4xl mb-2">💰</div>
				<p>No transaction history yet</p>
				<p class="text-xs mt-1">Transactions will appear here as they're added</p>
			</div>
		{/if}
	</div>

	<!-- Recent Transactions -->
	<div class="bg-white rounded-2xl shadow-sm border p-6">
		<h2 class="text-lg font-semibold mb-4">Recent Transactions</h2>

		{#if data.transactions.length > 0}
			<div class="space-y-2">
				{#each data.transactions.slice(0, 10) as transaction}
					<div
						class="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
					>
						<div class="flex items-center space-x-3">
							<span class="text-lg">{getTransactionIcon(transaction.type)}</span>
							<div>
								<div class="font-medium">{transaction.payee || 'Transaction'}</div>
								{#if transaction.note}
									<div class="text-sm text-gray-500">{transaction.note}</div>
								{/if}
								<div class="text-xs text-gray-400">
									{transaction.date.toLocaleDateString()} • {transaction.type.replace('_', ' ')}
								</div>
							</div>
						</div>
						<div class="text-right">
							<div
								class="font-bold {['ALLOCATION', 'INCOME', 'TRANSFER_IN'].includes(transaction.type)
									? 'text-green-600'
									: 'text-red-600'}"
							>
								{['ALLOCATION', 'INCOME', 'TRANSFER_IN'].includes(transaction.type)
									? '+'
									: '-'}{formatCurrency(transaction.amountCents)}
							</div>
						</div>
					</div>
				{/each}

				{#if data.transactions.length > 10}
					<div class="text-center pt-4">
						<a
							href="/transactions?fund={data.fund.id}"
							class="text-blue-600 hover:text-blue-800 text-sm font-medium"
						>
							View all {data.transactions.length} transactions →
						</a>
					</div>
				{/if}
			</div>
		{:else}
			<div class="text-center py-8 text-gray-500">
				<div class="text-4xl mb-2">📋</div>
				<p>No transactions yet</p>
				<div class="mt-4">
					<a href="/transactions/new?fundId={data.fund.id}" class="btn btn-primary">
						Add First Transaction
					</a>
				</div>
			</div>
		{/if}
	</div>
</div>
