import type { TRecipeSearchResult } from '#shared/types'

export const searchRecipes = async (query: string, opts: { limit: number, skip: number }): Promise<TRecipeSearchResult> => {
	const res = await recipesIndex().search(query, {
		limit: opts.limit,
		offset: opts.skip
	})

	return {
		items: res.hits,
		count: res.estimatedTotalHits
	}
}
