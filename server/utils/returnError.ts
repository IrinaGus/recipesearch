const messages: Record<number, string> = {
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	409: 'Conflict',
	503: 'Service Unavailable'
}

export const returnError = (status: number, message?: string) => {
	return createError({ statusCode: status, statusMessage: message || messages[status] || 'Error' })
}
