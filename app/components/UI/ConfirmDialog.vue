<script setup lang="ts">
	// TYPES
	interface TConfirmParams {
		title?: string
		message?: string
		confirmText?: string
		cancelText?: string
		danger?: boolean
		confirm?: () => void
	}

	interface TProps {
		params: TConfirmParams
	}


	const emit = defineEmits(['close'])


	const props = defineProps<TProps>()


	// USE
	const { t } = useAnI18n()


	// METHODS
	const onConfirm = () => props.params.confirm?.()
</script>

<template>
	<div class="confirm">
		<h3 v-if="props.params.title" class="confirm__title">{{ props.params.title }}</h3>

		<p v-if="props.params.message" class="confirm__message">{{ props.params.message }}</p>

		<div class="confirm__actions">
			<button type="button" class="confirm__btn -cancel" @click="emit('close')">
				{{ props.params.cancelText || t('Cancel') }}
			</button>
			<button
				type="button"
				class="confirm__btn"
				:class="props.params.danger ? '-danger' : '-confirm'"
				@click="onConfirm"
			>
				{{ props.params.confirmText || t('Continue') }}
			</button>
		</div>
	</div>
</template>

<style scoped>
	.confirm {
		width: min(420px, 92vw);
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 28px;
		background: var(--Color-White);
		border-radius: var(--Radius-Lg);
		box-shadow: var(--Shadow-Md);

		@media (width < 768px) {
			width: 100%;
			border-radius: var(--Radius-Lg) var(--Radius-Lg) 0 0;
		}
	}

	.confirm__title {
		font-size: 20px;
	}

	.confirm__message {
		font-size: 15px;
		line-height: 1.6;
		color: var(--Color-TextLight);
	}

	.confirm__actions {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
		margin-top: 8px;
	}

	.confirm__btn {
		padding: 10px 22px;
		border-radius: var(--Radius-Pill);
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		transition: background var(--Transition-Base), color var(--Transition-Base), border-color var(--Transition-Base);
	}

	.confirm__btn.-cancel {
		background: var(--Color-White);
		color: var(--Color-Text);
		border: 1px solid var(--Color-Border);

		&:hover {
			border-color: var(--Color-OrangeLight);
		}
	}

	.confirm__btn.-confirm {
		background: var(--Color-Orange);
		color: var(--Color-White);

		&:hover {
			background: var(--Color-OrangeDark);
		}
	}

	.confirm__btn.-danger {
		background: var(--Color-Error);
		color: var(--Color-White);

		&:hover {
			filter: brightness(0.94);
		}
	}
</style>