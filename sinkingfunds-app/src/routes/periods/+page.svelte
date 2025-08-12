<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';
	import { enhance } from '$app/forms';

	let { data }: { data: PageData } = $props();

	// Form state
	let depositAmount = $state(data.monthlyDeposit ? data.monthlyDeposit / 100 : 0.0); // Convert cents to dollars
	let isLoading = $state(false);

	// Helper functions
	function getMonthName(month: number): string {
		const months = [
			'January',
			'February',
			'March',
			'April',
			'May',
			'June',
			'July',
			'August',
			'September',
			'October',
			'November',
			'December'
		];
		return months[month - 1];
	}

	function getStatusColor(status: string): string {
		return status === 'OPEN'
			? 'text-green-600 dark:text-green-400'
			: 'text-gray-600 dark:text-gray-400';
	}
</script>

<svelte:head>
	<title>Period Management - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="h1">Period Management</h1>
		<div class="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
			<span>🗓️</span>
			<span>Manage monthly periods and allocations</span>
		</div>
	</div>

	<!-- Current Period Card -->
	<div class="card p-6">
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="h2 mb-1">
					Current Period: {getMonthName(data.currentPeriod.month)}
					{data.currentPeriod.year}
				</h2>
				<p class="text-sm text-gray-500 dark:text-gray-400">
					Status: <span class={getStatusColor(data.currentPeriod.status)}>
						{data.currentPeriod.status}
					</span>
					• Started: {new Date(data.currentPeriod.startedAt).toLocaleDateString()}
				</p>
			</div>
			{#if data.currentPeriod.status === 'OPEN'}
				<span class="badge badge-primary"> Active </span>
			{:else}
				<span class="badge badge-secondary"> Closed </span>
			{/if}
		</div>

		{#if data.summary}
			<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
				<div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
					<div class="text-2xl font-bold text-gray-900 dark:text-gray-100">
						{formatCurrency(data.summary.totalBalance)}
					</div>
					<div class="text-sm text-gray-500 dark:text-gray-400">Total Balance</div>
				</div>
				<div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
					<div class="text-2xl font-bold text-blue-900 dark:text-blue-100">
						{Object.keys(data.summary.fundBalances).length}
					</div>
					<div class="text-sm text-blue-500 dark:text-blue-300">Active Funds</div>
				</div>
				<div class="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
					<div class="text-2xl font-bold text-purple-900 dark:text-purple-100">
						{data.summary.allocationRuns.length}
					</div>
					<div class="text-sm text-purple-500 dark:text-purple-300">Allocation Runs</div>
				</div>
			</div>
		{/if}

		<!-- Start Month Actions -->
		{#if data.currentPeriod.status === 'OPEN'}
			<div class="border-t pt-4">
				<h3 class="h3 mb-3">Start of Month Actions</h3>
				<form
					method="POST"
					action="?/startMonth"
					use:enhance={() => {
						isLoading = true;
						return async ({ update }) => {
							await update();
							isLoading = false;
						};
					}}
					class="flex flex-col sm:flex-row gap-4"
				>
					<div class="flex-1">
						<label for="depositAmount" class="label"> Monthly Deposit Amount </label>
						<input
							id="depositAmount"
							type="number"
							bind:value={depositAmount}
							min="0"
							step="0.01"
							class="input"
							placeholder="e.g., 3000.00"
						/>
						<!-- Hidden field to convert dollars to cents -->
						<input type="hidden" name="depositCents" value={Math.round(depositAmount * 100)} />
						<p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
							Preview: {formatCurrency(Math.round(depositAmount * 100))}
						</p>
					</div>
					<div class="flex items-end">
						<button type="submit" disabled={isLoading} class="btn btn-primary min-w-32">
							{#if isLoading}
								Processing...
							{:else}
								🚀 Start Month
							{/if}
						</button>
					</div>
				</form>
				<p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
					This will execute rollover from last month and run allocation rules for the current
					period.
				</p>
			</div>
		{/if}
	</div>

	<!-- Recent Periods -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Recent Periods</h2>
		<div class="space-y-2">
			{#each data.recentPeriods as period}
				<div
					class="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
				>
					<div class="flex items-center space-x-4">
						<div>
							<div class="font-medium text-gray-900 dark:text-gray-100">
								{getMonthName(period.month)}
								{period.year}
							</div>
							<div class="text-xs text-gray-500 dark:text-gray-400">
								Started: {new Date(period.startedAt).toLocaleDateString()}
								{#if period.closedAt}
									• Closed: {new Date(period.closedAt).toLocaleDateString()}
								{/if}
							</div>
						</div>
					</div>

					<div class="flex items-center space-x-2">
						<span class={`badge ${period.status === 'OPEN' ? 'badge-primary' : 'badge-secondary'}`}>
							{period.status}
						</span>

						{#if (period.status === 'OPEN' && period.year !== data.currentPeriod.year) || period.month !== data.currentPeriod.month}
							<form method="POST" action="?/closePeriod" use:enhance class="inline">
								<input type="hidden" name="year" value={period.year} />
								<input type="hidden" name="month" value={period.month} />
								<button type="submit" class="btn btn-ghost text-xs px-2 py-1"> Close </button>
							</form>
						{:else if period.status === 'CLOSED'}
							<form method="POST" action="?/reopenPeriod" use:enhance class="inline">
								<input type="hidden" name="year" value={period.year} />
								<input type="hidden" name="month" value={period.month} />
								<button type="submit" class="btn btn-ghost text-xs px-2 py-1"> Reopen </button>
							</form>
						{/if}
					</div>
				</div>
			{/each}

			{#if data.recentPeriods.length === 0}
				<div class="text-center py-8 text-gray-500 dark:text-gray-400">
					<div class="text-4xl mb-2">📅</div>
					<p>No periods found</p>
					<p class="text-xs mt-1">Start your first month above to begin tracking periods</p>
				</div>
			{/if}
		</div>
	</div>

	<!-- Help Section -->
	<div
		class="bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-200 dark:border-blue-700 p-6"
	>
		<h3 class="h3 text-blue-900 dark:text-blue-100 mb-2">💡 How Period Management Works</h3>
		<div class="text-sm text-blue-800 dark:text-blue-200 space-y-2">
			<p>
				<strong>Start Month:</strong> Automatically creates the current period, rolls over balances from
				last month (rewarding underspending), and executes your allocation rules to distribute the monthly
				deposit across funds.
			</p>
			<p>
				<strong>Close Period:</strong> Locks a period to prevent accidental changes to transactions or
				allocations.
			</p>
			<p>
				<strong>Reopen Period:</strong> Allows modifications to a previously closed period (useful for
				corrections).
			</p>
		</div>
	</div>
</div>
