<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function getTransactionTypeColor(type: string) {
		switch (type) {
			case 'EXPENSE':
				return 'text-error-500';
			case 'INCOME':
				return 'text-success-500';
			case 'ALLOCATION':
				return 'text-tertiary-500';
			case 'TRANSFER_OUT':
				return 'text-warning-500';
			case 'TRANSFER_IN':
				return 'text-success-500';
			default:
				return 'text-surface-600';
		}
	}

	function getTransactionTypeIcon(type: string) {
		switch (type) {
			case 'EXPENSE':
				return '💸';
			case 'INCOME':
				return '💰';
			case 'ALLOCATION':
				return '📊';
			case 'TRANSFER_OUT':
				return '🔄';
			case 'TRANSFER_IN':
				return '🔄';
			default:
				return '📄';
		}
	}

	function formatTransactionAmount(type: string, amountCents: number) {
		const amount = formatCurrency(amountCents);
		switch (type) {
			case 'EXPENSE':
			case 'TRANSFER_OUT':
				return `-${amount}`;
			case 'INCOME':
			case 'ALLOCATION':
			case 'TRANSFER_IN':
				return `+${amount}`;
			default:
				return amount;
		}
	}

	function handleFilterChange() {
		// This will be implemented to update URL params
	}

	function getFundInfo(fundId: string | null) {
		if (!fundId) return null;
		return data.funds.find((fund) => fund.id === fundId);
	}
</script>

<svelte:head>
	<title>Transactions - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex justify-between items-center">
		<h1 class="h1">Transactions</h1>
		<div class="flex space-x-2">
			<a href="/transactions/transfer" class="btn variant-filled-secondary">
				<span>🔄</span>
				<span>Transfer</span>
			</a>
			<a href="/transactions/new" class="btn variant-filled-primary">
				<span>➕</span>
				<span>Add Transaction</span>
			</a>
		</div>
	</div>

	<!-- Filters -->
	<div class="card p-4">
		<div class="flex flex-wrap gap-4">
			<div>
				<label for="fund-filter" class="label">Fund</label>
				<select id="fund-filter" class="select">
					<option value="">All Funds</option>
					{#each data.funds as fund}
						<option value={fund.id} selected={data.filters.fundId === fund.id}>
							{fund.name}
						</option>
					{/each}
				</select>
			</div>

			<div>
				<label for="type-filter" class="label">Type</label>
				<select id="type-filter" class="select">
					<option value="">All Types</option>
					<option value="EXPENSE" selected={data.filters.type === 'EXPENSE'}>Expenses</option>
					<option value="INCOME" selected={data.filters.type === 'INCOME'}>Income</option>
					<option value="ALLOCATION" selected={data.filters.type === 'ALLOCATION'}
						>Allocations</option
					>
					<option value="TRANSFER_OUT" selected={data.filters.type === 'TRANSFER_OUT'}
						>Transfers Out</option
					>
					<option value="TRANSFER_IN" selected={data.filters.type === 'TRANSFER_IN'}
						>Transfers In</option
					>
				</select>
			</div>

			<div class="flex items-end">
				<button class="btn variant-filled-surface">Apply Filters</button>
			</div>
		</div>
	</div>

	<!-- Transactions List -->
	{#if data.transactions.length > 0}
		<div class="space-y-3">
			{#each data.transactions as transaction}
				{@const fund = getFundInfo(transaction.fundId)}
				<div class="card p-4 hover:variant-soft-surface transition-colors">
					<div class="flex justify-between items-center">
						<div class="flex items-center space-x-4">
							<div class="text-2xl">
								{getTransactionTypeIcon(transaction.type)}
							</div>
							<div>
								<div class="flex items-center space-x-2">
									<p class="font-semibold">
										{transaction.payee || 'Unnamed Transaction'}
									</p>
									{#if fund}
										<span class="badge variant-soft-surface flex items-center space-x-1">
											{#if fund.icon}
												<span>{fund.icon}</span>
											{:else if fund.color}
												<div
													class="w-3 h-3 rounded-full"
													style="background-color: {fund.color}"
												></div>
											{/if}
											<span>{fund.name}</span>
										</span>
									{/if}
								</div>
								{#if transaction.note}
									<p class="text-sm text-surface-500">{transaction.note}</p>
								{/if}
								{#if transaction.tags}
									{@const tags = JSON.parse(transaction.tags || '[]')}
									{#if tags.length > 0}
										<div class="flex flex-wrap gap-1 mt-1">
											{#each tags as tag}
												<span class="badge variant-soft-primary text-xs">{tag}</span>
											{/each}
										</div>
									{/if}
								{/if}
							</div>
						</div>

						<div class="text-right">
							<p class="font-bold {getTransactionTypeColor(transaction.type)}">
								{formatTransactionAmount(transaction.type, transaction.amountCents)}
							</p>
							<p class="text-sm text-surface-500">
								{new Date(transaction.date).toLocaleDateString('en-AU')}
							</p>
						</div>
					</div>
				</div>
			{/each}
		</div>

		<!-- Pagination -->
		{#if data.pagination.totalPages > 1}
			<div class="flex justify-center space-x-2">
				{#each Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1) as pageNum}
					<button
						class="btn {pageNum === data.pagination.page
							? 'variant-filled-primary'
							: 'variant-ghost-surface'}"
						onclick={() => goto(`/transactions?page=${pageNum}`)}
					>
						{pageNum}
					</button>
				{/each}
			</div>
		{/if}
	{:else}
		<div class="card p-12 text-center">
			<div class="text-6xl mb-4">📋</div>
			<h2 class="h2 mb-4">No Transactions Yet</h2>
			<p class="text-surface-500 mb-6">
				Start tracking your expenses and income to see your financial activity
			</p>
			<a href="/transactions/new" class="btn variant-filled-primary">
				<span>➕</span>
				<span>Add Your First Transaction</span>
			</a>
		</div>
	{/if}
</div>
