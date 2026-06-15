export const getErrorKey = (e: unknown): string => {
	if (e && typeof e === 'object') {
		const err = e as { data?: { statusMessage?: string }, statusMessage?: string }
		return err.data?.statusMessage || err.statusMessage || ''
	}
	return ''
}
