type TApiOptions = {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
	body?: BodyInit | Record<string, unknown> | null
	query?: Record<string, unknown>
	headers?: Record<string, string>
}

export const api = <T = unknown>(url: string, options: TApiOptions = {}): Promise<T> => {
	const token = useCookie<string | null>('access-token')

	const headers: Record<string, string> = { ...options.headers }
	if (token.value) headers['access-token'] = token.value

	return $fetch(url, { ...options, headers }) as Promise<T>
}
