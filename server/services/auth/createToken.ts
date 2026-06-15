import jwt from 'jsonwebtoken'

export const createToken = (userId: string) => {
	const { jwtSecret } = useRuntimeConfig()
	return jwt.sign({ id: userId }, jwtSecret, { expiresIn: '30d' })
}
