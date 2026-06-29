import dns from 'node:dns'
import mongoose from 'mongoose'

// One-off migration to the bilingual recipe model. Converts legacy flat recipes
// (top-level title / description / ingredients / steps) into i18n.<lang> bundles
// so existing recipes — including the ones you added by hand — keep working.
// Non-destructive: only docs without an i18n field are touched. Run once, then
// `npm run reindex` to rebuild the search index.

type TRawIngredient = { name?: string, weight?: string } | string

const run = async () => {
	const uri = process.env.NUXT_MONGODB_URI

	if (!uri) {
		console.error('Missing NUXT_MONGODB_URI (check your .env)')
		process.exit(1)
	}

	// same DNS workaround as the Nitro mongoose plugin / seed / reindex scripts
	dns.setServers(['8.8.8.8', '1.1.1.1'])

	await mongoose.connect(uri)
	const db = mongoose.connection.db
	if (!db) {
		console.error('No database connection')
		process.exit(1)
	}

	const recipes = db.collection('recipes')
	const legacy = await recipes.find({ i18n: { $exists: false } }).toArray()

	let migrated = 0
	for (const d of legacy) {
		const lang = d.lang === 'en' ? 'en' : 'ru'
		const content = {
			title: d.title || '',
			description: d.description || '',
			ingredients: (d.ingredients || []).map((i: TRawIngredient) =>
				typeof i === 'string' ? { name: i, weight: '' } : { name: i.name || '', weight: i.weight || '' }),
			steps: Array.isArray(d.steps) ? d.steps : []
		}

		await recipes.updateOne({ _id: d._id }, {
			$set: { lang, [`i18n.${lang}`]: content },
			$unset: { title: '', description: '', ingredients: '', steps: '' }
		})
		migrated++
	}

	console.log(`Migrated ${migrated} legacy recipes to the bilingual model (kept in their original language).`)
	console.log('Next: run "npm run reindex" to rebuild the search index.')
	await mongoose.disconnect()
	process.exit(0)
}

run().catch((e) => {
	console.error(e)
	process.exit(1)
})