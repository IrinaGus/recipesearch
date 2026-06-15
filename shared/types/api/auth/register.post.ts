import type { TAuthResult } from '#shared/types'

export type TParams = {
	name: string
	email: string
	password: string
}

export type TResponse = TAuthResult
