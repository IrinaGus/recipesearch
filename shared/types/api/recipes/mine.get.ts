import type { TRecipe, TListResponse } from '#shared/types'

export type TParams = {
	limit?: number
	skip?: number
}

export type TResponse = TListResponse<TRecipe>