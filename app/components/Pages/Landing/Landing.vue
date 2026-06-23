<script setup lang="ts">
	import logo from '~/assets/images/logo.webp'


	// USE
	const { t } = useAnI18n()
</script>

<template>
	<section class="landing">
		<div class="landing__inner -container">
			<div class="landing__brand">
				<img :src="logo" :alt="t('AppName')" class="landing__logo">

				<span class="landing__name">Menu<span class="landing__name__accent">Finder</span></span>

				<UISparkles />
			</div>

			<p class="landing__body">{{ t('WelcomeBody') }}</p>

			<div class="landing__actions">
				<UIButton to="/auth/register" variant="orange">{{ t('Register') }}</UIButton>
				<UIButton to="/auth/login" variant="white">{{ t('Login') }}</UIButton>
				<UIButton to="/search" variant="ghost">{{ t('Skip') }}</UIButton>
			</div>
		</div>
	</section>
</template>

<style scoped>
	.landing {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: calc(100vh - var(--Header-Space));
		background:
			radial-gradient(circle at 20% 20%, var(--Color-PeachLight), transparent 45%),
			radial-gradient(circle at 80% 30%, var(--Color-CreamDark), transparent 50%);
	}

	.landing__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 20px;
		max-width: 720px;
	}

	.landing__brand {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding: 28px 48px;
	}

	.landing__logo {
		height: 132px;
		width: auto;
		object-fit: contain;
		filter: drop-shadow(0 8px 20px rgba(31, 52, 71, 0.18));
	}

	.landing__name {
		font-family: var(--Font-Display);
		font-size: 52px;
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.01em;
		color: var(--Color-Navy);
	}

	.landing__name__accent {
		margin-left: 0.22em;
		color: var(--Color-OrangeDark);
	}

	.landing__body {
		font-size: 18px;
		color: var(--Color-TextLight);
		max-width: 48ch;
	}

	.landing__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 16px;
	}

	@media (width < 768px) {
		.landing__logo {
			height: 26vw;
		}

		.landing__name {
			font-size: 34px;
		}

		.landing__brand {
			padding: 20px 28px;
		}
	}
</style>
