<script setup lang="ts">
	// USE
	const { lang, set } = useAnI18n()

	const cookie = useCookie<string>('rs_lang', {
		maxAge: 60 * 60 * 24 * 365,
		path: '/',
		sameSite: 'lax'
	})

	const desired = cookie.value || 'en'
	if (desired !== lang.value) {
		set(desired)
	}


	// COMPUTED
	const target = computed(() => (lang.value === 'en' ? 'ru' : 'en'))
	const label = computed(() => (target.value === 'ru' ? 'РУ' : 'EN'))


	// METHODS
	const toggle = () => {
		set(target.value)
		cookie.value = target.value
	}
</script>

<template>
	<button class="langSwitch" :aria-label="label" @click="toggle">
		{{ label }}
	</button>
</template>

<style scoped>
	.langSwitch {
		padding: 6px 10px;
		font-size: 14px;
		font-weight: 600;
		color: var(--Color-TextLight);
		border-radius: var(--Radius-Sm);
		transition: color var(--Transition-Base), background var(--Transition-Base);

		&:hover {
			color: var(--Color-OrangeDark);
			background: var(--Color-CreamDark);
		}
	}
</style>
