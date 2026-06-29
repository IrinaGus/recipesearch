<script setup lang="ts">
	import { useDebounceFn } from '@vueuse/core'
	import type { TSavedRecipe } from '#shared/types'


	// TYPES
	interface TProps {
		item: TSavedRecipe
	}


	const emit = defineEmits(['unsaved'])


	const props = defineProps<TProps>()


	// USE
	const { t, lang } = useAnI18n()
	const saved = useSaved()


	// DATA
	const notes = ref(props.item.notes || '')


	// METHODS
	const saveNotes = useDebounceFn(async () => {
		await saved.updateNotes(props.item.recipe_id, notes.value)
	}, 600)

	const remove = async () => {
		await saved.unsave(props.item.recipe_id)
		emit('unsaved', props.item.recipe_id)
	}


	// COMPUTED
	const content = computed(() => props.item.recipe ? recipeContent(props.item.recipe, lang.value) : null)
</script>

<template>
	<div class="card --card">
		<NuxtLink :to="`/recipe/${props.item.recipe_id}`" class="card__photo">
			<NuxtImg
				v-if="props.item.recipe?.photos?.length"
				:src="props.item.recipe.photos[0]"
				:alt="content?.title"
				class="card__img"
				loading="lazy"
			/>
			<div v-else class="card__placeholder">
				<Icon name="heroicons:photo" />
			</div>
		</NuxtLink>

		<div class="card__body">
			<div class="card__head">
				<NuxtLink :to="`/recipe/${props.item.recipe_id}`" class="card__title">
					{{ content?.title }}
				</NuxtLink>
				<button type="button" class="card__remove" :title="t('Unsave')" @click="remove">
					<Icon name="heroicons:bookmark-slash" />
				</button>
			</div>

			<UITextarea
				v-model="notes"
				:label="t('Notes')"
				:placeholder="t('NotesPlaceholder')"
				:rows="2"
				@update:modelValue="saveNotes"
			/>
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
		gap: 12px;
		padding: 16px 20px 20px;
	}

	.card__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 10px;
	}

	.card__title {
		font-size: 17px;
		font-weight: 700;
		color: var(--Color-Text);

		&:hover {
			color: var(--Color-OrangeDark);
		}
	}

	.card__remove {
		flex-shrink: 0;
		font-size: 20px;
		color: var(--Color-TextLight);
		cursor: pointer;

		&:hover {
			color: var(--Color-Error);
		}
	}
</style>