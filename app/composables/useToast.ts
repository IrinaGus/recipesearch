type TToastType = 'success' | 'error'

export type TToast = {
	id: string
	message: string
	type: TToastType
}

export const useToast = () => {
	const items = useState<TToast[]>('toasts', () => [])


	const remove = (id: string) => {
		items.value = items.value.filter(item => item.id !== id)
	}

	const add = (message: string, type: TToastType = 'success') => {
		const id = crypto.randomUUID()
		items.value.push({ id, message, type })
		if (import.meta.client) setTimeout(() => remove(id), 3200)
	}

	const success = (message: string) => add(message, 'success')

	const error = (message: string) => add(message, 'error')


	return { items, add, remove, success, error }
}