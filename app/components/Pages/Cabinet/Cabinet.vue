<script setup lang="ts">
	import type { TRecipe, TSavedRecipe } from '#shared/types'


	const LIMIT = 30


	// USE
	const { t } = useAnI18n()
	const route = useRoute()
	const router = useRouter()


	// DATA
	const mineList = useAnList<TRecipe, { limit: number, skip: number }>({
		request: '/api/recipes/mine',
		filter: { limit: LIMIT, skip: 0 }
	})
	const savedList = useAnList<TSavedRecipe, { limit: number, skip: number }>({
		request: '/api/saved',
		filter: { limit: LIMIT, skip: 0 }
	})
	const searchMine = ref('')
	const searchSaved = ref('')
	const refSearch = ref<HTMLInputElement>()


	// METHODS
	const onDeleted = (id: string) => {
		const index = mineList.items.findIndex(r => r.id === id)
		if (index === -1) return

		mineList.items.splice(index, 1)
		if (mineList.count) mineList.count -= 1
	}

	const onUnsaved = (recipeId: string) => {
		const index = savedList.items.findIndex(s => s.recipe_id === recipeId)
		if (index === -1) return

		savedList.items.splice(index, 1)
		if (savedList.count) savedList.count -= 1
	}

	// relevance score for the in-cabinet filter, checked across every language so it works
	// regardless of UI locale: title word-prefix (4) > title substring (3) > description/ingredient (2).
	// 0 = no match.
	const scoreRecipe = (recipe: TRecipe | undefined, query: string) => {
		if (!recipe) return 0

		let score = 0
		for (const content of Object.values(recipe.i18n || {})) {
			if (!content) continue

			const title = content.title.toLowerCase()
			if (title.split(/[\s-]+/).some(word => word.startsWith(query))) score = Math.max(score, 4)
			else if (title.includes(query)) score = Math.max(score, 3)

			if (content.description.toLowerCase().includes(query)) score = Math.max(score, 2)
			if (content.ingredients.some(i => i.name.toLowerCase().includes(query))) score = Math.max(score, 2)
		}

		return score
	}

	const scoreSaved = (item: TSavedRecipe, query: string) => {
		const notesScore = (item.notes || '').toLowerCase().includes(query) ? 1 : 0

		return Math.max(scoreRecipe(item.recipe, query), notesScore)
	}

	const loadMore = () => {
		if (loadMoreLoading.value) return

		const list = tab.value === 'saved' ? savedList : mineList
		list.filter = { ...list.filter, skip: list.items.length }
	}

	const clearSearch = () => {
		search.value = ''
		refSearch.value?.focus()
	}

	const onKey = (e: KeyboardEvent) => {
		if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return

		const el = document.activeElement
		if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement | null)?.isContentEditable) return

		e.preventDefault()
		refSearch.value?.focus()
	}


	// COMPUTED
	const tab = computed<'mine' | 'saved'>({
		get: () => route.query.tab === 'saved' ? 'saved' : 'mine',
		set: value => router.replace({ query: { tab: value } })
	})

	const search = computed<string>({
		get: () => tab.value === 'saved' ? searchSaved.value : searchMine.value,
		set: value => {
			if (tab.value === 'saved') searchSaved.value = value
			else searchMine.value = value
		}
	})

	const hasItems = computed(() => (tab.value === 'saved' ? savedList : mineList).items.length > 0)

	const filteredMine = computed(() => {
		const query = searchMine.value.trim().toLowerCase()
		if (!query) return mineList.items

		return mineList.items
			.map(recipe => ({ recipe, score: scoreRecipe(recipe, query) }))
			.filter(entry => entry.score > 0)
			.sort((a, b) => b.score - a.score)
			.map(entry => entry.recipe)
	})

	const filteredSaved = computed(() => {
		const query = searchSaved.value.trim().toLowerCase()
		if (!query) return savedList.items

		return savedList.items
			.map(item => ({ item, score: scoreSaved(item, query) }))
			.filter(entry => entry.score > 0)
			.sort((a, b) => b.score - a.score)
			.map(entry => entry.item)
	})

	const showLoadMore = computed(() => {
		if (search.value.trim()) return false

		const list = tab.value === 'saved' ? savedList : mineList
		return list.items.length < (list.count || 0)
	})

	const loadMoreLoading = computed(() => (tab.value === 'saved' ? savedList : mineList).loading)


	// EVENTS
	onMounted(() => {
		if (!route.query.tab) router.replace({ query: { tab: 'mine' } })
		window.addEventListener('keydown', onKey)
	})

	onUnmounted(() => {
		window.removeEventListener('keydown', onKey)
	})


	// INIT
	await asyncInit(mineList.init)
	await asyncInit(savedList.init)
</script>

