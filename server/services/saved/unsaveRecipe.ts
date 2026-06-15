export const unsaveRecipe = async (userId: string, recipeId: string) => {
	await SchemaSavedRecipe.deleteOne({ user_id: userId, recipe_id: recipeId })
}
