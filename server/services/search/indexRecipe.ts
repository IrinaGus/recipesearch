import type { TRecipe, TRecipeContent, TRecipeHitContent, TRecipeLang, TRecipeSearchHit } from '#shared/types'

const toHitContent = (content?: TRecipeContent): TRecipeHitContent => ({
	title: content?.title || '',
	description: content?.description || '',
	ingredients: (content?.ingredients || []).map(i => i.name)
})

const toMeiliDoc = (recipe: TRecipe): TRecipeSearchHit => {
	const i18n: Partial<Record<TRecipeLang, TRecipeHitContent>> = {}
	for (const lang of Object.keys(recipe.i18n || {}) as TRecipeLang[]) {
		i18n[lang] = toHitContent(recipe.i18n[lang])
	}

	return {
		id: recipe.id,
		lang: recipe.lang,
		i18n,
		author_id: recipe.author_id,
		author_name: recipe.author_name,
		photo: recipe.photos[0] || '',
		created_at: new Date(recipe.created_at).getTime()
	}
}

export const indexRecipe = async (recipe: TRecipe) => {
	try {
		await recipesIndex().addDocuments([toMeiliDoc(recipe)])
	} catch (e) {
		console.error('[meili] indexRecipe failed:', e)
	}
}

export const removeRecipe = async (id: string) => {
	try {
		await recipesIndex().deleteDocument(id)
	} catch (e) {
		console.error('[meili] removeRecipe failed:', e)
	}
}