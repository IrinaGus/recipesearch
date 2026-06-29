import type { TRecipe, TRecipeInput } from '#shared/types'

export const updateRecipe = async (id: string, input: Partial<TRecipeInput>): Promise<TRecipe> => {
	const lang = inputLang(input)

	// only the edited language bundle is replaced — a recipe's other language stays intact
	const update: Record<string, unknown> = {
		lang,
		[`i18n.${lang}`]: contentFromInput(input)
	}
	if (input.photos !== undefined) update.photos = input.photos
	if (input.servings !== undefined) update.servings = input.servings
	if (input.cook_time !== undefined) update.cook_time = input.cook_time

	const recipe = await SchemaRecipe.findByIdAndUpdate(id, update, { returnDocument: 'after' })
	if (!recipe) throw returnError(404)

	const json = recipe.toJSON()
	await indexRecipe(json)

	return json
}