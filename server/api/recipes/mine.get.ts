import type { TRecipe } from '#shared/types'

export default defineEventHandler(async (event): Promise<TRecipe[]> => {
	const user = await isAuthGetUser(event)
	const { limit, skip } = extractLimitSkip(getQuery(event))

	return await getUserRecipes(user.id, { limit, skip })
})
