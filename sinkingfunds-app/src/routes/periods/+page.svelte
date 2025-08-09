<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';
	import { enhance } from '$app/forms';

	let { data }: { data: PageData } = $props();

	// Form state
	let depositAmount = $state(data.monthlyDeposit);
	let isLoading = $state(false);

	// Helper functions
	function getMonthName(month: number): string {
		const months = [
			'January', 'February', 'March', 'April', 'May', 'June',
			'July', 'August', 'September', 'October', 'November', 'December'
		];
		return months[month - 1];
	}

	function getStatusColor(status: string): string {
		return status === 'OPEN' ? 'text-green-600' : 'text-gray-600';
	}
</script>

<svelte:head>
	<title>Period Management - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="text-3xl font-bold">Period Management</h1>
		<div class="flex items-center space-x-2 text-sm text-gray-500">
			<span>🗓️</span>
			<span>Manage monthly periods and allocations</span>
		</div>
	</div>

	<!-- Current Period Card -->
	<div class="bg-white rounded-2xl shadow-sm border p-6">
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-semibold mb-1">
					Current Period: {getMonthName(data.currentPeriod.month)} {data.currentPeriod.year}
				</h2>
				<p class="text-sm text-gray-500">
					Status: <span class={getStatusColor(data.currentPeriod.status)}>
						{data.currentPeriod.status}
					</span>
					• Started: {new Date(data.currentPeriod.startedAt).toLocaleDateString()}
				</p>
			</div>
			{#if data.currentPeriod.status === 'OPEN'}
				<span class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
					Active
				</span>
			{:else}
				<span class="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
					Closed
				</span>
			{/if}
		</div>

		{#if data.summary}
			<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
				<div class="bg-gray-50 rounded-xl p-4">
					<div class="text-2xl font-bold text-gray-900">
						{formatCurrency(data.summary.totalBalance)}
					</div>
					<div class="text-sm text-gray-500">Total Balance</div>
				</div>
				<div class="bg-blue-50 rounded-xl p-4">
					<div class="text-2xl font-bold text-blue-900">
						{Object.keys(data.summary.fundBalances).length}
					</div>
					<div class="text-sm text-blue-500">Active Funds</div>
				</div>
				<div class="bg-purple-50 rounded-xl p-4">
					<div class="text-2xl font-bold text-purple-900">
						{data.summary.allocationRuns.length}
					</div>
					<div class="text-sm text-purple-500">Allocation Runs</div>
				</div>
			</div>
		{/if}

		<!-- Start Month Actions -->
		{#if data.currentPeriod.status === 'OPEN'}
			<div class="border-t pt-4">
				<h3 class="font-medium mb-3">Start of Month Actions</h3>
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
						<label for="depositAmount" class="block text-sm font-medium text-gray-700 mb-1">
							Monthly Deposit Amount
						</label>
						<input
							id="depositAmount"
							name="depositCents"
							type="number"
							bind:value={depositAmount}
							min="0"
							step="100"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							placeholder="e.g., 300000 for $3,000.00"
						/>
						<p class="text-xs text-gray-500 mt-1">
							Preview: {formatCurrency(depositAmount)}
						</p>
					</div>
					<div class="flex items-end">
						<button 
							type="submit" 
							disabled={isLoading}
							class="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-md transition-colors min-w-32"
						>
							{#if isLoading}
								Processing...
							{:else}
								🚀 Start Month
							{/if}
						</button>
					</div>
				</form>
				<p class="text-xs text-gray-500 mt-2">
					This will execute rollover from last month and run allocation rules for the current period.
				</p>
			</div>
		{/if}
	</div>

	<!-- Recent Periods -->
	<div class="bg-white rounded-2xl shadow-sm border p-6">
		<h2 class="text-lg font-semibold mb-4">Recent Periods</h2>
		<div class="space-y-2">
			{#each data.recentPeriods as period}
				<div class="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
					<div class="flex items-center space-x-4">
						<div>
							<div class="font-medium">
								{getMonthName(period.month)} {period.year}
							</div>
							<div class="text-xs text-gray-500">
								Started: {new Date(period.startedAt).toLocaleDateString()}
								{#if period.closedAt}
									• Closed: {new Date(period.closedAt).toLocaleDateString()}
								{/if}
							</div>
						</div>
					</div>
					
					<div class="flex items-center space-x-2">
						<span class={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
							period.status === 'OPEN' 
								? 'bg-green-100 text-green-800' 
								: 'bg-gray-100 text-gray-800'
						}`}>
							{period.status}
						</span>
						
						{#if period.status === 'OPEN' && period.year !== data.currentPeriod.year || period.month !== data.currentPeriod.month}
							<form method="POST" action="?/closePeriod" use:enhance class="inline">
								<input type="hidden" name="year" value={period.year} />
								<input type="hidden" name="month" value={period.month} />
								<button 
									type="submit" 
									class="text-xs text-orange-600 hover:text-orange-800 font-medium px-2 py-1 rounded border border-orange-200 hover:border-orange-300 transition-colors"
								>
									Close
								</button>
							</form>
						{:else if period.status === 'CLOSED'}
							<form method="POST" action="?/reopenPeriod" use:enhance class="inline">
								<input type="hidden" name="year" value={period.year} />
								<input type="hidden" name="month" value={period.month} />
								<button 
									type="submit" 
									class="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded border border-blue-200 hover:border-blue-300 transition-colors"
								>
									Reopen
								</button>
							</form>
						{/if}
					</div>
				</div>
			{/each}

			{#if data.recentPeriods.length === 0}
				<div class="text-center py-8 text-gray-500">
					<div class="text-4xl mb-2">📅</div>
					<p>No periods found</p>
					<p class="text-xs mt-1">Start your first month above to begin tracking periods</p>
				</div>
			{/if}
		</div>
	</div>

	<!-- Help Section -->
	<div class="bg-blue-50 rounded-2xl border border-blue-200 p-6">
		<h3 class="font-semibold text-blue-900 mb-2">💡 How Period Management Works</h3>
		<div class="text-sm text-blue-800 space-y-2">
			<p>
				<strong>Start Month:</strong> Automatically creates the current period, rolls over balances from last month (rewarding underspending), 
				and executes your allocation rules to distribute the monthly deposit across funds.
			</p>
			<p>
				<strong>Close Period:</strong> Locks a period to prevent accidental changes to transactions or allocations.
			</p>
			<p>
				<strong>Reopen Period:</strong> Allows modifications to a previously closed period (useful for corrections).
			</p>
		</div>
	</div>
</div>
