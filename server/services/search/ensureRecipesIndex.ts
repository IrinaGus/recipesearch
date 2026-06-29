export const ensureRecipesIndex = async () => {
	const client = meiliClient()

	await client.createIndex(RECIPES_INDEX, { primaryKey: 'id' }).catch(() => {})

	await recipesIndex().updateSettings({
		searchableAttributes: [
			'i18n.ru.title', 'i18n.en.title',
			'i18n.ru.ingredients', 'i18n.en.ingredients',
			'i18n.ru.description', 'i18n.en.description',
			'author_name'
		],
		filterableAttributes: ['author_id'],
		sortableAttributes: ['created_at'],
		rankingRules: ['words', 'typo', 'proximity', 'attribute', 'exactness'],
		typoTolerance: {
			enabled: true,
			minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 }
		}
	})
}
