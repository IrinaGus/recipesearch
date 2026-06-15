<script setup lang="ts">
	// USE
	const { t } = useAnI18n()
	const { isLoggedIn, user, logout } = useAuth()
</script>

<template>
	<header class="header">
		<div class="header__inner -container -flex -flex__yCenter -flex__between">
			<NuxtLink to="/" class="header__logo">
				<Icon name="heroicons:fire-solid" class="header__logo__icon" />
				<span class="header__logo__text">{{ t('AppName') }}</span>
			</NuxtLink>

			<nav class="header__nav -flex -flex__yCenter -flex__gap16">
				<NuxtLink to="/search" class="header__link">{{ t('Search') }}</NuxtLink>

				<template v-if="isLoggedIn">
					<NuxtLink to="/cabinet" class="header__link">{{ t('MyCabinet') }}</NuxtLink>
					<span class="header__user">{{ user?.name }}</span>
					<UIButton variant="outline" @click="logout">{{ t('Logout') }}</UIButton>
				</template>

				<template v-else>
					<NuxtLink to="/auth/login" class="header__link">{{ t('Login') }}</NuxtLink>
					<UIButton to="/auth/register" variant="orange">{{ t('Register') }}</UIButton>
				</template>

				<LayoutLangSwitch />
			</nav>
		</div>
	</header>
</template>

<style scoped>
	.header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: var(--Header-Height);
		background: rgba(255, 248, 241, 0.85);
		backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--Color-Border);
		z-index: 100;
	}

	.header__inner {
		height: 100%;
	}

	.header__logo {
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--Font-Display);
		font-size: 20px;
		font-weight: 700;
		color: var(--Color-Text);
	}

	.header__logo__icon {
		font-size: 24px;
		color: var(--Color-Orange);
	}

	.header__link {
		font-size: 15px;
		font-weight: 500;
		color: var(--Color-TextLight);

		&:hover {
			color: var(--Color-OrangeDark);
		}
	}

	.header__user {
		font-size: 14px;
		font-weight: 600;
		color: var(--Color-Text);
	}

	@media (width < 768px) {
		.header__user {
			display: none;
		}

		.header__logo__text {
			display: none;
		}
	}
</style>
