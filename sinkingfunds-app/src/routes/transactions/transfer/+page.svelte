<script lang="ts">
	import { formatCurrency, parseCurrency, centsToString } from '$lib/types';
	import type { PageData } from './$types';
	import { enhance } from '$app/forms';

	let { data }: { data: PageData } = $props();

	// Form state
	let fromFundId = $state('');
	let toFundId = $state('');
	let transferAmount = $state(0.0); // Now in dollars
	let note = $state('');
	let isLoading = $state(false);

	// Helper to get fund by ID
	function getFund(fundId: string) {
		return data.funds.find((f) => f.id === fundId);
	}

	// Available balance for selected source fund
	const sourceBalance = $derived(fromFundId ? getFund(fromFundId)?.currentBalance || 0 : 0);
	const canTransfer = $derived(
		fromFundId &&
			toFundId &&
			fromFundId !== toFundId &&
			transferAmount > 0 &&
			transferAmount <= sourceBalance
	);
</script>

<svelte:head>
	<title>Transfer Funds - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center space-x-4">
		<a href="/transactions" class="btn btn-ghost">← Back</a>
		<h1 class="text-3xl font-bold">Transfer Funds</h1>
	</div>

	<div class="bg-white rounded-2xl shadow-sm border p-6 max-w-2xl">
		<form
			method="POST"
			action="?/transfer"
			use:enhance={() => {
				isLoading = true;
				return async ({ update, result }) => {
					await update();
					isLoading = false;
					// Reset form on success
					if (result.type === 'success') {
						fromFundId = '';
						toFundId = '';
						transferAmount = 0;
						note = '';
					}
				};
			}}
			class="space-y-6"
		>
			<!-- From Fund -->
			<div>
				<label for="fromFund" class="block text-sm font-medium text-gray-700 mb-2">
					From Fund (Source)
				</label>
				<select
					id="fromFund"
					name="fromFundId"
					bind:value={fromFundId}
					required
					class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				>
					<option value="">Select source fund...</option>
					{#each data.funds as fund}
						<option value={fund.id}>
							{fund.icon ? fund.icon + ' ' : ''}{fund.name}
							({formatCurrency(fund.currentBalance)} available)
						</option>
					{/each}
				</select>

				{#if fromFundId && sourceBalance >= 0}
					<p class="text-sm text-gray-600 mt-1">
						Available balance: <span class="font-medium">{formatCurrency(sourceBalance)}</span>
					</p>
				{/if}
			</div>

			<!-- To Fund -->
			<div>
				<label for="toFund" class="block text-sm font-medium text-gray-700 mb-2">
					To Fund (Destination)
				</label>
				<select
					id="toFund"
					name="toFundId"
					bind:value={toFundId}
					required
					class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
				>
					<option value="">Select destination fund...</option>
					{#each data.funds as fund}
						{#if fund.id !== fromFundId}
							<option value={fund.id}>
								{fund.icon ? fund.icon + ' ' : ''}{fund.name}
								({formatCurrency(fund.currentBalance)} current)
							</option>
						{/if}
					{/each}
				</select>
			</div>

			<!-- Transfer Amount -->
			<div>
				<label for="amount" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
					Transfer Amount (in dollars)
				</label>
				<input
					id="amount"
					type="number"
					bind:value={transferAmount}
					min="0.01"
					max={sourceBalance / 100}
					step="0.01"
					required
					class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
					placeholder="e.g., 50.00"
				/>
				<!-- Hidden field to convert dollars to cents -->
				<input type="hidden" name="amountCents" value={Math.round(transferAmount * 100)} />
				<div class="flex justify-between text-sm text-gray-500 dark:text-gray-400 mt-1">
					<span>Preview: {formatCurrency(transferAmount)}</span>
					{#if fromFundId && transferAmount > 0}
						<span>
							Remaining: {formatCurrency(sourceBalance - transferAmount)}
						</span>
					{/if}
				</div>

				{#if fromFundId && sourceBalance > 0}
					<div class="flex gap-2 mt-2">
						<button
							type="button"
							class="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors"
							onclick={() => (transferAmount = Math.floor(sourceBalance * 0.25))}
						>
							25%
						</button>
						<button
							type="button"
							class="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors"
							onclick={() => (transferAmount = Math.floor(sourceBalance * 0.5))}
						>
							50%
						</button>
						<button
							type="button"
							class="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors"
							onclick={() => (transferAmount = Math.floor(sourceBalance * 0.75))}
						>
							75%
						</button>
						<button
							type="button"
							class="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded transition-colors"
							onclick={() => (transferAmount = sourceBalance)}
						>
							All
						</button>
					</div>
				{/if}
			</div>

			<!-- Note -->
			<div>
				<label for="note" class="block text-sm font-medium text-gray-700 mb-2">
					Note (Optional)
				</label>
				<input
					id="note"
					name="note"
					type="text"
					bind:value={note}
					maxlength="200"
					class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					placeholder="Reason for transfer..."
				/>
			</div>

			<!-- Transfer Preview -->
			{#if fromFundId && toFundId && transferAmount > 0}
				<div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
					<h3 class="font-medium text-blue-900 mb-2">Transfer Preview</h3>
					<div class="text-sm text-blue-800 space-y-1">
						<div class="flex justify-between">
							<span>From: {getFund(fromFundId)?.name}</span>
							<span class="font-medium">-{formatCurrency(transferAmount)}</span>
						</div>
						<div class="flex justify-between">
							<span>To: {getFund(toFundId)?.name}</span>
							<span class="font-medium">+{formatCurrency(transferAmount)}</span>
						</div>
						<hr class="border-blue-300 my-2" />
						<div class="flex justify-between text-xs">
							<span>{getFund(fromFundId)?.name} new balance:</span>
							<span
								>{formatCurrency((getFund(fromFundId)?.currentBalance || 0) - transferAmount)}</span
							>
						</div>
						<div class="flex justify-between text-xs">
							<span>{getFund(toFundId)?.name} new balance:</span>
							<span
								>{formatCurrency((getFund(toFundId)?.currentBalance || 0) + transferAmount)}</span
							>
						</div>
					</div>
				</div>
			{/if}

			<!-- Submit -->
			<div class="flex justify-between items-center pt-4">
				<div class="text-sm text-gray-500">
					Transfers are atomic and create paired transactions for audit tracking.
				</div>
				<div class="flex space-x-3">
					<a href="/transactions" class="btn btn-ghost">Cancel</a>
					<button
						type="submit"
						disabled={!canTransfer || isLoading}
						class="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-6 rounded-md transition-colors"
					>
						{#if isLoading}
							Processing...
						{:else if !canTransfer}
							Transfer
						{:else}
							🔄 Transfer {formatCurrency(transferAmount)}
						{/if}
					</button>
				</div>
			</div>
		</form>
	</div>

	<!-- Fund Balances Summary -->
	<div class="bg-white rounded-2xl shadow-sm border p-6">
		<h2 class="text-lg font-semibold mb-4">Current Fund Balances</h2>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each data.funds as fund}
				<div class="bg-gray-50 rounded-lg p-3">
					<div class="flex items-center space-x-2 mb-1">
						{#if fund.icon}
							<span class="text-lg">{fund.icon}</span>
						{/if}
						<span class="font-medium text-sm">{fund.name}</span>
					</div>
					<div class="text-lg font-bold text-gray-900">
						{formatCurrency(fund.currentBalance)}
					</div>
					{#if fund.targetCents}
						<div class="text-xs text-gray-500">
							Target: {formatCurrency(fund.targetCents)}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
