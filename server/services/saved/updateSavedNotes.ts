import type { TSavedRecipe } from '#shared/types'

export const updateSavedNotes = async (userId: string, recipeId: string, notes: string): Promise<TSavedRecipe> => {
	const saved = await SchemaSavedRecipe.findOneAndUpdate(
		{ user_id: userId, recipe_id: recipeId },
		{ notes },
		{ returnDocument: 'after' }
	)
	if (!saved) throw returnError(404)

	return saved.toJSON()
}
