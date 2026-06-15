import type { TSavedRecipe } from '#shared/types'

export default defineEventHandler(async (event): Promise<TSavedRecipe[]> => {
	const user = await isAuthGetUser(event)
	const { limit, skip } = extractLimitSkip(getQuery(event))

	return await getSavedRecipes(user.id, { limit, skip })
})
