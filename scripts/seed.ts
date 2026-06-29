import dns from 'node:dns'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { Meilisearch } from 'meilisearch'
import { dishes } from './dishes.ts'
import { dishesEn } from './dishesEn.ts'
import { translateIngredientName, translateWeight, translatePrefix, translateSuffix } from './i18nDict.ts'

// ── settings (override via env) ──────────────────────────────────────────────
// SEED_COUNT       total recipes to create (default 1000)
// SEED_OWNER_COUNT how many of them belong to your own account (default 10)
// SEED_OWNER_EMAIL email of your account — those recipes show in "My recipes"
// SEED_PASSWORD    password for any seed users that get created
// SEED_RESET=1     remove previously seeded recipes first (safe: only recipes this
//                  script created — your manually-added recipes are never touched)
// SEED_PHOTO       'curated' (default, local per-dish photos) | 'none'
// SEED_PHOTOS_PER  photos per dish to use (default 2 — must match fetchPhotos.ts)
const TOTAL = Number(process.env.SEED_COUNT || 1000)
const OWNER_COUNT = Math.min(Number(process.env.SEED_OWNER_COUNT || 10), TOTAL)
const OWNER_EMAIL = (process.env.SEED_OWNER_EMAIL || 'incusha@gmail.com').toLowerCase()
const PASSWORD = process.env.SEED_PASSWORD || 'password123'
const RESET = process.env.SEED_RESET === '1'
const PHOTO = process.env.SEED_PHOTO || 'curated'
const PHOTOS_PER = Number(process.env.SEED_PHOTOS_PER || 2)
const DRY = process.env.SEED_DRY === '1'
const SEED_DIR = join(process.cwd(), 'public', 'seed')

// ── data ─────────────────────────────────────────────────────────────────────
const seedAuthors = [
	{ name: 'Мария Иванова', email: 'maria.seed@menufinder.test' },
	{ name: 'Алексей Петров', email: 'alexey.seed@menufinder.test' },
	{ name: 'Ольга Смирнова', email: 'olga.seed@menufinder.test' },
	{ name: 'Дмитрий Кузнецов', email: 'dmitry.seed@menufinder.test' },
	{ name: 'Екатерина Соколова', email: 'ekaterina.seed@menufinder.test' }
]

const prefixes = ['Классический', 'Домашний', 'Быстрый', 'Праздничный', 'Острый', 'Нежный', 'Ароматный', 'Сытный']
const suffixes = ['', '', 'по-домашнему', 'на скорую руку', 'как в ресторане', 'с секретом']

// ── helpers ──────────────────────────────────────────────────────────────────
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)]!

// Build one language's content bundle for a generated recipe. The title is
// prefix + dish + suffix; for English the dish name / description / steps come
// from the overlay and ingredients/units are translated via the dictionary.
const localizedContent = (base: typeof dishes[number], prefix: string, suffix: string, lang: 'ru' | 'en') => {
	if (lang === 'en') {
		const en = dishesEn[base.slug]
		const dish = (en?.dish || base.dish).toLowerCase()
		const suf = translateSuffix(suffix)
		return {
			title: `${translatePrefix(prefix)} ${dish}${suf ? ' ' + suf : ''}`,
			description: en?.desc || base.desc,
			ingredients: base.ingredients.map(([name, weight]) => ({ name: translateIngredientName(name), weight: translateWeight(weight) })),
			steps: en?.steps || base.steps
		}
	}
	return {
		title: `${prefix} ${base.dish.toLowerCase()}${suffix ? ' ' + suffix : ''}`,
		description: base.desc,
		ingredients: base.ingredients.map(([name, weight]) => ({ name, weight })),
		steps: base.steps
	}
}

const buildDocs = (owner: { id: mongoose.Types.ObjectId, name: string }, authors: { id: mongoose.Types.ObjectId, name: string }[]) => {
	const used = new Set<string>()
	const docs = []
	const dishCounter: Record<string, number> = {}
	// only reference photos that were actually downloaded, and rotate a dish's
	// photos so sibling recipes don't all lead with the same image
	const photosFor = (slug: string) => {
		if (PHOTO === 'none') return [] as string[]
		const all: string[] = []
		for (let i = 1; i <= PHOTOS_PER; i++) {
			if (existsSync(join(SEED_DIR, `${slug}-${i}.jpg`))) all.push(`/seed/${slug}-${i}.jpg`)
		}
		if (!all.length) return [] as string[]
		const off = (dishCounter[slug] = (dishCounter[slug] || 0) + 1) - 1
		return all.map((_, i) => all[(off + i) % all.length]!)
	}
	let guard = 0
	while (docs.length < TOTAL && guard < TOTAL * 40) {
		guard++
		const base = pick(dishes)
		const prefix = pick(prefixes)
		const suffix = pick(suffixes)
		const ru = localizedContent(base, prefix, suffix, 'ru')
		if (used.has(ru.title)) continue
		used.add(ru.title)

		const en = localizedContent(base, prefix, suffix, 'en')

		// first OWNER_COUNT recipes go to your account, the rest spread across seed authors
		const author = docs.length < OWNER_COUNT ? owner : authors[(docs.length - OWNER_COUNT) % authors.length]!
		const created = new Date(Date.now() - rand(0, 90) * 86400000 - rand(0, 86400) * 1000)

		docs.push({
			_id: new mongoose.Types.ObjectId(),
			lang: 'ru',
			i18n: { ru, en },
			photos: photosFor(base.slug),
			servings: base.serv,
			cook_time: Math.max(5, base.cook + rand(-10, 15)),
			author_id: author.id,
			author_name: author.name,
			created_at: created,
			updated_at: created,
			seed: true
		})
	}
	return docs
}

