export default defineEventHandler(async (event) => {
	const user = await isAuthGetUser(event)

	const id = getRouterParam(event, 'id')
	if (!id) throw returnError(400)

	const recipe = await SchemaRecipe.findById(id)
	if (!recipe) throw returnError(404)
	if (recipe.author_id.toString() !== user.id) throw returnError(403)

	await deleteRecipe(id)

	return { ok: true }
})
