<script setup lang="ts">
	import logo from '~/assets/images/logo.webp'


	// USE
	const { t } = useAnI18n()
	const route = useRoute()


	// COMPUTED
	const isSearch = computed(() => route.path === '/search')
</script>

<template>
	<header class="header" :class="{ '-plain': isSearch }">
		<NuxtLink v-if="!isSearch" to="/" class="header__brand">
			<img :src="logo" :alt="t('AppName')" class="header__logo">

			<span class="header__name">Menu<span class="header__name__accent">Finder</span></span>
		</NuxtLink>

		<nav class="header__nav -flex -flex__yCenter -flex__gap8">
			<LayoutAccountButton />

			<LayoutLangSwitch />
		</nav>
	</header>
</template>

<style scoped>
	.header {
		position: fixed;
		top: 12px;
		left: 0;
		right: 0;
		z-index: 100;
		width: calc(100% - 24px);
		max-width: var(--Container-MaxWidth);
		margin: 0 auto;
		height: var(--Header-Height);
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 16px;
		padding: 0 var(--Container-Padding);
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Lg);
		box-shadow: var(--Shadow-Md);

		/* search page: no bar — just the controls on the right */
		&.-plain {
			width: 100%;
			max-width: none;
			margin: 0;
			background: transparent;
			border: 0;
			border-radius: 0;
			box-shadow: none;
			pointer-events: none;
		}
	}

	.header__brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		margin-right: auto;

		&:hover {
			color: inherit;
		}
	}

	.header__logo {
		height: 44px;
		width: auto;
		object-fit: contain;
		filter: drop-shadow(0 4px 10px rgba(31, 52, 71, 0.16));
	}

	.header__name {
		font-family: var(--Font-Display);
		font-size: 24px;
		font-weight: 700;
		line-height: 1;
		color: var(--Color-Navy);
	}

	.header__name__accent {
		margin-left: 0.18em;
		color: var(--Color-OrangeDark);
	}

	.header__nav {
		pointer-events: auto;
	}

	@media (width < 768px) {
		.header__logo {
			height: 36px;
		}

		/* logo-only on mobile — frees room for the account controls */
		.header__name {
			display: none;
		}
	}
</style>