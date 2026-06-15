<script setup lang="ts">
	// TYPES
	interface TForm {
		name: string
		email: string
		password: string
		confirmPassword: string
	}


	// USE
	const { t } = useAnI18n()
	const { register } = useAuth()


	// DATA
	const form = useAnForm<TForm>({
		name: { default: '', rules: [{ required: true, message: t('Required') }] },
		email: { default: '', rules: [{ type: 'email', required: true, message: t('InvalidEmail') }] },
		password: { default: '', rules: [{ required: true, min: 8, message: t('PasswordTooShort') }] },
		confirmPassword: { default: '', rules: [{ required: true, message: t('Required') }] }
	})

	const loading = ref(false)
	const serverError = ref('')
	const confirmError = ref('')


	// METHODS
	const submit = async () => {
		const valid = await form.validator.check()
		if (!valid.pass) return

		confirmError.value = ''
		if (form.state.password !== form.state.confirmPassword) {
			confirmError.value = t('PasswordsDoNotMatch')
			return
		}

		loading.value = true
		serverError.value = ''

		try {
			await register({ name: form.state.name, email: form.state.email, password: form.state.password })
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
			<h2 class="auth__title">{{ t('Register') }}</h2>

			<form class="auth__form" @submit.prevent="submit">
				<UIInput
					v-model="form.state.name"
					:label="t('Name')"
					:error="form.validator.errors?.name"
					required
					autocomplete="name"
				/>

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
					autocomplete="new-password"
				/>

				<UIInput
					v-model="form.state.confirmPassword"
					:label="t('ConfirmPassword')"
					type="password"
					:error="form.validator.errors?.confirmPassword || confirmError"
					required
					autocomplete="new-password"
				/>

				<p v-if="serverError" class="auth__error">{{ serverError }}</p>

				<UIButton type="submit" variant="orange" :loading="loading">{{ t('Register') }}</UIButton>
			</form>

			<p class="auth__switch">
				{{ t('HaveAccount') }}
				<NuxtLink to="/auth/login" class="auth__link">{{ t('Login') }}</NuxtLink>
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