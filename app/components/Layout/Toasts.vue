<script setup lang="ts">
	// USE
	const toast = useToast()
</script>

<template>
	<ClientOnly>
		<Teleport to="body">
			<div class="toasts" aria-live="polite">
				<TransitionGroup name="toast">
					<button
						v-for="item in toast.items.value"
						:key="item.id"
						type="button"
						class="toast"
						:class="`-${item.type}`"
						@click="toast.remove(item.id)"
					>
						<Icon
							:name="item.type === 'success' ? 'heroicons:check-circle' : 'heroicons:exclamation-circle'"
							class="toast__icon"
						/>
						<span class="toast__msg">{{ item.message }}</span>
					</button>
				</TransitionGroup>
			</div>
		</Teleport>
	</ClientOnly>
</template>

<style scoped>
	.toasts {
		position: fixed;
		bottom: 24px;
		right: 24px;
		z-index: 300;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 10px;
		pointer-events: none;

		@media (width < 768px) {
			bottom: 16px;
			right: 16px;
			left: 16px;
			align-items: stretch;
		}
	}

	.toast {
		display: flex;
		align-items: center;
		gap: 10px;
		max-width: min(360px, 90vw);
		padding: 12px 16px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-left: 3px solid var(--Color-Success);
		border-radius: var(--Radius-Md);
		box-shadow: var(--Shadow-Md);
		text-align: left;
		pointer-events: auto;
		transition: transform var(--Transition-Base);

		&:hover {
			transform: translateY(-1px);
		}

		&.-error {
			border-left-color: var(--Color-Error);
		}
	}

	.toast__icon {
		flex-shrink: 0;
		font-size: 20px;
		color: var(--Color-Success);
	}

	.toast.-error .toast__icon {
		color: var(--Color-Error);
	}

	.toast__msg {
		font-size: 14px;
		font-weight: 500;
		color: var(--Color-Text);
	}

	.toast-enter-active,
	.toast-leave-active {
		transition: opacity var(--Transition-Base), transform var(--Transition-Base);
	}

	.toast-enter-from,
	.toast-leave-to {
		opacity: 0;
		transform: translateX(16px);
	}
</style>