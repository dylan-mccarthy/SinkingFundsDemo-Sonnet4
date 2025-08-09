<script lang="ts">
	import { formatCurrency } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Funds - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex justify-between items-center">
		<h1 class="h1">Your Funds</h1>
		<a href="/funds/new" class="btn btn-primary">
			<span>➕</span>
			<span>Create Fund</span>
		</a>
	</div>

	{#if data.funds.length > 0}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each data.funds as fund}
				<div class="card p-6 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
					<!-- Clickable fund area -->
					<div
						class="cursor-pointer block mb-4"
						role="button"
						tabindex="0"
						onclick={() => (window.location.href = `/funds/${fund.id}`)}
						onkeydown={(e) => e.key === 'Enter' && (window.location.href = `/funds/${fund.id}`)}
					>
						<div class="flex justify-between items-start">
							<div class="flex items-center space-x-3">
								{#if fund.icon}
									<span class="text-2xl">{fund.icon}</span>
								{:else}
									<div
										class="w-8 h-8 rounded-full"
										style="background-color: {fund.color || '#3b82f6'}"
									></div>
								{/if}
								<div>
									<h2 class="h3">{fund.name}</h2>
									{#if fund.description}
										<p class="text-sm text-gray-500 dark:text-gray-400">{fund.description}</p>
									{/if}
								</div>
							</div>
							<div class="btn-icon">👁️</div>
						</div>
					</div>

					<div class="space-y-3">
						<!-- Balance (placeholder - will calculate in future) -->
						<div>
							<p class="text-sm text-gray-500 dark:text-gray-400">Current Balance</p>
							<p class="text-2xl font-bold">{formatCurrency(0)}</p>
						</div>

						{#if fund.targetCents}
							<div>
								<p class="text-sm text-gray-500 dark:text-gray-400">Target</p>
								<p class="text-lg">{formatCurrency(fund.targetCents)}</p>
								<!-- Progress bar placeholder -->
								<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
									<div class="bg-blue-600 h-2 rounded-full" style="width: 0%"></div>
								</div>
								<p class="text-xs text-gray-500 dark:text-gray-400 mt-1">0% of target</p>
							</div>
						{/if}

						{#if fund.minReserveCents}
							<div>
								<p class="text-sm text-gray-500 dark:text-gray-400">Minimum Reserve</p>
								<p class="text-sm">{formatCurrency(fund.minReserveCents)}</p>
							</div>
						{/if}
					</div>

					<!-- Action buttons (separate from clickable area) -->
					<div class="flex space-x-2 mt-4">
						<a href="/transactions/new?fund={fund.id}" class="btn btn-primary flex-1">
							Add Expense
						</a>
						<a href="/funds/{fund.id}/edit" class="btn btn-ghost"> Edit </a>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<div class="card p-12 text-center">
			<div class="text-6xl mb-4">💰</div>
			<h2 class="h2 mb-4">No Funds Yet</h2>
			<p class="text-gray-500 dark:text-gray-400 mb-6">
				Create your first sinking fund to start tracking your savings goals
			</p>
			<a href="/funds/new" class="btn btn-primary">
				<span>➕</span>
				<span>Create Your First Fund</span>
			</a>
		</div>
	{/if}
</div>
