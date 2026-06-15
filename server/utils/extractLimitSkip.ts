export const extractLimitSkip = (query: { limit?: number | string, skip?: number | string }) => {
	let limit = Number(query.limit) || 30
	if (limit > 90) limit = 90
	if (limit < 1) limit = 1

	let skip = Number(query.skip) || 0
	if (skip < 0) skip = 0

	return { limit, skip }
}
