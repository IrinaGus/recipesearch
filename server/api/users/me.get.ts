import type { TResponse } from '#shared/types/api/users/me.get'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const user = await isAuthGetUser(event)
	return user.toJSON()
})
