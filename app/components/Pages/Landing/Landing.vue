<script setup lang="ts">
	// USE
	const { t } = useAnI18n()
</script>

<template>
	<section class="landing">
		<div class="landing__inner -container">
			<span class="-eyebrow">{{ t('AppName') }}</span>

			<h1 class="landing__title">{{ t('WelcomeTitle') }}</h1>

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
		min-height: calc(100vh - var(--Header-Height));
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

	.landing__title {
		max-width: 12ch;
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
</style>
