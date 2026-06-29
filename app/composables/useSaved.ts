import type { TSavedRecipe } from '#shared/types'
import type { TResponse as TSavedResponse } from '#shared/types/api/saved/index.get'

const LIMIT = 30

export const useSaved = () => {
	const { isLoggedIn } = useAuth()
	const { t } = useAnI18n()
	const toast = useToast()

	const items = useState<TSavedRecipe[]>('saved-items', () => [])
	const loaded = useState<boolean>('saved-loaded', () => false)
	const hasMore = useState<boolean>('saved-has-more', () => false)


	const savedIds = computed(() => new Set(items.value.map(s => s.recipe_id)))


	const load = async () => {
		if (!isLoggedIn.value) return
		const res = await api<TSavedResponse>('/api/saved', { query: { limit: LIMIT, skip: 0 } })
		items.value = res.items
		hasMore.value = items.value.length < res.count
		loaded.value = true
	}

	const loadMore = async () => {
		const res = await api<TSavedResponse>('/api/saved', { query: { limit: LIMIT, skip: items.value.length } })
		items.value.push(...res.items)
		hasMore.value = items.value.length < res.count
	}

	const isSaved = (recipeId: string) => savedIds.value.has(recipeId)

	const save = async (recipeId: string) => {
		const saved = await api<TSavedRecipe>('/api/saved', { method: 'POST', body: { recipe_id: recipeId } })
		if (!items.value.some(s => s.recipe_id === recipeId)) items.value.unshift(saved)
		toast.success(t('RecipeSaved'))
		return saved
	}

	const unsave = async (recipeId: string) => {
		await api(`/api/saved/${recipeId}`, { method: 'DELETE' })
		items.value = items.value.filter(s => s.recipe_id !== recipeId)
		toast.success(t('RecipeRemoved'))
	}

	const updateNotes = async (recipeId: string, notes: string) => {
		const saved = await api<TSavedRecipe>(`/api/saved/${recipeId}`, { method: 'PUT', body: { notes } })
		const current = items.value.find(s => s.recipe_id === recipeId)
		if (current) current.notes = saved.notes
		return saved
	}


	return { items, loaded, hasMore, savedIds, load, loadMore, isSaved, save, unsave, updateNotes }
}