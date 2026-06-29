<script setup lang="ts">
	import { useDebounceFn } from '@vueuse/core'
	import logo from '~/assets/images/logo.webp'
	import type { TRecipeSearchHit } from '#shared/types'
	import type { TResponse as TSearchResponse } from '#shared/types/api/recipes/index.get'


	const LIMIT = 20


	// USE
	const { t } = useAnI18n()


	// DATA
	// App-level state so the search survives a language switch (layout remounts on :key="lang")
	const query = useState('search:query', () => '')
	const hits = useState<TRecipeSearchHit[]>('search:hits', () => [])
	const count = useState('search:count', () => 0)
	const hasMore = useState('search:hasMore', () => false)
	const searched = useState('search:searched', () => false)
	const loading = ref(false)
	const refSearch = ref<HTMLInputElement>()


	// METHODS
	const run = async () => {
		const q = query.value.trim()

		if (!q) {
			hits.value = []
			count.value = 0
			hasMore.value = false
			searched.value = false
			return
		}

		loading.value = true

		try {
			const res = await api<TSearchResponse>('/api/recipes', { query: { q, limit: LIMIT, skip: 0 } })
			hits.value = res.hits
			count.value = res.count
			hasMore.value = res.hits.length === LIMIT
			searched.value = true
		} finally {
			loading.value = false
		}
	}

	const loadMore = async () => {
		if (loading.value) return

		loading.value = true

		try {
			const res = await api<TSearchResponse>('/api/recipes', { query: { q: query.value.trim(), limit: LIMIT, skip: hits.value.length } })
			hits.value.push(...res.hits)
			count.value = res.count
			hasMore.value = res.hits.length === LIMIT
		} finally {
			loading.value = false
		}
	}

	const clear = () => {
		query.value = ''
		refSearch.value?.focus()
	}

	const onKey = (e: KeyboardEvent) => {
		if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return

		const el = document.activeElement
		if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement | null)?.isContentEditable) return

		e.preventDefault()
		refSearch.value?.focus()
	}

	const debouncedRun = useDebounceFn(run, 250)


	// EVENTS
	onMounted(() => window.addEventListener('keydown', onKey))

	onUnmounted(() => window.removeEventListener('keydown', onKey))


	// WATCHES
	watch(query, debouncedRun)
</script>

<template>
	<section class="search">
		<div class="search__inner -container">
			<div class="search__top">
				<div class="search__brand">
					<img :src="logo" :alt="t('AppName')" class="search__logo">

					<h1 class="search__title">Menu<span class="search__title__accent">Finder</span></h1>

					<UISparkles />
				</div>
			</div>

			<form class="search__bar" @submit.prevent="run">
				<Icon name="heroicons:magnifying-glass" class="search__icon" />

				<input
					ref="refSearch"
					v-model="query"
					class="search__field"
					type="search"
					:placeholder="t('SearchPlaceholder')"
					autocomplete="off"
				/>

				<button
					v-if="query && !loading"
					type="button"
					class="search__clear"
					:aria-label="t('Cancel')"
					@click="clear"
				>
					<Icon name="heroicons:x-mark" />
				</button>

				<span v-if="loading" class="search__spinner" />
			</form>

			<div class="search__bottom">
				<div v-if="searched" class="search__results">
					<p v-if="count" class="search__meta">{{ t('ResultsFor') }} “{{ query.trim() }}”</p>

					<div v-if="hits.length" class="search__grid">
						<PagesSearchResultCard
							v-for="hit in hits"
							:key="hit.id"
							:hit="hit"
						/>
					</div>

					<p v-else class="search__empty">{{ t('NoResults') }}</p>

					<div v-if="hasMore" class="search__more">
						<UIButton variant="white" :loading="loading" @click="loadMore">{{ t('LoadMore') }}</UIButton>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
	.search__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 28px;
		min-height: calc(100vh - var(--Header-Space));
		padding: 16px 0;
	}

	.search__top {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		width: 100%;
	}

	.search__bottom {
		flex: 1 1 0;
		width: 100%;
	}

	.search__brand {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		padding: 24px 40px;
		text-align: center;
	}

	.search__logo {
		height: 104px;
		width: auto;
		object-fit: contain;
		filter: drop-shadow(0 6px 16px rgba(31, 52, 71, 0.16));
	}

	.search__title {
		color: var(--Color-Navy);
	}

	.search__title__accent {
		margin-left: 0.22em;
		color: var(--Color-OrangeDark);
	}

	@media (width < 768px) {
		.search__logo {
			height: 22vw;
		}

		.search__brand {
			padding: 18px 24px;
		}
	}

	.search__bar {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		max-width: 640px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Pill);
		padding: 4px 20px;
		box-shadow: var(--Shadow-Sm);
		transition: border-color var(--Transition-Base), box-shadow var(--Transition-Base);

		&:focus-within {
			border-color: var(--Color-Orange);
			box-shadow: 0 0 0 3px var(--Color-PeachLight);
		}
	}

	.search__icon {
		font-size: 22px;
		color: var(--Color-TextLight);
		flex-shrink: 0;
	}

	.search__field {
		flex: 1;
		padding: 16px 12px;
		border: 0;
		background: transparent;
		font-size: 17px;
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

	.search__clear {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		font-size: 20px;
		color: var(--Color-TextLight);
		cursor: pointer;
		transition: color var(--Transition-Base);

		&:hover {
			color: var(--Color-OrangeDark);
		}
	}

	.search__spinner {
		width: 16px;
		height: 16px;
		border: 2px solid var(--Color-Orange);
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
		flex-shrink: 0;
	}

	.search__results {
		width: 100%;
	}

	.search__meta {
		font-size: 14px;
		color: var(--Color-TextLight);
		margin-bottom: 18px;
	}

	.search__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 20px;
	}

	.search__more {
		display: flex;
		justify-content: center;
		margin-top: 28px;
	}

	.search__empty {
		text-align: center;
		font-size: 16px;
		color: var(--Color-TextLight);
		padding: 40px 0;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}
</style>