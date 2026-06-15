import type { TSavedRecipe } from '#shared/types'

export const getSavedRecipes = async (userId: string, opts: { limit: number, skip: number }): Promise<TSavedRecipe[]> => {
	const saved = await SchemaSavedRecipe.find({ user_id: userId })
		.populate('recipe')
		.sort({ created_at: -1 })
		.skip(opts.skip)
		.limit(opts.limit)

	return saved.map(s => s.toJSON())
}
