<script setup lang="ts">
	import { onClickOutside } from '@vueuse/core'


	// TRANSLATE
	const translate = {
		en: {
			Greeting: 'Hello, {{name}}!',
			SearchRecipes: 'Recipe search'
		},
		ru: {
			Greeting: 'Здравствуйте, {{name}}!',
			SearchRecipes: 'Поиск рецептов'
		}
	}


	// USE
	const { t } = useAnI18n(translate)
	const route = useRoute()
	const { isLoggedIn, user, logout } = useAuth()


	// DATA
	const refRoot = ref<HTMLElement>()
	const open = ref(false)


	// METHODS
	const toggle = () => {
		open.value = !open.value
	}

	const onLogout = () => {
		open.value = false
		logout()
	}


	// COMPUTED
	const letter = computed(() => user.value?.name?.trim()?.charAt(0)?.toUpperCase() || '')

	const nav = computed(() => route.path === '/cabinet'
		? { to: '/search', key: 'SearchRecipes' }
		: { to: '/cabinet', key: 'MyCabinet' }
	)


	// EVENTS
	onClickOutside(refRoot, () => {
		open.value = false
	})
</script>

<template>
	<NuxtLink v-if="!isLoggedIn" to="/auth/login" class="account__btn" :aria-label="t('Login')">
		<span class="account__lens">
			<Icon name="heroicons:user" class="account__icon" />
		</span>
	</NuxtLink>

	<div v-else ref="refRoot" class="account">
		<button
			class="account__btn"
			:class="{ '-active': open }"
			:aria-label="user?.name"
			:aria-expanded="open"
			@click="toggle"
		>
			<span class="account__lens">
				<span v-if="letter" class="account__letter">{{ letter }}</span>
				<Icon v-else name="heroicons:user" class="account__icon" />
			</span>
		</button>

		<transition name="account-pop">
			<div v-if="open" class="account__pop">
				<span class="account__avatar">
					<span v-if="letter" class="account__avatar__letter">{{ letter }}</span>
					<Icon v-else name="heroicons:user" class="account__avatar__icon" />
				</span>

				<p class="account__greeting">{{ t('Greeting', { name: user?.name }) }}</p>

				<NuxtLink :to="nav.to" class="account__nav" @click="open = false">{{ t(nav.key) }}</NuxtLink>

				<button class="account__logout" @click="onLogout">
					<Icon name="heroicons:arrow-right-start-on-rectangle" class="account__logout__icon" />
					{{ t('Logout') }}
				</button>
			</div>
		</transition>
	</div>
</template>

<style scoped>
	.account {
		position: relative;
		display: inline-flex;
	}

	.account__btn {
		--size: 44px;
		position: relative;
		display: inline-flex;
		width: var(--size);
		height: var(--size);
		flex-shrink: 0;
		padding: 0;
		transition: transform var(--Transition-Base);

		&:hover {
			transform: translateY(-1px);
		}

		&:hover .account__lens,
		&.-active .account__lens {
			border-color: var(--Color-OrangeDark);
		}

		/* magnifier handle */
		&::after {
			content: '';
			position: absolute;
			right: -1px;
			bottom: -1px;
			width: 13px;
			height: 4px;
			border-radius: var(--Radius-Pill);
			background: var(--Color-Navy);
			transform: rotate(45deg);
			transform-origin: right center;
			transition: background var(--Transition-Base);
		}

		&:hover::after,
		&.-active::after {
			background: var(--Color-OrangeDark);
		}
	}

	.account__lens {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		border: 3px solid var(--Color-Navy);
		border-radius: 50%;
		background: var(--Color-Cream);
		box-shadow: var(--Shadow-Sm);
		transition: border-color var(--Transition-Base);
	}

	.account__letter {
		font-family: var(--Font-Display);
		font-size: 18px;
		font-weight: 700;
		line-height: 1;
		color: var(--Color-Navy);
	}

	.account__icon {
		font-size: 20px;
		color: var(--Color-Navy);
	}

	.account__pop {
		position: absolute;
		top: calc(100% + 12px);
		right: 0;
		z-index: 200;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		width: 244px;
		padding: 24px 20px 20px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Lg);
		box-shadow: var(--Shadow-Md);
		text-align: center;

		&::before {
			content: '';
			position: absolute;
			top: -7px;
			right: 16px;
			width: 12px;
			height: 12px;
			background: var(--Color-White);
			border-left: 1px solid var(--Color-Border);
			border-top: 1px solid var(--Color-Border);
			transform: rotate(45deg);
		}
	}

	.account__avatar {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 56px;
		height: 56px;
		border: 3px solid var(--Color-Navy);
		border-radius: 50%;
		background: var(--Color-Cream);
	}

	.account__avatar__letter {
		font-family: var(--Font-Display);
		font-size: 24px;
		font-weight: 700;
		line-height: 1;
		color: var(--Color-Navy);
	}

	.account__avatar__icon {
		font-size: 28px;
		color: var(--Color-Navy);
	}

	.account__greeting {
		font-family: var(--Font-Display);
		font-size: 18px;
		font-weight: 600;
		line-height: 1.3;
		color: var(--Color-Navy);
	}

	.account__nav {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		margin-top: 4px;
		padding: 10px 16px;
		font-size: 14px;
		font-weight: 600;
		color: var(--Color-Navy);
		background: var(--Color-CreamDark);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Pill);
		transition: color var(--Transition-Base), border-color var(--Transition-Base);

		&:hover {
			color: var(--Color-OrangeDark);
			border-color: var(--Color-OrangeLight);
		}
	}

	.account__logout {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		width: 100%;
		padding: 10px 16px;
		font-size: 14px;
		font-weight: 600;
		color: var(--Color-OrangeDark);
		background: var(--Color-PeachLight);
		border-radius: var(--Radius-Pill);
		transition: background var(--Transition-Base), color var(--Transition-Base);

		&:hover {
			background: var(--Color-Orange);
			color: var(--Color-White);
		}
	}

	.account__logout__icon {
		font-size: 16px;
	}

	.account-pop-enter-active,
	.account-pop-leave-active {
		transition: opacity var(--Transition-Base), transform var(--Transition-Base);
	}

	.account-pop-enter-from,
	.account-pop-leave-to {
		opacity: 0;
		transform: translateY(-6px);
	}
</style>