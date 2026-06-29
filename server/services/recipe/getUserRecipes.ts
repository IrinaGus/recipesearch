import type { TRecipe, TListResponse } from '#shared/types'

export const getUserRecipes = async (userId: string, opts: { limit: number, skip: number }): Promise<TListResponse<TRecipe>> => {
	const [recipes, count] = await Promise.all([
		SchemaRecipe.find({ author_id: userId })
			.sort({ created_at: -1 })
			.skip(opts.skip)
			.limit(opts.limit),
		SchemaRecipe.countDocuments({ author_id: userId })
	])

	return {
		items: recipes.map(r => r.toJSON()),
		count
	}
}
