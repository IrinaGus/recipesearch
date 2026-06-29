import type { TRecipe, TRecipeInput } from '#shared/types'

export const addRecipe = async (input: Partial<TRecipeInput>, author: { id: string, name: string }): Promise<TRecipe> => {
	const lang = inputLang(input)

	const recipe = await SchemaRecipe.create({
		lang,
		i18n: { [lang]: contentFromInput(input) },
		photos: input.photos || [],
		servings: input.servings || 0,
		cook_time: input.cook_time || 0,
		author_id: author.id,
		author_name: author.name
	})

	const json = recipe.toJSON()
	await indexRecipe(json)

	return json
}