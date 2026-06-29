<script setup lang="ts">
	import type { TRecipe } from '#shared/types'


	// TYPES
	interface TProps {
		recipe: TRecipe
	}


	const emit = defineEmits(['deleted'])


	const props = defineProps<TProps>()


	// USE
	const { t, lang } = useAnI18n()
	const toast = useToast()
	const confirm = useConfirm()


	// DATA
	const loading = ref(false)


	// METHODS
	const onDelete = async () => {
		if (loading.value) return

		const ok = await confirm({ title: t('DeleteRecipe'), message: t('DeleteConfirm'), confirmText: t('Delete'), danger: true })
		if (!ok) return

		loading.value = true

		try {
			await api(`/api/recipes/${props.recipe.id}`, { method: 'DELETE' })
			toast.success(t('RecipeDeleted'))
			emit('deleted', props.recipe.id)
		} catch {
			loading.value = false
		}
	}


	// COMPUTED
	const content = computed(() => recipeContent(props.recipe, lang.value))
</script>

<template>
	<div class="card --card">
		<NuxtLink :to="`/recipe/${props.recipe.id}`" class="card__photo">
			<NuxtImg
				v-if="props.recipe.photos.length"
				:src="props.recipe.photos[0]"
				:alt="content.title"
				class="card__img"
				loading="lazy"
			/>
			<div v-else class="card__placeholder">
				<Icon name="heroicons:photo" />
			</div>
		</NuxtLink>

		<div class="card__body">
			<NuxtLink :to="`/recipe/${props.recipe.id}`" class="card__title">{{ content.title }}</NuxtLink>
			<p v-if="content.description" class="card__desc">{{ content.description }}</p>

			<div class="card__actions">
				<NuxtLink :to="`/recipe/${props.recipe.id}/edit`" class="card__action">
					<Icon name="heroicons:pencil-square" />
					{{ t('Edit') }}
				</NuxtLink>

				<button type="button" class="card__action -delete" :disabled="loading" @click="onDelete">
					<Icon name="heroicons:trash" />
					{{ t('Delete') }}
				</button>
			</div>
		</div>
	</div>
</template>

<style scoped>
	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 0;

		&:hover {
			transform: translateY(-3px);
		}

		&:hover .card__img {
			transform: scale(1.04);
		}
	}

	.card__photo {
		display: block;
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
		transition: transform var(--Transition-Base);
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
		flex: 1;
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

	.card__actions {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: auto;
		padding-top: 12px;
	}

	.card__action {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 600;
		color: var(--Color-OrangeDark);
		cursor: pointer;

		&:hover {
			text-decoration: underline;
		}

		&.-delete {
			color: var(--Color-TextLight);

			&:hover {
				color: var(--Color-Error);
			}
		}

		&.-delete:disabled {
			opacity: 0.6;
			pointer-events: none;
		}
	}
</style>