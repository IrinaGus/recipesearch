import type { TParams, TResponse } from '#shared/types/api/recipes/id.put'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)

	const id = getRouterParam(event, 'id')
	if (!id) throw returnError(400)

	const recipe = await SchemaRecipe.findById(id)
	if (!recipe) throw returnError(404)
	if (recipe.author_id.toString() !== user.id) throw returnError(403)

	const body = await readBody<TParams>(event)
	retainAllowedUpdateKeys(body, ['lang', 'title', 'description', 'ingredients', 'steps', 'photos', 'servings', 'cook_time'])

	return await updateRecipe(id, body)
})
