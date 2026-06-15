import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack'

export const api = <TData = unknown>(request: NitroFetchRequest, opts: NitroFetchOptions<string> = {}): Promise<TData> => {
	const token = useCookie<string | null>('access-token')

	const headers: Record<string, string> = { ...(opts.headers as Record<string, string> | undefined) }
	if (token.value) headers['access-token'] = token.value

	return $fetch(request, { ...opts, headers }) as Promise<TData>
}