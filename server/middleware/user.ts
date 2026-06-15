import jwt from 'jsonwebtoken'

export default defineEventHandler((event) => {
	const token = getHeader(event, 'access-token')
	if (!token) return

	const { jwtSecret } = useRuntimeConfig()

	try {
		const payload = jwt.verify(token, jwtSecret) as { id: string }
		event.context.auth = { id: payload.id }
	} catch {
		// invalid or expired token — request stays unauthenticated
	}
})
