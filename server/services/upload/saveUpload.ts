import { randomUUID } from 'node:crypto'
import { writeFile, mkdir } from 'node:fs/promises'
import { join, extname } from 'node:path'
import type { TResponse } from '#shared/types/api/upload.post'

const ALLOWED = ['.jpg', '.jpeg', '.png', '.webp', '.gif']

export const saveUpload = async (file: { filename?: string, data: Buffer }): Promise<TResponse> => {
	const ext = extname(file.filename || '').toLowerCase()
	if (!ALLOWED.includes(ext)) throw returnError(400, 'Unsupported file type')

	const dir = join(process.cwd(), 'public', 'uploads')
	await mkdir(dir, { recursive: true })

	const name = `${randomUUID()}${ext}`
	await writeFile(join(dir, name), file.data)

	return { url: `/uploads/${name}` }
}