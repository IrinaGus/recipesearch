import type { TResponse } from '#shared/types/api/upload.post'

export default defineEventHandler(async (event): Promise<TResponse> => {
	await isAuthGetUser(event)

	const files = await readMultipartFormData(event)
	const file = files?.find(f => f.name === 'file' && f.filename)
	if (!file) throw returnError(400)

	return await saveUpload(file)
})