import type { TSavedRecipe } from '#shared/types'

export const useSaved = () => {
	const { isLoggedIn } = useAuth()

	const items = useState<TSavedRecipe[]>('saved-items', () => [])
	const loaded = useState<boolean>('saved-loaded', () => false)


	const savedIds = computed(() => new Set(items.value.map(s => s.recipe_id)))


	const load = async () => {
		if (!isLoggedIn.value) return
		items.value = await api<TSavedRecipe[]>('/api/saved')
		loaded.value = true
	}

	const isSaved = (recipeId: string) => savedIds.value.has(recipeId)

	const save = async (recipeId: string) => {
		const saved = await api<TSavedRecipe>('/api/saved', { method: 'POST', body: { recipe_id: recipeId } })
		if (!items.value.some(s => s.recipe_id === recipeId)) items.value.push(saved)
		return saved
	}

	const unsave = async (recipeId: string) => {
		await api(`/api/saved/${recipeId}`, { method: 'DELETE' })
		items.value = items.value.filter(s => s.recipe_id !== recipeId)
	}

	const updateNotes = async (recipeId: string, notes: string) => {
		const saved = await api<TSavedRecipe>(`/api/saved/${recipeId}`, { method: 'PUT', body: { notes } })
		const current = items.value.find(s => s.recipe_id === recipeId)
		if (current) current.notes = saved.notes
		return saved
	}


	return { items, loaded, savedIds, load, isSaved, save, unsave, updateNotes }
}
