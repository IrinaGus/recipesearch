// Standard shape for paginated list endpoints — consumed by ancore's useAnList ({ items, count })
export type TListResponse<T> = {
	items: T[]
	count: number
}