<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Preview calculation state - using $state for Svelte 5 reactivity
	let previewDepositAmount = $state(data.monthlyDeposit ? data.monthlyDeposit / 100 : 0.0); // Convert cents to dollars
	let previewResults = $state<any[]>([]);

	// Calculate allocation preview
	function calculatePreview() {
		previewResults = [];
		let remainingAmount = Math.round(previewDepositAmount * 100); // Convert dollars to cents for calculation

		// Sort rules by priority
		const sortedRules = [...data.allocationRules].sort((a, b) => a.priority - b.priority);

		for (const rule of sortedRules) {
			const fund = data.funds.find((f) => f.id === rule.fundId);
			if (!fund) continue;

			let amount = 0;

			if (rule.mode === 'FIXED' && rule.fixedCents) {
				amount = Math.min(rule.fixedCents, remainingAmount);
			} else if (rule.mode === 'PERCENT' && rule.percentBp) {
				// percentBp is basis points (100 basis points = 1%)
				amount = Math.floor((Math.round(previewDepositAmount * 100) * rule.percentBp) / 10000);
				amount = Math.min(amount, remainingAmount);
			}

			if (amount > 0) {
				previewResults.push({
					fundId: fund.id,
					fundName: fund.name,
					fundColor: fund.color,
					fundIcon: fund.icon,
					amount,
					rule
				});
				remainingAmount -= amount;
			}
		}

		// Add unallocated remainder
		if (remainingAmount > 0) {
			previewResults.push({
				fundId: null,
				fundName: 'Unallocated',
				fundColor: '#gray',
				fundIcon: '💰',
				amount: remainingAmount,
				rule: null
			});
		}
	}

	// Calculate preview on load and when deposit amount changes
	$effect(() => {
		calculatePreview();
	});
</script>

