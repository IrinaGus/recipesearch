import dns from 'node:dns'
import mongoose from 'mongoose'
import { Meilisearch } from 'meilisearch'

const run = async () => {
	const uri = process.env.NUXT_MONGODB_URI
	const host = process.env.NUXT_MEILI_HOST
	const key = process.env.NUXT_MEILI_KEY

	if (!uri || !host) {
		console.error('Missing NUXT_MONGODB_URI or NUXT_MEILI_HOST')
		process.exit(1)
	}

	// Node's c-ares resolver can't reach this machine's loopback/VPN DNS stub (ECONNREFUSED on
	// SRV/TXT/A), which breaks both mongodb+srv:// lookups and outbound HTTPS to Meili Cloud.
	// The Nitro mongoose plugin does this too; standalone scripts need it independently.
	dns.setServers(['8.8.8.8', '1.1.1.1'])

	await mongoose.connect(uri)
	const db = mongoose.connection.db
	if (!db) {
		console.error('No database connection')
		process.exit(1)
	}

	const docs = await db.collection('recipes').find({}).toArray()

	const meili = new Meilisearch({ host, apiKey: key })
	await meili.createIndex('recipes', { primaryKey: 'id' }).catch(() => {})
	const index = meili.index('recipes')

	// keep search settings in sync with the server's ensureRecipesIndex so the
	// index is queryable right after reindexing, before any dev-server restart
	await index.updateSettings({
		searchableAttributes: [
			'i18n.ru.title', 'i18n.en.title',
			'i18n.ru.ingredients', 'i18n.en.ingredients',
			'i18n.ru.description', 'i18n.en.description',
			'author_name'
		],
		filterableAttributes: ['author_id'],
		sortableAttributes: ['created_at']
	}).catch(() => {})

	type TRawIngredient = { name?: string } | string
	type TRawContent = { title?: string, description?: string, ingredients?: TRawIngredient[] }

	const ingredientName = (i: TRawIngredient) => typeof i === 'string' ? i : i.name || ''
	const hitContent = (c: TRawContent | undefined) => ({
		title: c?.title || '',
		description: c?.description || '',
		ingredients: (c?.ingredients || []).map(ingredientName)
	})

	const documents = docs.map(d => {
		// new shape carries d.i18n.{ru,en}; tolerate legacy flat docs by folding them into d.lang
		const source: Record<string, TRawContent> = d.i18n || { [d.lang || 'ru']: { title: d.title, description: d.description, ingredients: d.ingredients } }
		const i18n: Record<string, ReturnType<typeof hitContent>> = {}
		for (const lang of Object.keys(source)) i18n[lang] = hitContent(source[lang])

		return {
			id: d._id.toString(),
			lang: d.lang || 'ru',
			i18n,
			author_id: d.author_id?.toString() || '',
			author_name: d.author_name || '',
			photo: (d.photos && d.photos[0]) || '',
			created_at: d.created_at ? new Date(d.created_at).getTime() : 0
		}
	})

	if (documents.length) await index.addDocuments(documents)

	console.log(`Reindexed ${documents.length} recipes`)
	await mongoose.disconnect()
	process.exit(0)
}

run()
