<script setup lang="ts">
	// TYPES
	interface TProps {
		to?: string
		href?: string
		variant?: 'orange' | 'peach' | 'outline' | 'ghost' | 'white'
		type?: 'button' | 'submit' | 'reset'
		loading?: boolean
		disabled?: boolean
		title?: string
	}


	const props = withDefaults(defineProps<TProps>(), {
		variant: 'orange',
		type: 'button',
		loading: false,
		disabled: false,
		to: '',
		href: '',
		title: ''
	})


	// COMPUTED
	const tag = computed(() => {
		if (props.to) return 'NuxtLink'
		if (props.href) return 'a'
		return 'button'
	})

	const classes = computed(() => [
		'btn',
		`-${props.variant}`,
		{
			'-loading': props.loading,
			'-disabled': props.disabled
		}
	])
</script>

<template>
	<NuxtLink
		v-if="tag === 'NuxtLink'"
		:to="props.to"
		:class="classes"
		:title="props.title || undefined"
	>
		<slot />
	</NuxtLink>

	<a
		v-else-if="tag === 'a'"
		:href="props.href"
		:class="classes"
		:title="props.title || undefined"
	>
		<slot />
	</a>

	<button
		v-else
		:type="props.type"
		:class="classes"
		:disabled="props.disabled || props.loading"
		:title="props.title || undefined"
	>
		<span v-if="props.loading" class="btn__spinner" />
		<slot />
	</button>
</template>

<style scoped>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 12px 28px;
		border-radius: var(--Radius-Pill);
		font-size: 15px;
		font-weight: 600;
		letter-spacing: 0.01em;
		text-decoration: none;
		cursor: pointer;
		transition: background var(--Transition-Base), color var(--Transition-Base), border-color var(--Transition-Base), transform var(--Transition-Base), box-shadow var(--Transition-Base);
		border: 1px solid transparent;

		&:active {
			transform: translateY(1px);
		}

		&.-disabled,
		&.-loading {
			opacity: 0.6;
			pointer-events: none;
		}

		&.-orange {
			background: var(--Color-Orange);
			color: var(--Color-White);
			box-shadow: var(--Shadow-Sm);

			&:hover {
				background: var(--Color-OrangeDark);
				box-shadow: var(--Shadow-Md);
			}
		}

		&.-peach {
			background: var(--Color-Peach);
			color: var(--Color-Text);

			&:hover {
				background: var(--Color-OrangeLight);
			}
		}

		&.-outline {
			background: transparent;
			color: var(--Color-OrangeDark);
			border-color: var(--Color-OrangeLight);

			&:hover {
				background: var(--Color-PeachLight);
			}
		}

		&.-ghost {
			background: transparent;
			color: var(--Color-OrangeDark);

			&:hover {
				color: var(--Color-Orange);
			}
		}

		&.-white {
			background: var(--Color-White);
			color: var(--Color-Text);
			border-color: var(--Color-Border);

			&:hover {
				border-color: var(--Color-OrangeLight);
			}
		}
	}

	.btn__spinner {
		width: 14px;
		height: 14px;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}
</style>