<svelte:head>
	<title>Allocations - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex justify-between items-center">
		<h1 class="h1">Allocation Rules</h1>
		<a href="/allocations/new" class="btn btn-primary">
			<span>➕</span>
			<span>Create Rule</span>
		</a>
	</div>

	<!-- Current Rules -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Current Allocation Rules</h2>
		{#if data.allocationRules.length > 0}
			<div class="space-y-3">
				{#each data.allocationRules as rule}
					{@const fund = data.funds.find((f) => f.id === rule.fundId)}
					<div
						class="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
					>
						<div class="flex items-center space-x-3">
							{#if fund?.icon}
								<span class="text-xl">{fund.icon}</span>
							{:else if fund?.color}
								<div class="w-6 h-6 rounded-full" style="background-color: {fund.color}"></div>
							{:else}
								<div class="w-6 h-6 rounded-full bg-gray-400"></div>
							{/if}
							<div>
								<h3 class="font-semibold">{fund?.name || 'Unknown Fund'}</h3>
								<p class="text-sm text-gray-500 dark:text-gray-400">
									Priority {rule.priority} •
									{#if rule.mode === 'FIXED' && rule.fixedCents}
										Fixed {formatCurrency(rule.fixedCents)}
									{:else if rule.mode === 'PERCENT' && rule.percentBp}
										{(rule.percentBp / 100).toFixed(1)}% of deposit
									{:else}
										{rule.mode} allocation
									{/if}
								</p>
							</div>
						</div>
						<div class="flex space-x-2">
							<a href="/allocations/{rule.id}/edit" class="btn btn-ghost text-sm">Edit</a>
							<button class="btn btn-ghost text-sm text-red-600 hover:text-red-700">Delete</button>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-8 text-gray-500 dark:text-gray-400">
				<div class="text-4xl mb-4">📊</div>
				<p class="mb-4">No allocation rules set up yet</p>
				<a href="/allocations/new" class="btn btn-primary">Create Your First Rule</a>
			</div>
		{/if}
	</div>

	<!-- Allocation Preview -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Allocation Preview</h2>
		<div class="mb-4">
			<label for="preview-amount" class="label">Preview with deposit amount:</label>
			<input
				id="preview-amount"
				type="number"
				bind:value={previewDepositAmount}
				min="0"
				step="0.01"
				class="input max-w-xs"
				placeholder="e.g., 1500.00"
			/>
			<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
				Enter amount in dollars (e.g., 1500.00 = $1,500.00)
			</p>
		</div>

		{#if previewResults.length > 0}
			<div class="space-y-3">
				{#each previewResults as result}
					<div class="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
						<div class="flex items-center space-x-3">
							{#if result.fundIcon}
								<span class="text-lg">{result.fundIcon}</span>
							{:else}
								<div
									class="w-5 h-5 rounded-full"
									style="background-color: {result.fundColor || '#gray'}"
								></div>
							{/if}
							<span class="font-medium">{result.fundName}</span>
						</div>
						<div class="text-right">
							<p class="font-semibold text-green-600 dark:text-green-400">
								{formatCurrency(result.amount)}
							</p>
							{#if result.rule && result.rule.mode === 'PERCENT'}
								<p class="text-xs text-gray-500">
									{((result.amount / previewDepositAmount) * 100).toFixed(1)}%
								</p>
							{/if}
						</div>
					</div>
				{/each}

				<div class="border-t border-gray-200 dark:border-gray-700 pt-3 mt-4">
					<div class="flex justify-between items-center font-semibold">
						<span>Total</span>
						<span>{formatCurrency(previewDepositAmount)}</span>
					</div>
				</div>
			</div>
		{:else}
			<p class="text-gray-500 dark:text-gray-400">No preview available</p>
		{/if}
	</div>

	<!-- Run Allocation -->
	<div class="card p-6">
		<h2 class="h2 mb-4">Execute Allocation</h2>
		<p class="text-gray-600 dark:text-gray-400 mb-4">
			Run the allocation process with your current rules to distribute funds to your sinking funds.
		</p>
		<form
			method="POST"
			action="?/runAllocation"
			class="space-y-4"
			onsubmit={() => {
				const hiddenInput = document.querySelector('input[name=depositAmount]') as HTMLInputElement;
				const displayInput = document.getElementById('deposit-amount') as HTMLInputElement;
				if (hiddenInput && displayInput) {
					hiddenInput.value = Math.round(parseFloat(displayInput.value || '0') * 100).toString();
				}
			}}
		>
			<div>
				<label for="deposit-amount" class="label">Deposit amount:</label>
				<input
					id="deposit-amount"
					type="number"
					name="depositAmountDisplay"
					value={(data.monthlyDeposit / 100).toFixed(2)}
					min="0"
					step="0.01"
					required
					class="input max-w-xs"
					placeholder="100.50"
				/>
				<!-- Hidden field to convert to cents for server -->
				<input type="hidden" name="depositAmount" />
			</div>
			<button type="submit" class="btn btn-primary">
				<span>▶️</span>
				<span>Run Allocation</span>
			</button>
		</form>
	</div>

	<!-- Recent Allocation History -->
	{#if data.recentAllocationRun}
		<div class="card p-6">
			<h2 class="h2 mb-4">Recent Allocation</h2>
			<div class="mb-4">
				<p class="text-sm text-gray-500 dark:text-gray-400">
					Executed on {new Date(data.recentAllocationRun.executedAt).toLocaleString()}
				</p>
				<p class="font-semibold">
					Total Allocated: {formatCurrency(data.recentAllocationRun.depositCents)}
				</p>
			</div>

			{#if data.recentAllocationLines.length > 0}
				<div class="space-y-2">
					{#each data.recentAllocationLines as line}
						<div class="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
							<div class="flex items-center space-x-2">
								{#if line.fund?.icon}
									<span>{line.fund.icon}</span>
								{:else}
									<div
										class="w-4 h-4 rounded-full"
										style="background-color: {line.fund?.color || '#gray'}"
									></div>
								{/if}
								<span class="text-sm">{line.fund?.name || 'Unknown Fund'}</span>
							</div>
							<span class="text-sm font-medium text-green-600 dark:text-green-400">
								{formatCurrency(line.amountCents)}
							</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
