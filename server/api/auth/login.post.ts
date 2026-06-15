import type { TParams, TResponse } from '#shared/types/api/auth/login.post'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const body = await readBody<TParams>(event)

	if (!body?.email?.trim() || !body?.password) throw returnError(400)

	return await loginUser({ email: body.email, password: body.password })
})
