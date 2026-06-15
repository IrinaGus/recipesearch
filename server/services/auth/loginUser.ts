import type { TAuthResult } from '#shared/types'

type TLoginInput = {
	email: string
	password: string
}

export const loginUser = async (input: TLoginInput): Promise<TAuthResult> => {
	const email = input.email.toLowerCase().trim()

	const user = await SchemaUser.findOne({ email })
	if (!user) throw returnError(401, 'InvalidCredentials')

	const ok = await verifyPassword(input.password, user.password)
	if (!ok) throw returnError(401, 'InvalidCredentials')

	const token = createToken(user.id)

	return { user: user.toJSON(), token }
}
