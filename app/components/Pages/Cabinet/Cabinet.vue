<script setup lang="ts">
	import type { TRecipe } from '#shared/types'


	// USE
	const { t } = useAnI18n()
	const route = useRoute()
	const router = useRouter()
	const saved = useSaved()


	// DATA
	const mine = ref<TRecipe[]>([])


	// METHODS
	const onDeleted = (id: string) => {
		mine.value = mine.value.filter(r => r.id !== id)
	}


	// COMPUTED
	const tab = computed<'mine' | 'saved'>({
		get: () => route.query.tab === 'saved' ? 'saved' : 'mine',
		set: value => router.replace({ query: { tab: value } })
	})


	// EVENTS
	onMounted(() => {
		if (!route.query.tab) router.replace({ query: { tab: 'mine' } })
	})


	// INIT
	mine.value = await api<TRecipe[]>('/api/recipes/mine')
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

			<div class="cabinet__tabs">
				<button
					class="cabinet__tab"
					:class="{ '-active': tab === 'mine' }"
					@click="tab = 'mine'"
				>
					{{ t('MyRecipes') }}
				</button>
				<button
					class="cabinet__tab"
					:class="{ '-active': tab === 'saved' }"
					@click="tab = 'saved'"
				>
					{{ t('SavedRecipes') }}
				</button>
			</div>

			<div v-if="tab === 'mine'">
				<div v-if="mine.length" class="cabinet__grid">
					<PagesCabinetRecipeCard v-for="recipe in mine" :key="recipe.id" :recipe="recipe" @deleted="onDeleted" />
				</div>
				<p v-else class="cabinet__empty">{{ t('NoRecipesYet') }}</p>
			</div>

			<div v-else>
				<div v-if="saved.items.value.length" class="cabinet__grid">
					<PagesCabinetSavedCard v-for="item in saved.items.value" :key="item.id" :item="item" />
				</div>
				<p v-else class="cabinet__empty">{{ t('NoSavedYet') }}</p>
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

	.cabinet__tabs {
		display: flex;
		gap: 8px;
		margin-bottom: 28px;
		border-bottom: 1px solid var(--Color-Border);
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

	.cabinet__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 20px;
	}

	.cabinet__empty {
		text-align: center;
		font-size: 16px;
		color: var(--Color-TextLight);
		padding: 60px 0;
	}
</style>