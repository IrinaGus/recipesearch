import type { TParams, TResponse } from '#shared/types/api/saved/index.get'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)
	const { limit, skip } = extractLimitSkip(getQuery<TParams>(event))

	return await getSavedRecipes(user.id, { limit, skip })
})
