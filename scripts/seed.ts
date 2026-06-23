import dns from 'node:dns'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { Meilisearch } from 'meilisearch'

// ── settings (override via env) ──────────────────────────────────────────────
// SEED_COUNT       total recipes to create (default 100)
// SEED_OWNER_COUNT how many of them belong to your own account (default 10)
// SEED_OWNER_EMAIL email of your account — those recipes show in "My recipes"
// SEED_PASSWORD    password for any seed users that get created
// SEED_RESET=1     remove previously seeded recipes first (safe: only recipes this
//                  script created — your manually-added recipes are never touched)
// SEED_PHOTO       'food' (default, loremflickr by category) | 'picsum' | 'none'
const TOTAL = Number(process.env.SEED_COUNT || 100)
const OWNER_COUNT = Math.min(Number(process.env.SEED_OWNER_COUNT || 10), TOTAL)
const OWNER_EMAIL = (process.env.SEED_OWNER_EMAIL || 'incusha@gmail.com').toLowerCase()
const PASSWORD = process.env.SEED_PASSWORD || 'password123'
const RESET = process.env.SEED_RESET === '1'
const PHOTO = process.env.SEED_PHOTO || 'food'
const DRY = process.env.SEED_DRY === '1'

// ── data ─────────────────────────────────────────────────────────────────────
type TBase = {
	dish: string
	desc: string
	cook: number
	serv: number
	ingredients: [string, string][]
	steps: string[]
}

const seedAuthors = [
	{ name: 'Мария Иванова', email: 'maria.seed@menufinder.test' },
	{ name: 'Алексей Петров', email: 'alexey.seed@menufinder.test' },
	{ name: 'Ольга Смирнова', email: 'olga.seed@menufinder.test' },
	{ name: 'Дмитрий Кузнецов', email: 'dmitry.seed@menufinder.test' },
	{ name: 'Екатерина Соколова', email: 'ekaterina.seed@menufinder.test' }
]

const prefixes = ['Классический', 'Домашний', 'Быстрый', 'Праздничный', 'Бабушкин', 'Нежный', 'Ароматный', 'Сытный']
const suffixes = ['', '', 'по-домашнему', 'на скорую руку', 'как в детстве', 'с секретом']

