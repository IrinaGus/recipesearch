<script setup lang="ts">
	// USE
	const { lang } = useAnI18n()


	// INIT
	useHead({
		htmlAttrs: {
			lang: lang
		}
	})
</script>

<template>
	<div :key="lang" class="layout">
		<LayoutHeader />

		<main class="layout__main">
			<slot />
		</main>
	</div>

	<AnDialogs />

	<LayoutToasts />
</template>

<style scoped>
	.layout {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.layout__main {
		flex: 1;
		padding-top: var(--Header-Space);
	}
</style>
