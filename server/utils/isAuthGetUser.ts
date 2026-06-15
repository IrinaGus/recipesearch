import type { H3Event } from 'h3'

export const isAuthGetUser = async (event: H3Event) => {
	const id = event.context.auth?.id
	if (!id) throw returnError(401)

	const user = await SchemaUser.findById(id)
	if (!user) throw returnError(401)

	return user
}
