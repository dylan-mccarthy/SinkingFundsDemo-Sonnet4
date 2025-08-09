<script>
	// Placeholder for settings page
	import { formatCurrency } from '$lib/types';
	
	// Mock settings data
	let currency = 'AUD';
	let timezone = 'Australia/Melbourne';
	let monthlyDepositAmount = 150000; // $1500 in cents
	let overspendPrevention = true;
</script>

<svelte:head>
	<title>Settings - Sinking Funds Manager</title>
</svelte:head>

<div class="space-y-8 max-w-2xl mx-auto">
	<h1 class="h1">Settings</h1>

	<div class="space-y-6">
		<!-- Currency Settings -->
		<div class="card p-6">
			<h2 class="h2 mb-4">Currency & Regional</h2>
			<div class="space-y-4">
				<div>
					<label for="currency" class="label">
						<span>Currency</span>
					</label>
					<select id="currency" class="select" bind:value={currency}>
						<option value="AUD">Australian Dollar (AUD)</option>
						<option value="USD">US Dollar (USD)</option>
						<option value="EUR">Euro (EUR)</option>
						<option value="GBP">British Pound (GBP)</option>
						<option value="CAD">Canadian Dollar (CAD)</option>
						<option value="JPY">Japanese Yen (JPY)</option>
					</select>
				</div>
				
				<div>
					<label for="timezone" class="label">
						<span>Timezone</span>
					</label>
					<select id="timezone" class="select" bind:value={timezone}>
						<option value="Australia/Melbourne">Australia/Melbourne</option>
						<option value="Australia/Sydney">Australia/Sydney</option>
						<option value="Australia/Perth">Australia/Perth</option>
						<option value="UTC">UTC</option>
						<option value="America/New_York">America/New_York</option>
						<option value="Europe/London">Europe/London</option>
					</select>
				</div>
			</div>
		</div>

		<!-- Monthly Deposit Settings -->
		<div class="card p-6">
			<h2 class="h2 mb-4">Monthly Deposit</h2>
			<div class="space-y-4">
				<div>
					<label for="deposit-amount" class="label">
						<span>Default Monthly Deposit Amount</span>
					</label>
					<div class="input-group input-group-divider grid-cols-[auto_1fr]">
						<div class="input-group-shim">$</div>
						<input 
							id="deposit-amount"
							type="number" 
							step="0.01" 
							class="input"
							value={(monthlyDepositAmount / 100).toFixed(2)}
						/>
					</div>
					<p class="text-xs text-surface-500 mt-1">
						This amount will be used for automatic allocations each month
					</p>
				</div>
			</div>
		</div>

		<!-- Spending Controls -->
		<div class="card p-6">
			<h2 class="h2 mb-4">Spending Controls</h2>
			<div class="space-y-4">
				<label class="flex items-center space-x-3">
					<input 
						type="checkbox" 
						class="checkbox" 
						bind:checked={overspendPrevention}
					/>
					<div class="space-y-2">
						<p>Prevent overspending</p>
						<p class="text-sm text-surface-500">
							Block expenses that would take fund balances below their minimum reserve
						</p>
					</div>
				</label>
			</div>
		</div>

		<!-- Preview -->
		<div class="card variant-filled-surface p-6">
			<h3 class="h3 mb-4">Settings Preview</h3>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
				<div>
					<p class="text-surface-500">Currency:</p>
					<p class="font-semibold">{currency}</p>
				</div>
				<div>
					<p class="text-surface-500">Monthly Deposit:</p>
					<p class="font-semibold">{formatCurrency(monthlyDepositAmount, currency)}</p>
				</div>
				<div>
					<p class="text-surface-500">Timezone:</p>
					<p class="font-semibold">{timezone}</p>
				</div>
				<div>
					<p class="text-surface-500">Overspend Prevention:</p>
					<p class="font-semibold">{overspendPrevention ? 'Enabled' : 'Disabled'}</p>
				</div>
			</div>
		</div>

		<!-- Save Button -->
		<div class="flex justify-end">
			<button class="btn variant-filled-primary">
				Save Settings
			</button>
		</div>
	</div>
</div>
