export default defineEventHandler(async (event) => {
	const user = await isAuthGetUser(event)

	const recipeId = getRouterParam(event, 'recipeId')
	if (!recipeId) throw returnError(400)

	await unsaveRecipe(user.id, recipeId)

	return { ok: true }
})
