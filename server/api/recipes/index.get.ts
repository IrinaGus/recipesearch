import type { TParams, TResponse } from '#shared/types/api/recipes/index.get'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const query = getQuery<TParams>(event)
	const { limit, skip } = extractLimitSkip(query)

	return await searchRecipes((query.q || '').toString(), { limit, skip })
})
