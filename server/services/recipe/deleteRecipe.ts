export const deleteRecipe = async (id: string) => {
	await SchemaRecipe.findByIdAndDelete(id)
	await SchemaSavedRecipe.deleteMany({ recipe_id: id })
	await removeRecipe(id)
}
