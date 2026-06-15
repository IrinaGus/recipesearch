import type { TRecipeSearchResult } from '#shared/types'

export type TParams = {
	q?: string
	limit?: number
	skip?: number
}

export type TResponse = TRecipeSearchResult
