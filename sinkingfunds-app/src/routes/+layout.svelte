<script lang="ts">
	import '../app.css';
	import { AppShell, AppBar } from '@skeletonlabs/skeleton';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	
	let { children } = $props();

	// Navigation items
	const navItems = [
		{ href: '/', label: 'Dashboard', icon: '📊' },
		{ href: '/funds', label: 'Funds', icon: '💰' },
		{ href: '/transactions', label: 'Transactions', icon: '📋' },
		{ href: '/allocations', label: 'Allocations', icon: '📈' },
		{ href: '/reports', label: 'Reports', icon: '📈' },
		{ href: '/settings', label: 'Settings', icon: '⚙️' }
	];

	function isActiveRoute(href: string) {
		if (href === '/') {
			return $page.url.pathname === '/';
		}
		return $page.url.pathname.startsWith(href);
	}
</script>

<AppShell>
	<svelte:fragment slot="header">
		<AppBar>
			<svelte:fragment slot="lead">
				<div class="flex items-center space-x-4">
					<button class="btn-icon variant-filled-primary" onclick={() => goto('/')}>
						💰
					</button>
					<h1 class="text-xl font-bold">Sinking Funds Manager</h1>
				</div>
			</svelte:fragment>
			<svelte:fragment slot="trail">
				<div class="hidden md:flex items-center space-x-4">
					{#each navItems as item}
						<button 
							class="btn {isActiveRoute(item.href) ? 'variant-filled-primary' : 'variant-ghost-surface'}"
							onclick={() => goto(item.href)}
						>
							<span class="mr-2">{item.icon}</span>
							{item.label}
						</button>
					{/each}
				</div>
			</svelte:fragment>
		</AppBar>
	</svelte:fragment>

	<svelte:fragment slot="sidebarLeft">
		<div class="w-64 h-full bg-surface-100-800-token border-r border-surface-300-600-token md:hidden">
			<nav class="list-nav p-4">
				<ul>
					{#each navItems as item}
						<li>
							<a 
								href={item.href}
								class="option {isActiveRoute(item.href) ? 'variant-filled-primary' : ''}"
							>
								<span class="mr-3">{item.icon}</span>
								<span class="flex-auto">{item.label}</span>
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</div>
	</svelte:fragment>

	<!-- Main content -->
	<div class="container mx-auto p-8 space-y-8 h-full">
		{@render children()}
	</div>

	<svelte:fragment slot="pageFooter">
		<div class="text-center text-sm text-surface-500 py-4">
			<p>&copy; 2025 Sinking Funds Manager. Track your spending, build your savings.</p>
		</div>
	</svelte:fragment>
</AppShell>
