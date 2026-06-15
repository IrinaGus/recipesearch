import type { TParams, TResponse } from '#shared/types/api/auth/register.post'

export default defineEventHandler(async (event): Promise<TResponse> => {
	const body = await readBody<TParams>(event)

	if (!body?.name?.trim() || !body?.email?.trim() || !body?.password) throw returnError(400)
	if (body.password.length < 8) throw returnError(400, 'PasswordTooShort')

	return await registerUser({ name: body.name, email: body.email, password: body.password })
})
