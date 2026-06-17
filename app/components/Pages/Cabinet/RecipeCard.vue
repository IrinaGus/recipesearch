<script setup lang="ts">
	import type { TRecipe } from '#shared/types'


	// TYPES
	interface TProps {
		recipe: TRecipe
	}


	const props = defineProps<TProps>()


	// USE
	const { t } = useAnI18n()
</script>

<template>
	<div class="card --card">
		<NuxtLink :to="`/recipe/${props.recipe.id}?from=mine`" class="card__photo">
			<NuxtImg
				v-if="props.recipe.photos.length"
				:src="props.recipe.photos[0]"
				:alt="props.recipe.title"
				class="card__img"
				loading="lazy"
			/>
			<div v-else class="card__placeholder">
				<Icon name="heroicons:photo" />
			</div>
		</NuxtLink>

		<div class="card__body">
			<NuxtLink :to="`/recipe/${props.recipe.id}?from=mine`" class="card__title">{{ props.recipe.title }}</NuxtLink>
			<p v-if="props.recipe.description" class="card__desc">{{ props.recipe.description }}</p>

			<NuxtLink :to="`/recipe/${props.recipe.id}/edit`" class="card__edit">
				<Icon name="heroicons:pencil-square" />
				{{ t('Edit') }}
			</NuxtLink>
		</div>
	</div>
</template>

<style scoped>
	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 0;
	}

	.card__photo {
		display: block;
		aspect-ratio: 4 / 3;
		background: var(--Color-CreamDark);
	}

	.card__img {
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
		gap: 8px;
		padding: 18px 20px 20px;
	}

	.card__title {
		font-size: 18px;
		font-weight: 700;
		color: var(--Color-Text);

		&:hover {
			color: var(--Color-OrangeDark);
		}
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

	.card__edit {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 4px;
		font-size: 13px;
		font-weight: 600;
		color: var(--Color-OrangeDark);

		&:hover {
			text-decoration: underline;
		}
	}
</style>