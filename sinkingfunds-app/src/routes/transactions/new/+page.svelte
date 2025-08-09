<script lang="ts">
	import { enhance } from '$app/forms';
	import { parseCurrency } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let isSubmitting = $state(false);

	// Form data
	let transactionType = $state('EXPENSE');
	let amount = $state('');
	let selectedFundId = $state(data.selectedFundId || '');
	let payee = $state('');
	let note = $state('');
	let tags = $state('');
	let transactionDate = $state(new Date().toISOString().split('T')[0]); // Today's date

	function handleAmountInput(event: Event) {
		const target = event.target as HTMLInputElement;
		amount = target.value;
	}

	function getTypeColor(type: string) {
		switch (type) {
			case 'EXPENSE':
				return 'variant-filled-error';
			case 'INCOME':
				return 'variant-filled-success';
			default:
				return 'variant-filled-primary';
		}
	}

	function getTypeIcon(type: string) {
		switch (type) {
			case 'EXPENSE':
				return '💸';
			case 'INCOME':
				return '💰';
			default:
				return '📄';
		}
	}
</script>

<svelte:head>
	<title>Add Transaction - Sinking Funds Manager</title>
</svelte:head>

<div class="max-w-2xl mx-auto">
	<div class="flex items-center space-x-4 mb-8">
		<a href="/transactions" class="btn-icon variant-ghost-surface">←</a>
		<h1 class="h1">Add Transaction</h1>
	</div>

	<div class="card p-8">
		<form
			method="POST"
			use:enhance={() => {
				isSubmitting = true;
				return async ({ update }) => {
					isSubmitting = false;
					await update();
				};
			}}
			class="space-y-6"
		>
			<!-- Transaction Type -->
			<div>
				<label class="label">
					<span>Transaction Type *</span>
				</label>
				<div class="flex space-x-2">
					<button
						type="button"
						class="btn flex-1 {transactionType === 'EXPENSE'
							? 'variant-filled-error'
							: 'variant-ghost-surface'}"
						onclick={() => (transactionType = 'EXPENSE')}
					>
						<span>💸</span>
						<span>Expense</span>
					</button>
					<button
						type="button"
						class="btn flex-1 {transactionType === 'INCOME'
							? 'variant-filled-success'
							: 'variant-ghost-surface'}"
						onclick={() => (transactionType = 'INCOME')}
					>
						<span>💰</span>
						<span>Income</span>
					</button>
				</div>
				<input type="hidden" name="type" value={transactionType} />
			</div>

			<!-- Amount -->
			<div>
				<label for="amount" class="label">
					<span>Amount *</span>
				</label>
				<div class="input-group input-group-divider grid-cols-[auto_1fr]">
					<div class="input-group-shim">$</div>
					<input
						id="amount"
						type="number"
						step="0.01"
						placeholder="0.00"
						bind:value={amount}
						oninput={handleAmountInput}
						required
					/>
				</div>
				<input type="hidden" name="amountCents" value={amount ? parseCurrency(amount) : 0} />
			</div>

			<!-- Fund -->
			<div>
				<label for="fund" class="label">
					<span>Fund *</span>
				</label>
				<select id="fund" name="fundId" class="select" bind:value={selectedFundId} required>
					<option value="">Select a fund</option>
					{#each data.funds as fund}
						<option value={fund.id}>
							{fund.icon ? fund.icon + ' ' : ''}{fund.name}
						</option>
					{/each}
				</select>
			</div>

			<!-- Date -->
			<div>
				<label for="date" class="label">
					<span>Date *</span>
				</label>
				<input
					id="date"
					name="date"
					type="date"
					class="input"
					bind:value={transactionDate}
					required
				/>
			</div>

			<!-- Payee -->
			<div>
				<label for="payee" class="label">
					<span>Payee/Description</span>
				</label>
				<input
					id="payee"
					name="payee"
					type="text"
					class="input"
					placeholder="e.g., Grocery Store, Salary, Gas Station"
					bind:value={payee}
				/>
			</div>

			<!-- Note -->
			<div>
				<label for="note" class="label">
					<span>Note</span>
				</label>
				<textarea
					id="note"
					name="note"
					class="textarea"
					rows="3"
					placeholder="Optional note about this transaction"
					bind:value={note}
				></textarea>
			</div>

			<!-- Tags -->
			<div>
				<label for="tags" class="label">
					<span>Tags</span>
				</label>
				<input
					id="tags"
					name="tags"
					type="text"
					class="input"
					placeholder="e.g., groceries, utilities, work (comma-separated)"
					bind:value={tags}
				/>
				<p class="text-xs text-surface-500 mt-1">Separate multiple tags with commas</p>
			</div>

			<!-- Preview -->
			<div class="card variant-filled-surface p-4">
				<h3 class="h3 mb-3">Preview</h3>
				<div class="flex justify-between items-center">
					<div class="flex items-center space-x-3">
						<span class="text-2xl">{getTypeIcon(transactionType)}</span>
						<div>
							<p class="font-bold">{payee || 'Transaction'}</p>
							<p class="text-sm text-surface-500">
								{data.funds.find((f) => f.id === selectedFundId)?.name || 'No fund selected'}
							</p>
						</div>
					</div>
					<div class="text-right">
						<p
							class="font-bold {transactionType === 'EXPENSE'
								? 'text-error-500'
								: 'text-success-500'}"
						>
							{transactionType === 'EXPENSE' ? '-' : '+'}${amount || '0.00'}
						</p>
						<p class="text-sm text-surface-500">{transactionDate}</p>
					</div>
				</div>
			</div>

			<!-- Submit Button -->
			<div class="flex justify-end space-x-4">
				<a href="/transactions" class="btn variant-ghost-surface">Cancel</a>
				<button
					type="submit"
					class="btn {getTypeColor(transactionType)}"
					disabled={isSubmitting || !amount || !selectedFundId}
				>
					{#if isSubmitting}
						<span>Adding...</span>
					{:else}
						<span>Add {transactionType === 'EXPENSE' ? 'Expense' : 'Income'}</span>
					{/if}
				</button>
			</div>
		</form>
	</div>
</div>
