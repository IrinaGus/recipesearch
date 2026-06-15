export const ensureRecipesIndex = async () => {
	const client = meiliClient()

	await client.createIndex(RECIPES_INDEX, { primaryKey: 'id' }).catch(() => {})

	await recipesIndex().updateSettings({
		searchableAttributes: ['title', 'ingredients', 'description', 'author_name'],
		filterableAttributes: ['author_id'],
		sortableAttributes: ['created_at'],
		rankingRules: ['words', 'typo', 'proximity', 'attribute', 'exactness'],
		typoTolerance: {
			enabled: true,
			minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 }
		}
	})
}
