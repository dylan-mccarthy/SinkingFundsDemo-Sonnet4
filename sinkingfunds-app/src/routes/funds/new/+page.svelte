<script lang="ts">
	import { enhance } from '$app/forms';
	import { centsToString, parseCurrency } from '$lib/types';

	let form: HTMLFormElement;
	let isSubmitting = false;

	// Common fund colors and icons
	const fundColors = [
		'#ef4444',
		'#f97316',
		'#eab308',
		'#22c55e',
		'#06b6d4',
		'#3b82f6',
		'#8b5cf6',
		'#ec4899',
		'#64748b',
		'#374151'
	];

	const fundIcons = [
		'🏠',
		'🚗',
		'✈️',
		'🏥',
		'🎓',
		'💼',
		'🍔',
		'👕',
		'🎮',
		'💡',
		'🔧',
		'🎭',
		'📱',
		'💰',
		'⚡',
		'🌟',
		'🎯',
		'📚',
		'🎪',
		'🎁'
	];

	let selectedColor = fundColors[0];
	let selectedIcon = '';
	let targetAmount = '';
	let minReserveAmount = '';

	function handleColorSelect(color: string) {
		selectedColor = color;
	}

	function handleIconSelect(icon: string) {
		selectedIcon = icon;
	}

	function handleTargetInput(event: Event) {
		const target = event.target as HTMLInputElement;
		const value = target.value;
		// Format as currency display but don't change the actual input
		if (value) {
			targetAmount = value;
		}
	}
</script>

<svelte:head>
	<title>Create Fund - Sinking Funds Manager</title>
</svelte:head>

<div class="max-w-2xl mx-auto">
	<div class="flex items-center space-x-4 mb-8">
		<a href="/funds" class="btn-icon variant-ghost-surface">←</a>
		<h1 class="h1">Create New Fund</h1>
	</div>

	<div class="card p-8">
		<form
			bind:this={form}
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
			<!-- Fund Name -->
			<div>
				<label for="name" class="label">
					<span>Fund Name *</span>
				</label>
				<input
					id="name"
					name="name"
					type="text"
					class="input"
					placeholder="e.g., Emergency Fund, Car Repairs, Vacation"
					required
				/>
			</div>

			<!-- Description -->
			<div>
				<label for="description" class="label">
					<span>Description</span>
				</label>
				<textarea
					id="description"
					name="description"
					class="textarea"
					rows="3"
					placeholder="Optional description of this fund's purpose"
				></textarea>
			</div>

			<!-- Color Selection -->
			<div>
				<label class="label">
					<span>Fund Color</span>
				</label>
				<div class="flex flex-wrap gap-2">
					{#each fundColors as color}
						<button
							type="button"
							class="w-8 h-8 rounded-full border-2 {selectedColor === color
								? 'border-surface-900 ring-2 ring-primary-500'
								: 'border-surface-300'}"
							style="background-color: {color}"
							onclick={() => handleColorSelect(color)}
							aria-label="Select color {color}"
						></button>
					{/each}
				</div>
				<input type="hidden" name="color" value={selectedColor} />
			</div>

			<!-- Icon Selection -->
			<div>
				<label class="label">
					<span>Fund Icon (Optional)</span>
				</label>
				<div class="grid grid-cols-10 gap-2">
					{#each fundIcons as icon}
						<button
							type="button"
							class="btn-icon text-2xl {selectedIcon === icon
								? 'variant-filled-primary'
								: 'variant-ghost-surface'}"
							onclick={() => handleIconSelect(icon)}
							aria-label="Select icon {icon}"
						>
							{icon}
						</button>
					{/each}
				</div>
				<input type="hidden" name="icon" value={selectedIcon} />
			</div>

			<!-- Target Amount -->
			<div>
				<label for="target" class="label">
					<span>Target Amount (Optional)</span>
				</label>
				<div class="input-group input-group-divider grid-cols-[auto_1fr]">
					<div class="input-group-shim">$</div>
					<input
						id="target"
						type="number"
						step="0.01"
						placeholder="0.00"
						bind:value={targetAmount}
						oninput={handleTargetInput}
					/>
				</div>
				<input
					type="hidden"
					name="targetCents"
					value={targetAmount ? parseCurrency(targetAmount) : ''}
				/>
				<p class="text-xs text-surface-500 mt-1">Set a savings goal for this fund</p>
			</div>

			<!-- Minimum Reserve -->
			<div>
				<label for="minReserve" class="label">
					<span>Minimum Reserve (Optional)</span>
				</label>
				<div class="input-group input-group-divider grid-cols-[auto_1fr]">
					<div class="input-group-shim">$</div>
					<input
						id="minReserve"
						type="number"
						step="0.01"
						placeholder="0.00"
						bind:value={minReserveAmount}
					/>
				</div>
				<input
					type="hidden"
					name="minReserveCents"
					value={minReserveAmount ? parseCurrency(minReserveAmount) : ''}
				/>
				<p class="text-xs text-surface-500 mt-1">
					Keep this minimum amount in the fund at all times
				</p>
			</div>

			<!-- Preview -->
			<div class="card variant-filled-surface p-4">
				<h3 class="h3 mb-3">Preview</h3>
				<div class="flex items-center space-x-3">
					{#if selectedIcon}
						<span class="text-2xl">{selectedIcon}</span>
					{:else}
						<div class="w-8 h-8 rounded-full" style="background-color: {selectedColor}"></div>
					{/if}
					<div>
						<p class="font-bold">Fund Name</p>
						{#if targetAmount}
							<p class="text-sm text-surface-500">Target: ${targetAmount}</p>
						{/if}
					</div>
				</div>
			</div>

			<!-- Submit Button -->
			<div class="flex justify-end space-x-4">
				<a href="/funds" class="btn variant-ghost-surface">Cancel</a>
				<button type="submit" class="btn variant-filled-primary" disabled={isSubmitting}>
					{#if isSubmitting}
						<span>Creating...</span>
					{:else}
						<span>Create Fund</span>
					{/if}
				</button>
			</div>
		</form>
	</div>
</div>