// ── run ──────────────────────────────────────────────────────────────────────
const run = async () => {
	if (DRY) {
		const stub = (name: string) => ({ id: new mongoose.Types.ObjectId(), name })
		const docs = buildDocs(stub(OWNER_EMAIL.split('@')[0] || 'Тест'), seedAuthors.map(a => stub(a.name)))
		const byAuthor: Record<string, number> = {}
		for (const d of docs) byAuthor[d.author_name] = (byAuthor[d.author_name] || 0) + 1
		const withPhotos = docs.filter(d => d.photos.length).length
		console.log(`[seed] DRY RUN — would create ${docs.length} recipes (no DB / Meili writes)`)
		console.log('[seed] by author:', byAuthor)
		console.log(`[seed] recipes with photos: ${withPhotos}/${docs.length}`)
		console.log('[seed] sample recipe:', JSON.stringify({ lang: docs[0]?.lang, i18n: docs[0]?.i18n, photos: docs[0]?.photos, servings: docs[0]?.servings, cook_time: docs[0]?.cook_time }, null, 2))
		process.exit(0)
	}

	const uri = process.env.NUXT_MONGODB_URI
	const host = process.env.NUXT_MEILI_HOST
	const key = process.env.NUXT_MEILI_KEY

	if (!uri || !host) {
		console.error('Missing NUXT_MONGODB_URI or NUXT_MEILI_HOST (check your .env)')
		process.exit(1)
	}

	// Same DNS workaround as the Nitro mongoose plugin / reindex script — some
	// networks can't resolve mongodb+srv:// or Meili Cloud via the local stub.
	dns.setServers(['8.8.8.8', '1.1.1.1'])

	await mongoose.connect(uri).catch((e) => {
		console.error('[seed] MongoDB connection failed. If this is an Atlas "IP not whitelisted" error, add your IP in Atlas → Network Access. Run this from a machine that can reach the cluster.')
		throw e
	})
	const db = mongoose.connection.db
	if (!db) {
		console.error('No database connection')
		process.exit(1)
	}

	const usersCol = db.collection('users')
	const recipesCol = db.collection('recipes')

	const meili = new Meilisearch({ host, apiKey: key })
	await meili.createIndex('recipes', { primaryKey: 'id' }).catch(() => {})
	const index = meili.index('recipes')

	// resolve (find-or-create) a user, return its id + display name
	const resolveUser = async (name: string, email: string) => {
		const existing = await usersCol.findOne({ email })
		if (existing) return { id: existing._id, name: (existing.name as string) || name }

		const _id = new mongoose.Types.ObjectId()
		const now = new Date()
		await usersCol.insertOne({ _id, name, email, password: bcrypt.hashSync(PASSWORD, 10), created_at: now, updated_at: now })
		console.log(`[seed] created user ${email}`)
		return { id: _id, name }
	}

	const owner = await resolveUser(OWNER_EMAIL.split('@')[0] || 'Тест', OWNER_EMAIL)
	const authors = []
	for (const a of seedAuthors) authors.push(await resolveUser(a.name, a.email))

	// optional: clear previously seeded recipes only. Matches the seed flag and the
	// dedicated seed authors (those accounts exist only for seeding), so recipes you
	// added by hand — including under your own account — are never touched.
	if (RESET) {
		const filter = { $or: [{ seed: true }, { author_id: { $in: authors.map(a => a.id) } }] }
		const old = await recipesCol.find(filter, { projection: { _id: 1 } }).toArray()
		if (old.length) {
			const ids = old.map(d => d._id)
			await recipesCol.deleteMany(filter)
			await db.collection('savedrecipes').deleteMany({ recipe_id: { $in: ids } })
			await index.deleteDocuments(ids.map(id => id.toString())).catch(() => {})
		}
		console.log(`[seed] reset: removed ${old.length} previous seed recipes`)
	}

	// build recipe documents with unique titles
	const docs = buildDocs(owner, authors)

	await recipesCol.insertMany(docs)

	const meiliContent = (c: { title: string, description: string, ingredients: { name: string }[] }) => ({
		title: c.title,
		description: c.description,
		ingredients: c.ingredients.map(i => i.name)
	})
	const meiliDocs = docs.map(d => ({
		id: d._id.toString(),
		lang: d.lang,
		i18n: { ru: meiliContent(d.i18n.ru), en: meiliContent(d.i18n.en) },
		author_id: d.author_id.toString(),
		author_name: d.author_name,
		photo: d.photos[0] || '',
		created_at: d.created_at.getTime()
	}))
	await index.addDocuments(meiliDocs)

	console.log(`[seed] created ${docs.length} recipes — ${OWNER_COUNT} for ${OWNER_EMAIL}, ${docs.length - OWNER_COUNT} across ${authors.length} seed authors`)
	console.log('[seed] indexed all recipes in Meilisearch')

	await mongoose.disconnect()
	process.exit(0)
}

run().catch((e) => {
	console.error(e)
	process.exit(1)
})
