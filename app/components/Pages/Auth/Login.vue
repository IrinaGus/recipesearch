<script setup lang="ts">
	// TYPES
	interface TForm {
		email: string
		password: string
	}


	// USE
	const { t } = useAnI18n()
	const { login } = useAuth()


	// DATA
	const form = useAnForm<TForm>({
		email: { default: '', rules: [{ type: 'email', required: true, message: t('InvalidEmail') }] },
		password: { default: '', rules: [{ required: true, message: t('Required') }] }
	})

	const loading = ref(false)
	const serverError = ref('')


	// METHODS
	const submit = async () => {
		const valid = await form.validator.check()
		if (!valid.pass) return

		loading.value = true
		serverError.value = ''

		try {
			await login({ email: form.state.email, password: form.state.password })
			await navigateTo('/search')
		} catch (e) {
			serverError.value = t(getErrorKey(e) || 'SomethingWrong')
		} finally {
			loading.value = false
		}
	}
</script>

<template>
	<section class="auth -section">
		<div class="auth__card --card">
			<h2 class="auth__title">{{ t('Login') }}</h2>

			<form class="auth__form" @submit.prevent="submit">
				<UIInput
					v-model="form.state.email"
					:label="t('Email')"
					type="email"
					:error="form.validator.errors?.email"
					required
					autocomplete="email"
				/>

				<UIInput
					v-model="form.state.password"
					:label="t('Password')"
					type="password"
					:error="form.validator.errors?.password"
					required
					autocomplete="current-password"
				/>

				<p v-if="serverError" class="auth__error">{{ serverError }}</p>

				<UIButton type="submit" variant="orange" :loading="loading">{{ t('Login') }}</UIButton>
			</form>

			<p class="auth__switch">
				{{ t('NoAccount') }}
				<NuxtLink to="/auth/register" class="auth__link">{{ t('Register') }}</NuxtLink>
			</p>
		</div>
	</section>
</template>

<style scoped>
	.auth {
		display: flex;
		justify-content: center;
	}

	.auth__card {
		width: 100%;
		max-width: 420px;
		padding: 40px;
	}

	.auth__title {
		text-align: center;
		margin-bottom: 28px;
	}

	.auth__form {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.auth__error {
		font-size: 14px;
		color: var(--Color-Error);
	}

	.auth__switch {
		margin-top: 24px;
		text-align: center;
		font-size: 14px;
		color: var(--Color-TextLight);
	}

	.auth__link {
		color: var(--Color-OrangeDark);
		font-weight: 600;

		&:hover {
			text-decoration: underline;
		}
	}
</style>
