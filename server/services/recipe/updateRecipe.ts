import type { TRecipe, TRecipeInput } from '#shared/types'

export const updateRecipe = async (id: string, input: Partial<TRecipeInput>): Promise<TRecipe> => {
	const recipe = await SchemaRecipe.findByIdAndUpdate(id, input, { new: true })
	if (!recipe) throw returnError(404)

	const json = recipe.toJSON()
	await indexRecipe(json)

	return json
}
