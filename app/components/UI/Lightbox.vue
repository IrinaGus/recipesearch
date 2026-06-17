<script setup lang="ts">
	// TYPES
	interface TProps {
		modelValue: boolean
		photos: string[]
		index?: number
	}


	const emit = defineEmits(['update:modelValue', 'update:index'])


	const props = withDefaults(defineProps<TProps>(), {
		index: 0
	})


	// METHODS
	const close = () => emit('update:modelValue', false)

	const prev = () => {
		const value = (props.index - 1 + props.photos.length) % props.photos.length
		emit('update:index', value)
	}

	const next = () => {
		const value = (props.index + 1) % props.photos.length
		emit('update:index', value)
	}

	const onKey = (e: KeyboardEvent) => {
		if (!props.modelValue) return
		if (e.key === 'Escape') close()
		if (e.key === 'ArrowLeft') prev()
		if (e.key === 'ArrowRight') next()
	}

	const onBackdrop = (e: MouseEvent) => {
		// Выше середины (уровня стрелок) — закрываем, ниже — листаем по стороне клика
		if (e.clientY < window.innerHeight / 2) {
			close()
		} else if (e.clientX < window.innerWidth / 2) {
			prev()
		} else {
			next()
		}
	}


	// EVENTS
	onMounted(() => window.addEventListener('keydown', onKey))

	onUnmounted(() => {
		window.removeEventListener('keydown', onKey)
		document.body.style.overflow = ''
	})


	// WATCHES
	watch(() => props.modelValue, value => {
		document.body.style.overflow = value ? 'hidden' : ''
	})
</script>

<template>
	<ClientOnly>
		<Teleport to="body">
			<Transition name="lightbox">
				<div v-if="props.modelValue && props.photos.length" class="lightbox" @click.self="onBackdrop">
					<button type="button" class="lightbox__close" @click="close">
						<Icon name="heroicons:x-mark" />
					</button>

					<button
						v-if="props.photos.length > 1"
						type="button"
						class="lightbox__nav -prev"
						@click.stop="prev"
					>
						<Icon name="heroicons:chevron-left" />
					</button>

					<NuxtImg :src="props.photos[props.index]" class="lightbox__img" />

					<button
						v-if="props.photos.length > 1"
						type="button"
						class="lightbox__nav -next"
						@click.stop="next"
					>
						<Icon name="heroicons:chevron-right" />
					</button>

					<div v-if="props.photos.length > 1" class="lightbox__counter">
						{{ props.index + 1 }} / {{ props.photos.length }}
					</div>
				</div>
			</Transition>
		</Teleport>
	</ClientOnly>
</template>

<style scoped>
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: rgba(120, 116, 112, 0.45);
		backdrop-filter: blur(10px);
		user-select: none;

		@media (width < 768px) {
			padding: 12px;
		}
	}

	.lightbox__img {
		width: auto;
		height: 88vh;
		max-width: 90vw;
		object-fit: contain;
		border-radius: var(--Radius-Lg);
		-webkit-user-drag: none;

		@media (width < 768px) {
			width: 92vw;
			height: auto;
			max-height: 80vh;
		}
	}

	.lightbox__close {
		position: absolute;
		top: 20px;
		right: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: rgba(58, 46, 37, 0.12);
		color: var(--Color-Text);
		font-size: 24px;
		cursor: pointer;
		transition: background var(--Transition-Base);

		&:hover {
			background: rgba(58, 46, 37, 0.22);
		}
	}

	.lightbox__nav {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		align-items: center;
		justify-content: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: rgba(58, 46, 37, 0.12);
		color: var(--Color-Text);
		font-size: 40px;
		cursor: pointer;
		transition: background var(--Transition-Base);

		&:hover {
			background: rgba(58, 46, 37, 0.22);
		}

		&.-prev {
			left: 24px;
		}

		&.-next {
			right: 24px;
		}

		@media (width < 768px) {
			width: 54px;
			height: 54px;
			font-size: 30px;

			&.-prev {
				left: 8px;
			}

			&.-next {
				right: 8px;
			}
		}
	}

	.lightbox__counter {
		position: absolute;
		bottom: 24px;
		left: 50%;
		transform: translateX(-50%);
		font-size: 14px;
		font-weight: 600;
		color: var(--Color-Text);
		opacity: 0.7;
	}

	.lightbox-enter-active,
	.lightbox-leave-active {
		transition: opacity var(--Transition-Base);
	}

	.lightbox-enter-from,
	.lightbox-leave-to {
		opacity: 0;
	}
</style>