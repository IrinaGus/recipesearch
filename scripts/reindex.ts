import mongoose from 'mongoose'
import { MeiliSearch } from 'meilisearch'

const run = async () => {
	const uri = process.env.NUXT_MONGODB_URI
	const host = process.env.NUXT_MEILI_HOST
	const key = process.env.NUXT_MEILI_KEY

	if (!uri || !host) {
		console.error('Missing NUXT_MONGODB_URI or NUXT_MEILI_HOST')
		process.exit(1)
	}

	await mongoose.connect(uri)
	const db = mongoose.connection.db
	if (!db) {
		console.error('No database connection')
		process.exit(1)
	}

	const docs = await db.collection('recipes').find({}).toArray()

	const meili = new MeiliSearch({ host, apiKey: key })
	await meili.createIndex('recipes', { primaryKey: 'id' }).catch(() => {})
	const index = meili.index('recipes')

	const documents = docs.map(d => ({
		id: d._id.toString(),
		title: d.title,
		description: d.description || '',
		ingredients: d.ingredients || [],
		author_id: d.author_id?.toString() || '',
		author_name: d.author_name || '',
		photo: (d.photos && d.photos[0]) || '',
		created_at: d.created_at ? new Date(d.created_at).getTime() : 0
	}))

	if (documents.length) await index.addDocuments(documents)

	console.log(`Reindexed ${documents.length} recipes`)
	await mongoose.disconnect()
	process.exit(0)
}

run()