<template>
	<section class="cabinet -section">
		<div class="cabinet__inner -container">
			<header class="cabinet__head">
				<h1 class="cabinet__title">{{ t('MyCabinet') }}</h1>
				<UIButton v-if="tab === 'mine'" to="/recipe/new" variant="orange">
					<Icon name="heroicons:plus" />
					{{ t('AddRecipe') }}
				</UIButton>
			</header>

			<div class="cabinet__bar">
				<div class="cabinet__tabs">
					<button
						class="cabinet__tab"
						:class="{ '-active': tab === 'mine' }"
						@click="tab = 'mine'"
					>
						{{ t('MyRecipes') }}
						<span v-if="mineList.count" class="cabinet__count">{{ mineList.count }}</span>
					</button>
					<button
						class="cabinet__tab"
						:class="{ '-active': tab === 'saved' }"
						@click="tab = 'saved'"
					>
						{{ t('SavedRecipes') }}
						<span v-if="savedList.count" class="cabinet__count">{{ savedList.count }}</span>
					</button>
				</div>

				<div v-if="hasItems" class="cabinet__search">
					<Icon name="heroicons:magnifying-glass" class="cabinet__search__icon" />
					<input
						ref="refSearch"
						v-model="search"
						class="cabinet__search__field"
						type="search"
						:placeholder="t('SearchPlaceholder')"
						autocomplete="off"
					/>
					<button
						v-if="search"
						type="button"
						class="cabinet__search__clear"
						:aria-label="t('Cancel')"
						@click="clearSearch"
					>
						<Icon name="heroicons:x-mark" />
					</button>
				</div>
			</div>

			<div v-if="tab === 'mine'">
				<div v-if="filteredMine.length" class="cabinet__grid">
					<PagesCabinetRecipeCard v-for="recipe in filteredMine" :key="recipe.id" :recipe="recipe" @deleted="onDeleted" />
				</div>
				<p v-else-if="mineList.items.length" class="cabinet__empty">{{ t('NoResults') }}</p>
				<p v-else class="cabinet__empty">{{ t('NoRecipesYet') }}</p>
			</div>

			<div v-else>
				<div v-if="filteredSaved.length" class="cabinet__grid">
					<PagesCabinetSavedCard v-for="item in filteredSaved" :key="item.id" :item="item" @unsaved="onUnsaved" />
				</div>
				<p v-else-if="savedList.items.length" class="cabinet__empty">{{ t('NoResults') }}</p>
				<p v-else class="cabinet__empty">{{ t('NoSavedYet') }}</p>
			</div>

			<div v-if="showLoadMore" class="cabinet__more">
				<UIButton variant="white" :loading="loadMoreLoading" @click="loadMore">{{ t('LoadMore') }}</UIButton>
			</div>
		</div>
	</section>
</template>

<style scoped>
	.cabinet__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
		margin-bottom: 28px;
	}

	.cabinet__bar {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px 24px;
		flex-wrap: wrap;
		margin-bottom: 28px;
		border-bottom: 1px solid var(--Color-Border);
	}

	.cabinet__tabs {
		display: flex;
		gap: 8px;
	}

	.cabinet__tab {
		padding: 12px 20px;
		font-size: 15px;
		font-weight: 600;
		color: var(--Color-TextLight);
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		cursor: pointer;
		transition: color var(--Transition-Base), border-color var(--Transition-Base);

		&:hover {
			color: var(--Color-OrangeDark);
		}

		&.-active {
			color: var(--Color-OrangeDark);
			border-bottom-color: var(--Color-Orange);
		}
	}

	.cabinet__count {
		margin-left: 6px;
		font-size: 12px;
		font-weight: 700;
		color: var(--Color-TextLight);
	}

	.cabinet__tab.-active .cabinet__count {
		color: var(--Color-OrangeDark);
	}

	.cabinet__search {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 280px;
		max-width: 100%;
		margin-bottom: 10px;
		padding: 8px 14px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Pill);
		box-shadow: var(--Shadow-Sm);
		transition: border-color var(--Transition-Base), box-shadow var(--Transition-Base);

		&:focus-within {
			border-color: var(--Color-Orange);
			box-shadow: 0 0 0 3px var(--Color-PeachLight);
		}
	}

	.cabinet__search__icon {
		font-size: 18px;
		color: var(--Color-TextLight);
		flex-shrink: 0;
	}

	.cabinet__search__field {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		font-size: 14px;
		color: var(--Color-Text);
		outline: 0;

		&::placeholder {
			color: var(--Color-TextLight);
			opacity: 0.7;
		}

		&::-webkit-search-cancel-button {
			display: none;
		}
	}

	.cabinet__search__clear {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		font-size: 16px;
		color: var(--Color-TextLight);
		cursor: pointer;
		transition: color var(--Transition-Base);

		&:hover {
			color: var(--Color-OrangeDark);
		}
	}

	@media (width < 768px) {
		.cabinet__bar {
			flex-direction: column-reverse;
			align-items: stretch;
		}

		.cabinet__search {
			width: 100%;
		}
	}

	.cabinet__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 20px;
	}

	.cabinet__more {
		display: flex;
		justify-content: center;
		margin-top: 28px;
	}

	.cabinet__empty {
		text-align: center;
		font-size: 16px;
		color: var(--Color-TextLight);
		padding: 60px 0;
	}
</style>