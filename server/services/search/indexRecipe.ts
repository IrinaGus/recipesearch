import type { TRecipe, TRecipeSearchHit } from '#shared/types'

const toMeiliDoc = (recipe: TRecipe): TRecipeSearchHit => ({
	id: recipe.id,
	title: recipe.title,
	description: recipe.description,
	ingredients: recipe.ingredients.map(i => i.name),
	author_id: recipe.author_id,
	author_name: recipe.author_name,
	photo: recipe.photos[0] || '',
	created_at: new Date(recipe.created_at).getTime()
})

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
