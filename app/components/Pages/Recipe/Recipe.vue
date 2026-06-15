<script setup lang="ts">
	import { useDebounceFn } from '@vueuse/core'
	import type { TRecipe } from '#shared/types'


	// USE
	const { t } = useAnI18n()
	const route = useRoute()
	const { user, isLoggedIn } = useAuth()
	const saved = useSaved()


	// DATA
	const recipe = useAnData<TRecipe>({
		request: '/api/recipes/:id',
		params: { id: route.params.id as string }
	})

	const loading = ref(false)
	const notes = ref('')


	// METHODS
	const toggleSave = async () => {
		if (!isLoggedIn.value) return navigateTo('/auth/login')

		loading.value = true

		try {
			if (saved.isSaved(id.value)) {
				await saved.unsave(id.value)
			} else {
				await saved.save(id.value)
			}
		} finally {
			loading.value = false
		}
	}

	const saveNotes = useDebounceFn(async () => {
		if (!saved.isSaved(id.value)) return
		await saved.updateNotes(id.value, notes.value)
	}, 600)

	const remove = async () => {
		loading.value = true

		try {
			await api(`/api/recipes/${id.value}`, { method: 'DELETE' })
			await navigateTo('/cabinet')
		} finally {
			loading.value = false
		}
	}


	// COMPUTED
	const id = computed(() => route.params.id as string)

	const isAuthor = computed(() => !!user.value && recipe.data?.author_id === user.value.id)

	const isSaved = computed(() => saved.isSaved(id.value))

	const currentSaved = computed(() => saved.items.value.find(s => s.recipe_id === id.value))


	// INIT
	await asyncInit(recipe.init)

	if (isLoggedIn.value && !saved.loaded.value) await saved.load()
	notes.value = currentSaved.value?.notes || ''


	// WATCHES
	watch(currentSaved, value => { notes.value = value?.notes || '' })
</script>

<template>
	<article v-if="recipe.data" class="recipe -section">
		<div class="recipe__inner -container">
			<NuxtLink to="/search" class="recipe__back">
				<Icon name="heroicons:arrow-left" />
				{{ t('Back') }}
			</NuxtLink>

			<header class="recipe__head">
				<div class="recipe__head__text">
					<h1 class="recipe__title">{{ recipe.data.title }}</h1>
					<p class="recipe__author">{{ t('By') }} {{ recipe.data.author_name }}</p>

					<div class="recipe__meta">
						<span v-if="recipe.data.servings" class="recipe__meta__item">
							<Icon name="heroicons:user-group" />
							{{ recipe.data.servings }}
						</span>
						<span v-if="recipe.data.cook_time" class="recipe__meta__item">
							<Icon name="heroicons:clock" />
							{{ recipe.data.cook_time }} {{ t('Minutes') }}
						</span>
					</div>
				</div>

				<div class="recipe__actions">
					<template v-if="isAuthor">
						<UIButton :to="`/recipe/${id}/edit`" variant="white">{{ t('Edit') }}</UIButton>
						<UIButton variant="outline" :loading="loading" @click="remove">{{ t('Delete') }}</UIButton>
					</template>

					<UIButton
						v-else
						:variant="isSaved ? 'peach' : 'orange'"
						:loading="loading"
						@click="toggleSave"
					>
						<Icon :name="isSaved ? 'heroicons:bookmark-solid' : 'heroicons:bookmark'" />
						{{ isSaved ? t('Saved') : t('SaveRecipe') }}
					</UIButton>
				</div>
			</header>

			<div v-if="recipe.data.photos.length" class="recipe__photos">
				<NuxtImg
					v-for="(photo, index) in recipe.data.photos"
					:key="`photo${index}`"
					:src="photo"
					:alt="recipe.data.title"
					class="recipe__photo"
				/>
			</div>

			<p v-if="recipe.data.description" class="recipe__desc">{{ recipe.data.description }}</p>

			<div v-if="isSaved" class="recipe__notes --card">
				<h3 class="recipe__notes__title">{{ t('Notes') }}</h3>
				<UITextarea
					v-model="notes"
					:placeholder="t('NotesPlaceholder')"
					:rows="3"
					@update:modelValue="saveNotes"
				/>
			</div>

			<div class="recipe__columns">
				<section v-if="recipe.data.ingredients.length" class="recipe__block">
					<h2 class="recipe__block__title">{{ t('Ingredients') }}</h2>
					<ul class="recipe__ingredients">
						<li v-for="(item, index) in recipe.data.ingredients" :key="`ing${index}`" class="recipe__ingredient">
							{{ item }}
						</li>
					</ul>
				</section>

				<section v-if="recipe.data.steps.length" class="recipe__block">
					<h2 class="recipe__block__title">{{ t('Process') }}</h2>
					<ol class="recipe__steps">
						<li v-for="(step, index) in recipe.data.steps" :key="`step${index}`" class="recipe__step">
							{{ step }}
						</li>
					</ol>
				</section>
			</div>
		</div>
	</article>
</template>

<style scoped>
	.recipe__inner {
		display: flex;
		flex-direction: column;
		gap: 28px;
		max-width: 900px;
	}

	.recipe__back {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		font-weight: 500;
		color: var(--Color-TextLight);

		&:hover {
			color: var(--Color-OrangeDark);
		}
	}

	.recipe__head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 24px;
		flex-wrap: wrap;
	}

	.recipe__head__text {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.recipe__author {
		font-size: 15px;
		color: var(--Color-OrangeDark);
	}

	.recipe__meta {
		display: flex;
		gap: 20px;
		margin-top: 4px;
	}

	.recipe__meta__item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		color: var(--Color-TextLight);
	}

	.recipe__actions {
		display: flex;
		gap: 12px;
	}

	.recipe__photos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 16px;
	}

	.recipe__photo {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--Radius-Lg);
	}

	.recipe__desc {
		font-size: 18px;
		line-height: 1.7;
		color: var(--Color-Text);
	}

	.recipe__notes {
		padding: 24px;
	}

	.recipe__notes__title {
		font-size: 16px;
		margin-bottom: 12px;
	}

	.recipe__columns {
		display: grid;
		grid-template-columns: 1fr 1.6fr;
		gap: 40px;

		@media (width < 768px) {
			grid-template-columns: 1fr;
			gap: 28px;
		}
	}

	.recipe__block__title {
		font-size: 20px;
		margin-bottom: 16px;
		padding-bottom: 10px;
		border-bottom: 1px solid var(--Color-Border);
	}

	.recipe__ingredients {
		display: flex;
		flex-direction: column;
		gap: 10px;
		list-style: none;
	}

	.recipe__ingredient {
		position: relative;
		padding-left: 20px;
		font-size: 15px;
		line-height: 1.5;

		&::before {
			content: '';
			position: absolute;
			left: 0;
			top: 9px;
			width: 7px;
			height: 7px;
			border-radius: 50%;
			background: var(--Color-Orange);
		}
	}

	.recipe__steps {
		display: flex;
		flex-direction: column;
		gap: 18px;
		counter-reset: step;
		list-style: none;
	}

	.recipe__step {
		position: relative;
		padding-left: 44px;
		font-size: 16px;
		line-height: 1.6;
		counter-increment: step;
		min-height: 32px;

		&::before {
			content: counter(step);
			position: absolute;
			left: 0;
			top: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			width: 30px;
			height: 30px;
			border-radius: 50%;
			background: var(--Color-PeachLight);
			color: var(--Color-OrangeDark);
			font-weight: 700;
			font-size: 14px;
		}
	}
</style>