<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	
	let { children } = $props();

	// Navigation items
	const navItems = [
		{ href: '/', label: 'Dashboard', icon: '📊' },
		{ href: '/funds', label: 'Funds', icon: '💰' },
		{ href: '/transactions', label: 'Transactions', icon: '📋' },
		{ href: '/allocations', label: 'Allocations', icon: '📈' },
		{ href: '/periods', label: 'Periods', icon: '🗓️' },
		{ href: '/reports', label: 'Reports', icon: '📈' },
		{ href: '/settings', label: 'Settings', icon: '⚙️' }
	];

	function isActiveRoute(href: string) {
		// Safety check for hydration - ensure page.url is available
		if (!$page?.url?.pathname) {
			return false;
		}
		
		if (href === '/') {
			return $page.url.pathname === '/';
		}
		return $page.url.pathname.startsWith(href);
	}
</script>

<div class="h-full flex flex-col">
	<!-- Header -->
	<header class="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-4">
				<button class="btn-icon bg-blue-600 text-white hover:bg-blue-700" onclick={() => goto('/')}>
					💰
				</button>
				<h1 class="text-xl font-bold">Sinking Funds Manager</h1>
			</div>
			<nav class="hidden md:flex items-center space-x-4">
				{#each navItems as item}
					<button 
						class="btn {isActiveRoute(item.href) ? 'btn-primary' : 'btn-ghost'}"
						onclick={() => goto(item.href)}
					>
						<span class="mr-2">{item.icon}</span>
						{item.label}
					</button>
				{/each}
			</nav>
		</div>
	</header>

	<!-- Mobile Navigation (hidden by default, can be shown with JS later) -->
	<div class="md:hidden bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700">
		<nav class="px-4 py-2">
			<div class="flex flex-wrap gap-2">
				{#each navItems as item}
					<a 
						href={item.href}
						class="btn text-sm {isActiveRoute(item.href) ? 'btn-primary' : 'btn-ghost'}"
					>
						<span class="mr-1 text-xs">{item.icon}</span>
						<span>{item.label}</span>
					</a>
				{/each}
			</div>
		</nav>
	</div>

	<!-- Main content -->
	<main class="flex-1 overflow-auto">
		<div class="container mx-auto p-8 space-y-8 max-w-7xl">
			{@render children()}
		</div>
	</main>

	<!-- Footer -->
	<footer class="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-gray-700">
		<div class="text-center text-sm text-gray-500 py-4">
			<p>&copy; 2025 Sinking Funds Manager. Track your spending, build your savings.</p>
		</div>
	</footer>
</div>
