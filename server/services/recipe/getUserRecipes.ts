import type { TRecipe } from '#shared/types'

export const getUserRecipes = async (userId: string, opts: { limit: number, skip: number }): Promise<TRecipe[]> => {
	const recipes = await SchemaRecipe.find({ author_id: userId })
		.sort({ created_at: -1 })
		.skip(opts.skip)
		.limit(opts.limit)

	return recipes.map(r => r.toJSON())
}