const bases: TBase[] = [
	{
		dish: 'Борщ', cook: 90, serv: 6,
		desc: 'Наваристый свекольный суп на говяжьем бульоне с капустой и сметаной.',
		ingredients: [['Говядина', '500 г'], ['Свёкла', '2 шт'], ['Капуста', '300 г'], ['Картофель', '3 шт'], ['Морковь', '1 шт'], ['Лук', '1 шт'], ['Томатная паста', '2 ст. л.']],
		steps: ['Сварить бульон из говядины около часа.', 'Спассеровать лук, морковь и свёклу с томатной пастой.', 'Добавить в бульон картофель и капусту, варить 15 минут.', 'Ввести зажарку, посолить и дать настояться.']
	},
	{
		dish: 'Куриный суп с лапшой', cook: 40, serv: 4,
		desc: 'Лёгкий прозрачный суп с домашней лапшой и зеленью.',
		ingredients: [['Курица', '400 г'], ['Лапша', '150 г'], ['Морковь', '1 шт'], ['Лук', '1 шт'], ['Зелень', '20 г']],
		steps: ['Отварить курицу до готовности и достать.', 'В бульон добавить морковь и лук, варить 10 минут.', 'Засыпать лапшу и вернуть нарезанное мясо.', 'Посолить, посыпать зеленью.']
	},
	{
		dish: 'Том ям', cook: 35, serv: 3,
		desc: 'Острый тайский суп с креветками, лемонграссом и кокосовым молоком.',
		ingredients: [['Креветки', '300 г'], ['Кокосовое молоко', '200 мл'], ['Лемонграсс', '2 стебля'], ['Чили', '1 шт'], ['Лайм', '1 шт'], ['Шампиньоны', '150 г']],
		steps: ['Вскипятить бульон с лемонграссом и чили.', 'Добавить грибы и кокосовое молоко.', 'Положить креветки и варить 4 минуты.', 'Заправить соком лайма.']
	},
	{
		dish: 'Греческий салат', cook: 15, serv: 4,
		desc: 'Свежий салат с фетой, оливками и оливковым маслом.',
		ingredients: [['Помидоры', '3 шт'], ['Огурцы', '2 шт'], ['Фета', '150 г'], ['Маслины', '80 г'], ['Красный лук', '1 шт'], ['Оливковое масло', '3 ст. л.']],
		steps: ['Крупно нарезать овощи.', 'Добавить маслины и кубики феты.', 'Полить маслом, приправить орегано.']
	},
	{
		dish: 'Цезарь с курицей', cook: 30, serv: 2,
		desc: 'Салат с хрустящими сухариками, курицей и соусом на основе пармезана.',
		ingredients: [['Куриное филе', '250 г'], ['Салат романо', '1 кочан'], ['Сухарики', '50 г'], ['Пармезан', '40 г'], ['Соус цезарь', '60 г']],
		steps: ['Обжарить куриное филе и нарезать.', 'Порвать салат, смешать с соусом.', 'Добавить курицу, сухарики и пармезан.']
	},
	{
		dish: 'Оливье', cook: 50, serv: 6,
		desc: 'Традиционный праздничный салат с колбасой, овощами и майонезом.',
		ingredients: [['Картофель', '4 шт'], ['Морковь', '2 шт'], ['Яйца', '4 шт'], ['Горошек', '200 г'], ['Солёные огурцы', '3 шт'], ['Колбаса', '300 г'], ['Майонез', '150 г']],
		steps: ['Отварить картофель, морковь и яйца.', 'Нарезать всё мелкими кубиками.', 'Добавить горошек и заправить майонезом.']
	},
	{
		dish: 'Плов с бараниной', cook: 80, serv: 5,
		desc: 'Рассыпчатый плов с бараниной, морковью и специями в казане.',
		ingredients: [['Рис', '500 г'], ['Баранина', '600 г'], ['Морковь', '3 шт'], ['Лук', '2 шт'], ['Чеснок', '1 головка'], ['Зира', '1 ч. л.']],
		steps: ['Обжарить мясо до корочки.', 'Добавить лук и морковь, тушить.', 'Засыпать рис, залить водой и готовить под крышкой.', 'Воткнуть чеснок и дать плову дойти.']
	},
	{
		dish: 'Паста карбонара', cook: 25, serv: 2,
		desc: 'Спагетти в кремовом соусе из яиц, пармезана и бекона.',
		ingredients: [['Спагетти', '200 г'], ['Бекон', '120 г'], ['Яйца', '2 шт'], ['Пармезан', '50 г'], ['Чеснок', '1 зубчик']],
		steps: ['Отварить спагетти до аль денте.', 'Обжарить бекон с чесноком.', 'Смешать яйца с пармезаном.', 'Соединить пасту с беконом и яичной смесью вне огня.']
	},
	{
		dish: 'Котлеты', cook: 45, serv: 4,
		desc: 'Сочные мясные котлеты из смешанного фарша с луком.',
		ingredients: [['Фарш', '600 г'], ['Лук', '1 шт'], ['Хлеб', '80 г'], ['Яйцо', '1 шт'], ['Молоко', '50 мл']],
		steps: ['Замочить хлеб в молоке.', 'Смешать фарш с луком, хлебом и яйцом.', 'Сформировать котлеты и обжарить с двух сторон.', 'Довести до готовности под крышкой.']
	},
	{
		dish: 'Лазанья болоньезе', cook: 75, serv: 6,
		desc: 'Слоёная запеканка с мясным соусом, бешамелем и сыром.',
		ingredients: [['Листы лазаньи', '12 шт'], ['Фарш', '500 г'], ['Томаты', '400 г'], ['Молоко', '500 мл'], ['Мука', '40 г'], ['Сыр', '200 г']],
		steps: ['Приготовить мясной соус с томатами.', 'Сварить соус бешамель.', 'Выложить слоями листы, соусы и сыр.', 'Запекать 35 минут до румяной корочки.']
	},
	{
		dish: 'Ризотто с грибами', cook: 40, serv: 3,
		desc: 'Кремовое ризотто с белыми грибами и пармезаном.',
		ingredients: [['Рис арборио', '300 г'], ['Грибы', '250 г'], ['Бульон', '800 мл'], ['Белое вино', '100 мл'], ['Лук', '1 шт'], ['Пармезан', '60 г']],
		steps: ['Обжарить лук и грибы.', 'Добавить рис и влить вино.', 'Подливать бульон порциями, помешивая.', 'В конце вмешать пармезан и масло.']
	},
	{
		dish: 'Гуляш из говядины', cook: 90, serv: 4,
		desc: 'Густое тушёное мясо с паприкой и луковой подливой.',
		ingredients: [['Говядина', '700 г'], ['Лук', '2 шт'], ['Паприка', '2 ст. л.'], ['Томатная паста', '1 ст. л.'], ['Мука', '1 ст. л.']],
		steps: ['Обжарить мясо кубиками.', 'Добавить лук и паприку.', 'Влить воду и тушить 1 час.', 'Загустить мукой, приправить.']
	},
	{
		dish: 'Драники', cook: 30, serv: 3,
		desc: 'Хрустящие картофельные оладьи со сметаной.',
		ingredients: [['Картофель', '6 шт'], ['Лук', '1 шт'], ['Яйцо', '1 шт'], ['Мука', '2 ст. л.']],
		steps: ['Натереть картофель и лук, отжать.', 'Добавить яйцо и муку.', 'Жарить оладьи на масле до золотистого цвета.']
	},
	{
		dish: 'Сырники', cook: 25, serv: 3,
		desc: 'Нежные творожные сырники, поджаренные до румяной корочки.',
		ingredients: [['Творог', '400 г'], ['Яйцо', '1 шт'], ['Мука', '3 ст. л.'], ['Сахар', '2 ст. л.']],
		steps: ['Размять творог с яйцом и сахаром.', 'Добавить муку и сформировать сырники.', 'Обжарить с двух сторон на среднем огне.']
	},
	{
		dish: 'Блины', cook: 40, serv: 4,
		desc: 'Тонкие ажурные блины на молоке.',
		ingredients: [['Мука', '200 г'], ['Молоко', '500 мл'], ['Яйца', '2 шт'], ['Сахар', '1 ст. л.'], ['Масло', '30 г']],
		steps: ['Взбить яйца с сахаром и молоком.', 'Всыпать муку и размешать до гладкости.', 'Выпекать тонкие блины на горячей сковороде.']
	},
	{
		dish: 'Панкейки', cook: 25, serv: 3,
		desc: 'Пышные американские панкейки к завтраку.',
		ingredients: [['Мука', '250 г'], ['Молоко', '250 мл'], ['Яйцо', '1 шт'], ['Разрыхлитель', '1 ч. л.'], ['Сахар', '2 ст. л.']],
		steps: ['Смешать сухие и влажные ингредиенты отдельно.', 'Соединить до однородности.', 'Жарить на сухой сковороде до пузырьков и перевернуть.']
	},
	{
		dish: 'Шарлотка с яблоками', cook: 55, serv: 6,
		desc: 'Воздушный бисквитный пирог с сочными яблоками.',
		ingredients: [['Яблоки', '4 шт'], ['Мука', '180 г'], ['Яйца', '4 шт'], ['Сахар', '180 г']],
		steps: ['Взбить яйца с сахаром до пышности.', 'Аккуратно вмешать муку.', 'Выложить яблоки и залить тестом.', 'Выпекать при 180°C около 40 минут.']
	},
	{
		dish: 'Хачапури по-аджарски', cook: 60, serv: 4,
		desc: 'Лодочка из теста с тянущимся сыром и яйцом.',
		ingredients: [['Мука', '300 г'], ['Сыр сулугуни', '250 г'], ['Яйца', '3 шт'], ['Молоко', '120 мл'], ['Дрожжи', '7 г']],
		steps: ['Замесить дрожжевое тесто и дать подойти.', 'Сформировать лодочки, заполнить сыром.', 'Запечь, затем вбить яйцо и довести до готовности.']
	},
	{
		dish: 'Чизкейк Нью-Йорк', cook: 90, serv: 8,
		desc: 'Плотный кремовый чизкейк на песочной основе.',
		ingredients: [['Сливочный сыр', '600 г'], ['Печенье', '200 г'], ['Масло', '90 г'], ['Сахар', '150 г'], ['Яйца', '3 шт']],
		steps: ['Смешать печенье с маслом и утрамбовать в форму.', 'Взбить сыр с сахаром и яйцами.', 'Залить начинку и запекать на водяной бане.', 'Остудить и убрать в холодильник на ночь.']
	},
	{
		dish: 'Тирамису', cook: 30, serv: 6,
		desc: 'Итальянский десерт с маскарпоне, кофе и какао.',
		ingredients: [['Маскарпоне', '500 г'], ['Савоярди', '200 г'], ['Кофе', '250 мл'], ['Яйца', '3 шт'], ['Какао', '2 ст. л.']],
		steps: ['Взбить желтки с сахаром и маскарпоне.', 'Обмакнуть савоярди в кофе.', 'Выложить слоями печенье и крем.', 'Присыпать какао и охладить.']
	}
]

