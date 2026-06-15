import type { TRecipe } from '#shared/types'

export default defineEventHandler(async (event): Promise<TRecipe> => {
	const id = getRouterParam(event, 'id')
	if (!id) throw returnError(400)

	const recipe = await SchemaRecipe.findById(id)
	if (!recipe) throw returnError(404)

	return recipe.toJSON()
})
