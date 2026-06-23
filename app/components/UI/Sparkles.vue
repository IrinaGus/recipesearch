<script setup lang="ts">
	// TYPES
	interface TSpark {
		dur: number
		delay: number
		flk: number
		flkDelay: number
		size: number
		color: string
	}


	// DATA
	const sparks = ref<TSpark[]>([])


	// METHODS
	const buildSparks = () => {
		const colors = [
			'var(--Color-OrangeLight)',
			'var(--Color-Orange)',
			'var(--Color-OrangeDark)',
			'var(--Color-Cream)',
			'var(--Color-NavyLight)'
		]
		const rnd = (min: number, max: number) => min + Math.random() * (max - min)
		const total = 9 + Math.floor(Math.random() * 9)

		sparks.value = Array.from({ length: total }, () => {
			const dur = rnd(7000, 13000)
			const flk = rnd(1400, 3600)

			return {
				dur,
				delay: -rnd(0, dur),
				flk,
				flkDelay: -rnd(0, flk),
				size: rnd(3, 6),
				color: colors[Math.floor(Math.random() * colors.length)]!
			}
		})
	}

	const sparkStyle = (s: TSpark) => ({
		'--dur': `${s.dur}ms`,
		'--dl': `${s.delay}ms`,
		'--flk': `${s.flk}ms`,
		'--flk-dl': `${s.flkDelay}ms`,
		'--sz': `${s.size}px`,
		'--clr': s.color
	})


	// EVENTS
	onMounted(buildSparks)
</script>

<template>
	<div class="sparkles" aria-hidden="true">
		<span
			v-for="(s, i) in sparks"
			:key="`spark${i}`"
			class="sparkles__spark"
			:style="sparkStyle(s)"
		/>
	</div>
</template>

<style scoped>
	.sparkles {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.sparkles__spark {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--sz);
		height: var(--sz);
		border-radius: 50%;
		background: var(--clr);
		box-shadow: 0 0 6px 1px var(--clr);
		transform: translate(-50%, -50%);
		will-change: top, left, opacity;
		animation:
			sparkRun var(--dur) linear infinite,
			sparkFlicker var(--flk) ease-in-out infinite;
		animation-delay: var(--dl), var(--flk-dl);
	}

	@keyframes sparkRun {
		0%   { top: 0%;   left: 0%; }
		25%  { top: 0%;   left: 100%; }
		50%  { top: 100%; left: 100%; }
		75%  { top: 100%; left: 0%; }
		100% { top: 0%;   left: 0%; }
	}

	@keyframes sparkFlicker {
		0%, 100% { opacity: 0; }
		50%      { opacity: 0.95; }
	}

	@media (prefers-reduced-motion: reduce) {
		.sparkles__spark {
			display: none;
		}
	}
</style>
