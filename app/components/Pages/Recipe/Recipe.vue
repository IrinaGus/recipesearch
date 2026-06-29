<script setup lang="ts">
	import type { TRecipe } from '#shared/types'


	// USE
	const { t, lang } = useAnI18n()
	const route = useRoute()
	const router = useRouter()
	const { user, isLoggedIn } = useAuth()
	const saved = useSaved()
	const toast = useToast()
	const confirm = useConfirm()


	// DATA
	const recipe = useAnData<TRecipe>({
		request: '/api/recipes/:id',
		params: { id: route.params.id as string }
	})

	const loading = ref(false)
	const notes = ref('')
	const editingNotes = ref(false)
	const lightboxOpen = ref(false)
	const lightboxIndex = ref(0)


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

	const confirmNotes = async () => {
		if (saved.isSaved(id.value)) {
			await saved.updateNotes(id.value, notes.value)
			toast.success(t('NotesSaved'))
		}
		editingNotes.value = false
	}

	const remove = async () => {
		const ok = await confirm({ title: t('DeleteRecipe'), message: t('DeleteConfirm'), confirmText: t('Delete'), danger: true })
		if (!ok) return

		loading.value = true

		try {
			await api(`/api/recipes/${id.value}`, { method: 'DELETE' })
			toast.success(t('RecipeDeleted'))
			await navigateTo('/cabinet')
		} finally {
			loading.value = false
		}
	}

	const openLightbox = (index: number) => {
		lightboxIndex.value = index
		lightboxOpen.value = true
	}

	// "Back" returns to the actual previous page — search keeps its query, the cabinet
	// keeps its tab — instead of guessing a destination from the recipe's saved/author state
	const onBack = (e: MouseEvent) => {
		// let the browser handle modified clicks (open in new tab)
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

		if (import.meta.client && window.history.state?.back) {
			e.preventDefault()
			router.back()
		}
		// no in-app history (opened directly) → fall through to the link's :to
	}


	// COMPUTED
	const content = computed(() => recipe.data ? recipeContent(recipe.data, lang.value) : { title: '', description: '', ingredients: [], steps: [] })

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
			<NuxtLink to="/search" class="recipe__back" @click="onBack">
				<Icon name="heroicons:arrow-left" />
				{{ t('Back') }}
			</NuxtLink>

			<div class="recipe__layout">
				<div class="recipe__main">
					<div class="recipe__head__text">
						<h1 class="recipe__title">{{ content.title }}</h1>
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

					<p v-if="content.description" class="recipe__desc">{{ content.description }}</p>

					<div v-if="isSaved" class="recipe__notes --card">
						<div class="recipe__notes__head">
							<h3 class="recipe__notes__title">{{ t('Notes') }}</h3>

							<button
								v-if="editingNotes"
								type="button"
								class="recipe__notes__action"
								:title="t('Save')"
								@click="confirmNotes"
							>
								<Icon name="heroicons:check" />
							</button>
							<button
								v-else
								type="button"
								class="recipe__notes__action"
								:title="t('Edit')"
								@click="editingNotes = true"
							>
								<Icon name="heroicons:pencil-square" />
							</button>
						</div>

						<UITextarea
							v-if="editingNotes"
							v-model="notes"
							:placeholder="t('NotesPlaceholder')"
							:rows="3"
						/>
						<p v-else class="recipe__notes__text" :class="{ '-empty': !notes }">
							{{ notes || t('NotesPlaceholder') }}
						</p>
					</div>

					<section v-if="content.ingredients.length" class="recipe__block">
						<h2 class="recipe__block__title">{{ t('Ingredients') }}</h2>
						<ul class="recipe__ingredients">
							<li v-for="(item, index) in content.ingredients" :key="`ing${index}`" class="recipe__ingredient">
								<span class="recipe__ingredient__name">{{ item.name }}</span>
								<span v-if="item.weight" class="recipe__ingredient__weight">{{ item.weight }}</span>
							</li>
						</ul>
					</section>

					<section v-if="content.steps.length" class="recipe__block">
						<h2 class="recipe__block__title">{{ t('Process') }}</h2>
						<ol class="recipe__steps">
							<li v-for="(step, index) in content.steps" :key="`step${index}`" class="recipe__step">
								{{ step }}
							</li>
						</ol>
					</section>
				</div>

				<aside class="recipe__aside">
					<button
						v-if="recipe.data.photos.length"
						type="button"
						class="recipe__photo-btn"
						@click="openLightbox(0)"
					>
						<NuxtImg
							:src="recipe.data.photos[0]"
							:alt="content.title"
							class="recipe__photo"
						/>
					</button>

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
				</aside>
			</div>

			<UICarousel
				v-if="recipe.data.photos.length"
				:photos="recipe.data.photos"
				@open="openLightbox"
			/>

			<UILightbox
				v-model="lightboxOpen"
				v-model:index="lightboxIndex"
				:photos="recipe.data.photos"
			/>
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
		flex-direction: column;
		gap: 12px;

		& .btn {
			width: 100%;
		}
	}

	.recipe__layout {
		display: grid;
		grid-template-columns: 1fr 280px;
		gap: 40px;
		align-items: start;

		@media (width < 768px) {
			grid-template-columns: 1fr;
			gap: 24px;
		}
	}

	.recipe__main {
		display: flex;
		flex-direction: column;
		gap: 28px;
		min-width: 0;
	}

	.recipe__aside {
		display: flex;
		flex-direction: column;
		gap: 12px;

		@media (width < 768px) {
			order: -1;
		}
	}

	.recipe__photo-btn {
		display: block;
		width: 100%;
		padding: 0;
		cursor: pointer;
		transition: opacity var(--Transition-Base);

		&:hover {
			opacity: 0.9;
		}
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

	.recipe__notes__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.recipe__notes__title {
		font-size: 16px;
	}

	.recipe__notes__action {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		color: var(--Color-OrangeDark);
		font-size: 18px;
		cursor: pointer;

		&:hover {
			background: var(--Color-PeachLight);
		}
	}

	.recipe__notes__text {
		font-size: 15px;
		line-height: 1.6;
		white-space: pre-wrap;

		&.-empty {
			color: var(--Color-TextLight);
			opacity: 0.6;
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
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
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

	.recipe__ingredient__weight {
		flex-shrink: 0;
		color: var(--Color-TextLight);
		font-size: 14px;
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