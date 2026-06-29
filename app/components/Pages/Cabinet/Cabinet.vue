<script setup lang="ts">
	import type { TRecipe } from '#shared/types'


	const LIMIT = 30


	// USE
	const { t } = useAnI18n()
	const route = useRoute()
	const router = useRouter()
	const saved = useSaved()


	// DATA
	const mine = ref<TRecipe[]>([])
	const mineHasMore = ref(false)
	const searchMine = ref('')
	const searchSaved = ref('')
	const loading = ref(false)
	const refSearch = ref<HTMLInputElement>()


	// METHODS
	const onDeleted = (id: string) => {
		mine.value = mine.value.filter(r => r.id !== id)
	}

	const matchesRecipe = (recipe: TRecipe | undefined, query: string) => {
		if (!recipe) return false

		// match against every available language so the filter works regardless of UI locale
		const haystack = Object.values(recipe.i18n || {})
			.flatMap(c => c ? [c.title, c.description, ...c.ingredients.map(i => i.name)] : [])
			.join(' ')
			.toLowerCase()

		return haystack.includes(query)
	}

	const loadMore = async () => {
		if (loading.value) return

		loading.value = true

		try {
			if (tab.value === 'saved') {
				await saved.loadMore()
			} else {
				const next = await api<TRecipe[]>('/api/recipes/mine', { query: { limit: LIMIT, skip: mine.value.length } })
				mine.value.push(...next)
				mineHasMore.value = next.length === LIMIT
			}
		} finally {
			loading.value = false
		}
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

	const hasItems = computed(() => tab.value === 'saved' ? saved.items.value.length > 0 : mine.value.length > 0)

	const filteredMine = computed(() => {
		const query = searchMine.value.trim().toLowerCase()
		if (!query) return mine.value

		return mine.value.filter(recipe => matchesRecipe(recipe, query))
	})

	const filteredSaved = computed(() => {
		const query = searchSaved.value.trim().toLowerCase()
		if (!query) return saved.items.value

		return saved.items.value.filter(item => matchesRecipe(item.recipe, query) || (item.notes || '').toLowerCase().includes(query))
	})

	const showLoadMore = computed(() => {
		if (search.value.trim()) return false

		return tab.value === 'saved' ? saved.hasMore.value : mineHasMore.value
	})


	// EVENTS
	onMounted(() => {
		if (!route.query.tab) router.replace({ query: { tab: 'mine' } })
		window.addEventListener('keydown', onKey)
	})

	onUnmounted(() => {
		window.removeEventListener('keydown', onKey)
	})


	// INIT
	mine.value = await api<TRecipe[]>('/api/recipes/mine', { query: { limit: LIMIT, skip: 0 } })
	mineHasMore.value = mine.value.length === LIMIT
	if (!saved.loaded.value) await saved.load()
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
						<span v-if="mine.length" class="cabinet__count">{{ mine.length }}</span>
					</button>
					<button
						class="cabinet__tab"
						:class="{ '-active': tab === 'saved' }"
						@click="tab = 'saved'"
					>
						{{ t('SavedRecipes') }}
						<span v-if="saved.items.value.length" class="cabinet__count">{{ saved.items.value.length }}</span>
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
				<p v-else-if="mine.length" class="cabinet__empty">{{ t('NoResults') }}</p>
				<p v-else class="cabinet__empty">{{ t('NoRecipesYet') }}</p>
			</div>

			<div v-else>
				<div v-if="filteredSaved.length" class="cabinet__grid">
					<PagesCabinetSavedCard v-for="item in filteredSaved" :key="item.id" :item="item" />
				</div>
				<p v-else-if="saved.items.value.length" class="cabinet__empty">{{ t('NoResults') }}</p>
				<p v-else class="cabinet__empty">{{ t('NoSavedYet') }}</p>
			</div>

			<div v-if="showLoadMore" class="cabinet__more">
				<UIButton variant="white" :loading="loading" @click="loadMore">{{ t('LoadMore') }}</UIButton>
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