import type { TUser, TAuthResult } from '#shared/types'
import type { TParams as TRegisterParams } from '#shared/types/api/auth/register.post'
import type { TParams as TLoginParams } from '#shared/types/api/auth/login.post'

export const useAuth = () => {
	const token = useCookie<string | null>('access-token', { maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' })
	const user = useState<TUser | null>('auth-user', () => null)


	const isLoggedIn = computed(() => !!user.value)


	const setSession = (result: TAuthResult) => {
		token.value = result.token
		user.value = result.user
	}

	const register = async (params: TRegisterParams) => {
		const result = await api<TAuthResult>('/api/auth/register', { method: 'POST', body: params })
		setSession(result)
		return result
	}

	const login = async (params: TLoginParams) => {
		const result = await api<TAuthResult>('/api/auth/login', { method: 'POST', body: params })
		setSession(result)
		return result
	}

	const fetchMe = async () => {
		if (!token.value) return
		try {
			user.value = await api<TUser>('/api/users/me')
		} catch {
			token.value = null
			user.value = null
		}
	}

	const logout = () => {
		token.value = null
		user.value = null
		navigateTo('/auth/login')
	}


	return { token, user, isLoggedIn, register, login, fetchMe, logout }
}
