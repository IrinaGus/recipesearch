import type { TRecipe, TRecipeInput } from '#shared/types'

export const addRecipe = async (input: Partial<TRecipeInput>, author: { id: string, name: string }): Promise<TRecipe> => {
	const recipe = await SchemaRecipe.create({
		...input,
		author_id: author.id,
		author_name: author.name
	})

	const json = recipe.toJSON()
	await indexRecipe(json)

	return json
}
