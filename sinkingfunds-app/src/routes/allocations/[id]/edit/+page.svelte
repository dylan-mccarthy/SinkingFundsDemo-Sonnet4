<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import { enhance } from '$app/forms';

	let { data }: { data: any } = $props();

	// Form state - using $state for Svelte 5 reactivity
	let selectedFundId = $state(data.rule.fundId);
	let allocationMode = $state(data.rule.mode);
	let fixedAmount = $state(data.rule.fixedCents ? data.rule.fixedCents / 100 : 0.0); // Convert cents to dollars
	let percentAmount = $state(data.rule.percentBp ? data.rule.percentBp / 100 : 0);
	let priority = $state(data.rule.priority);

	let showDeleteConfirm = $state(false);
</script>

<svelte:head>
	<title>Edit Allocation Rule - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center space-x-4">
		<a href="/allocations" class="btn btn-ghost">← Back</a>
		<h1 class="h1">Edit Allocation Rule</h1>
	</div>

	<div class="card p-6 max-w-2xl">
		<form method="POST" action="?/updateRule" use:enhance class="space-y-6">
			<!-- Fund Selection -->
			<div>
				<label for="fundId" class="label">Target Fund</label>
				<select id="fundId" name="fundId" bind:value={selectedFundId} required class="select">
					<option value="">Select a fund...</option>
					{#each data.funds as fund}
						<option value={fund.id}>
							{fund.icon ? fund.icon + ' ' : ''}{fund.name}
						</option>
					{/each}
				</select>
			</div>

			<!-- Allocation Mode -->
			<fieldset>
				<legend class="label">Allocation Mode</legend>
				<div class="space-y-2">
					<label class="flex items-center space-x-2">
						<input
							type="radio"
							bind:group={allocationMode}
							value="FIXED"
							name="mode"
							class="checkbox"
						/>
						<span>Fixed Amount</span>
					</label>
					<label class="flex items-center space-x-2">
						<input
							type="radio"
							bind:group={allocationMode}
							value="PERCENT"
							name="mode"
							class="checkbox"
						/>
						<span>Percentage of Deposit</span>
					</label>
				</div>
			</fieldset>

			<!-- Fixed Amount Input -->
			{#if allocationMode === 'FIXED'}
				<div>
					<label for="fixedAmount" class="label">Fixed Amount (in dollars)</label>
					<input
						id="fixedAmount"
						type="number"
						bind:value={fixedAmount}
						min="0"
						step="0.01"
						required={allocationMode === 'FIXED'}
						class="input"
						placeholder="e.g., 500.00"
					/>
					<!-- Hidden field to convert dollars to cents -->
					<input type="hidden" name="fixedCents" value={Math.round(fixedAmount * 100)} />
					<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
						Preview: {formatCurrency(Math.round(fixedAmount * 100))}
					</p>
				</div>
			{/if}

			<!-- Percentage Input -->
			{#if allocationMode === 'PERCENT'}
				<div>
					<label for="percentAmount" class="label">Percentage of Deposit</label>
					<input
						id="percentAmount"
						type="number"
						bind:value={percentAmount}
						min="0"
						max="100"
						step="0.1"
						required={allocationMode === 'PERCENT'}
						class="input"
						placeholder="e.g., 25.5 for 25.5%"
					/>
					<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
						Will allocate {percentAmount}% of each deposit
					</p>
					<!-- Hidden field to convert percentage to basis points -->
					<input type="hidden" name="percentBp" value={Math.round(percentAmount * 100)} />
				</div>
			{/if}

			<!-- Priority -->
			<div>
				<label for="priority" class="label">Priority</label>
				<input
					id="priority"
					type="number"
					name="priority"
					bind:value={priority}
					min="1"
					required
					class="input max-w-xs"
					placeholder="1 = highest priority"
				/>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
					Lower numbers have higher priority. Rules are applied in priority order.
				</p>
			</div>

			<!-- Submit -->
			<div class="flex justify-between">
				<div class="flex space-x-4">
					<button type="submit" class="btn btn-primary"> Update Rule </button>
					<a href="/allocations" class="btn btn-ghost"> Cancel </a>
				</div>

				<!-- Delete Button -->
				<button
					type="button"
					onclick={() => (showDeleteConfirm = !showDeleteConfirm)}
					class="btn btn-ghost text-red-600 hover:text-red-700"
				>
					🗑️ Delete Rule
				</button>
			</div>
		</form>

		<!-- Delete Confirmation -->
		{#if showDeleteConfirm}
			<div
				class="mt-6 p-4 border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 rounded-lg"
			>
				<h3 class="font-semibold text-red-900 dark:text-red-100 mb-2">Delete Allocation Rule?</h3>
				<p class="text-sm text-red-800 dark:text-red-200 mb-4">
					This action cannot be undone. The allocation rule will be permanently removed.
				</p>
				<div class="flex space-x-3">
					<form method="POST" action="?/deleteRule" use:enhance>
						<button type="submit" class="btn bg-red-600 hover:bg-red-700 text-white">
							Yes, Delete Rule
						</button>
					</form>
					<button type="button" onclick={() => (showDeleteConfirm = false)} class="btn btn-ghost">
						Cancel
					</button>
				</div>
			</div>
		{/if}
	</div>
</div>
