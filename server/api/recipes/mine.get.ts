import type { TParams, TResponse } from '#shared/types/api/recipes/mine.get'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)
	const { limit, skip } = extractLimitSkip(getQuery<TParams>(event))

	return await getUserRecipes(user.id, { limit, skip })
})
