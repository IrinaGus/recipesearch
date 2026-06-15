import type { TParams, TResponse } from '#shared/types/api/saved/index.post'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)

	const body = await readBody<TParams>(event)
	if (!body?.recipe_id) throw returnError(400)

	return await saveRecipe(user.id, body.recipe_id)
})
