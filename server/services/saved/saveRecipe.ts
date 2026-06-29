import type { TSavedRecipe } from '#shared/types'

export const saveRecipe = async (userId: string, recipeId: string): Promise<TSavedRecipe> => {
	const recipe = await SchemaRecipe.findById(recipeId)
	if (!recipe) throw returnError(404)

	const saved = await SchemaSavedRecipe.findOneAndUpdate(
		{ user_id: userId, recipe_id: recipeId },
		{ $setOnInsert: { user_id: userId, recipe_id: recipeId } },
		{ returnDocument: 'after', upsert: true }
	).populate('recipe')

	return saved.toJSON()
}
