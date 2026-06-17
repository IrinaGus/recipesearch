<script setup lang="ts">
	// TYPES
	interface TProps {
		photos: string[]
	}


	const emit = defineEmits(['open'])


	const props = defineProps<TProps>()


	// DATA
	const active = ref(0)
	const wheelLock = ref(false)


	// METHODS
	const go = (index: number) => {
		const count = props.photos.length
		active.value = ((index % count) + count) % count
	}

	const onItem = (index: number) => {
		if (index === active.value) emit('open', index)
		else go(index)
	}

	const onWheel = (e: WheelEvent) => {
		if (props.photos.length < 2) return
		e.preventDefault()
		if (wheelLock.value) return

		wheelLock.value = true
		go(active.value + (e.deltaY > 0 ? 1 : -1))
		setTimeout(() => { wheelLock.value = false }, 220)
	}

	const itemStyle = (index: number) => {
		const count = props.photos.length

		// Кратчайшее расстояние по кругу, чтобы первое/последнее были соседями
		let diff = index - active.value
		if (diff > count / 2) diff -= count
		if (diff < -count / 2) diff += count

		const abs = Math.abs(diff)

		return {
			transform: `translateX(calc(-50% + ${diff * 28}%)) scale(${1 - abs * 0.12}) rotateY(${diff * -6}deg)`,
			zIndex: String(100 - abs),
			opacity: abs > 2 ? '0' : String(1 - abs * 0.2),
			pointerEvents: abs > 2 ? 'none' : 'auto'
		}
	}
</script>

<template>
	<div class="carousel">
		<div class="carousel__stage">
			<button
				v-for="(photo, index) in props.photos"
				:key="`slide${index}`"
				type="button"
				class="carousel__item"
				:class="{ '-active': index === active }"
				:style="itemStyle(index)"
				@click="onItem(index)"
				@wheel="onWheel"
			>
				<NuxtImg :src="photo" :alt="`photo ${index + 1}`" class="carousel__img" />
			</button>
		</div>

		<div v-if="props.photos.length > 1" class="carousel__dots">
			<button
				v-for="(photo, index) in props.photos"
				:key="`dot${index}`"
				type="button"
				class="carousel__dot"
				:class="{ '-active': index === active }"
				@click="go(index)"
			/>
		</div>
	</div>
</template>

<style scoped>
	.carousel {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 18px;
	}

	.carousel__stage {
		position: relative;
		width: 100%;
		height: 226px;
		perspective: 1400px;
		overflow: hidden;

		@media (width < 768px) {
			height: 154px;
		}
	}

	.carousel__item {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		width: 290px;
		max-width: 70%;
		transform-origin: center center;
		transition: transform var(--Transition-Base), opacity var(--Transition-Base);
		cursor: pointer;

		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: var(--Radius-Lg);
			background: rgba(228, 227, 230, 0.5);
			opacity: 0;
			transition: opacity var(--Transition-Base);
			pointer-events: none;
		}

		&:not(.-active)::after {
			opacity: 1;
		}

		@media (width < 768px) {
			width: 186px;
			max-width: 78%;
		}
	}

	.carousel__img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: var(--Radius-Lg);
		box-shadow: 0 12px 30px rgba(58, 46, 37, 0.28);
	}

	.carousel__item:not(.-active) .carousel__img {
		filter: blur(5px) grayscale(0.6) brightness(1.02);
	}

	.carousel__dots {
		display: flex;
		gap: 8px;
	}

	.carousel__dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--Color-Peach);
		cursor: pointer;
		transition: background var(--Transition-Base), transform var(--Transition-Base);

		&.-active {
			background: var(--Color-Orange);
			transform: scale(1.25);
		}
	}
</style>