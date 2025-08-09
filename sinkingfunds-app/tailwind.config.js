/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: [
		'./src/**/*.{html,js,svelte,ts}',
		'./node_modules/@skeletonlabs/skeleton/**/*.{html,js,svelte,ts}'
	],
	theme: {
		extend: {
			fontFamily: {
				'fira-mono': ['Fira Mono', 'monospace']
			}
		}
	},
	plugins: [
		require('@skeletonlabs/tw-plugin')
	]
};
