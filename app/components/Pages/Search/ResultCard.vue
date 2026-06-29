<script setup lang="ts">
	import type { TRecipeSearchHit } from '#shared/types'


	// TYPES
	interface TProps {
		hit: TRecipeSearchHit
	}


	const props = defineProps<TProps>()


	// USE
	const { t, lang } = useAnI18n()


	// COMPUTED
	const content = computed(() => hitContent(props.hit, lang.value))
</script>

<template>
	<NuxtLink :to="`/recipe/${props.hit.id}`" class="card --card">
		<div class="card__photo">
			<NuxtImg
				v-if="props.hit.photo"
				:src="props.hit.photo"
				:alt="content.title"
				class="card__img"
				loading="lazy"
			/>
			<div v-else class="card__placeholder">
				<Icon name="heroicons:photo" />
			</div>
		</div>

		<div class="card__body">
			<h3 class="card__title">{{ content.title }}</h3>
			<p class="card__desc">{{ content.description }}</p>
			<p class="card__author">{{ t('By') }} {{ props.hit.author_name }}</p>
		</div>
	</NuxtLink>
</template>

<style scoped>
	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 0;
		transition: transform var(--Transition-Base), box-shadow var(--Transition-Base);

		&:hover {
			transform: translateY(-3px);
			box-shadow: var(--Shadow-Md);
		}
	}

	.card__photo {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: var(--Color-CreamDark);
	}

	.card__img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.card__placeholder {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		font-size: 40px;
		color: var(--Color-Peach);
	}

	.card__body {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 18px 20px 22px;
		flex: 1;
	}

	.card__title {
		font-size: 18px;
		font-weight: 700;
	}

	.card__desc {
		font-size: 14px;
		color: var(--Color-TextLight);
		line-height: 1.5;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card__author {
		margin-top: auto;
		font-size: 13px;
		color: var(--Color-OrangeDark);
	}
</style>