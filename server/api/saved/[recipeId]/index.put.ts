import type { TParams, TResponse } from '#shared/types/api/saved/id.put'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)

	const recipeId = getRouterParam(event, 'recipeId')
	if (!recipeId) throw returnError(400)

	const body = await readBody<TParams>(event)

	return await updateSavedNotes(user.id, recipeId, body?.notes || '')
})