// loremflickr keyword per dish, so each card gets a relevant-looking food photo
const photoKeyword: Record<string, string> = {
	'Борщ': 'soup', 'Куриный суп с лапшой': 'soup', 'Том ям': 'soup',
	'Греческий салат': 'salad', 'Цезарь с курицей': 'salad', 'Оливье': 'salad',
	'Плов с бараниной': 'rice', 'Паста карбонара': 'pasta', 'Котлеты': 'meat',
	'Лазанья болоньезе': 'pasta', 'Ризотто с грибами': 'risotto', 'Гуляш из говядины': 'stew',
	'Драники': 'pancake', 'Сырники': 'pancake', 'Блины': 'pancake', 'Панкейки': 'pancake',
	'Шарлотка с яблоками': 'pie', 'Хачапури по-аджарски': 'bread', 'Чизкейк Нью-Йорк': 'cheesecake', 'Тирамису': 'dessert'
}

// ── helpers ──────────────────────────────────────────────────────────────────
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)]!

const buildDocs = (owner: { id: mongoose.Types.ObjectId, name: string }, authors: { id: mongoose.Types.ObjectId, name: string }[]) => {
	const used = new Set<string>()
	const docs = []
	let lock = 1
	const photosFor = (cat: string) => {
		if (PHOTO === 'none') return [] as string[]
		return Array.from({ length: rand(1, 3) }, () => {
			const n = lock++
			return PHOTO === 'picsum'
				? `https://picsum.photos/seed/r${n}/800/600`
				: `https://loremflickr.com/800/600/${cat}?lock=${n}`
		})
	}
	let guard = 0
	while (docs.length < TOTAL && guard < TOTAL * 40) {
		guard++
		const base = pick(bases)
		const suffix = pick(suffixes)
		const title = `${pick(prefixes)} ${base.dish.toLowerCase()}${suffix ? ' ' + suffix : ''}`
		if (used.has(title)) continue
		used.add(title)

		// first OWNER_COUNT recipes go to your account, the rest spread across seed authors
		const author = docs.length < OWNER_COUNT ? owner : authors[(docs.length - OWNER_COUNT) % authors.length]!
		const created = new Date(Date.now() - rand(0, 90) * 86400000 - rand(0, 86400) * 1000)

		docs.push({
			_id: new mongoose.Types.ObjectId(),
			title,
			description: base.desc,
			ingredients: base.ingredients.map(([name, weight]) => ({ name, weight })),
			steps: base.steps,
			photos: photosFor(photoKeyword[base.dish] || 'food'),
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
		console.log(`[seed] DRY RUN — would create ${docs.length} recipes (no DB / Meili writes)`)
		console.log('[seed] by author:', byAuthor)
		console.log('[seed] sample recipe:', JSON.stringify({ title: docs[0]?.title, photos: docs[0]?.photos, ingredients: docs[0]?.ingredients, steps: docs[0]?.steps, servings: docs[0]?.servings, cook_time: docs[0]?.cook_time }, null, 2))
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

	const meiliDocs = docs.map(d => ({
		id: d._id.toString(),
		title: d.title,
		description: d.description,
		ingredients: d.ingredients.map(i => i.name),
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