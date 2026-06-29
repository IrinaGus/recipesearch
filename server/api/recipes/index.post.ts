import type { TParams, TResponse } from '#shared/types/api/recipes/index.post'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)

	const body = await readBody<TParams>(event)
	if (!body?.title?.trim()) throw returnError(400)

	retainAllowedUpdateKeys(body, ['lang', 'title', 'description', 'ingredients', 'steps', 'photos', 'servings', 'cook_time'])

	return await addRecipe(body, { id: user.id, name: user.name })
})
