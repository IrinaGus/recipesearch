import type { TAuthResult } from '#shared/types'

type TRegisterInput = {
	name: string
	email: string
	password: string
}

export const registerUser = async (input: TRegisterInput): Promise<TAuthResult> => {
	const email = input.email.toLowerCase().trim()

	const existing = await SchemaUser.findOne({ email })
	if (existing) throw returnError(409, 'EmailTaken')

	const password = await hashPassword(input.password)
	const user = await SchemaUser.create({ name: input.name.trim(), email, password })
	const token = createToken(user.id)

	return { user: user.toJSON(), token }
}
