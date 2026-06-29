import type { TRecipe, TRecipeContent, TRecipeLang, TRecipeSearchHit, TRecipeHitContent } from '#shared/types'

const emptyContent: TRecipeContent = { title: '', description: '', ingredients: [], steps: [] }

const emptyHitContent: TRecipeHitContent = { title: '', description: '', ingredients: [] }

// Pick the recipe text for the requested language, falling back to the recipe's
// original language (user recipes are single-language), then to an empty bundle.
export const recipeContent = (recipe: TRecipe, lang: string): TRecipeContent =>
	recipe.i18n?.[lang as TRecipeLang] || recipe.i18n?.[recipe.lang] || emptyContent

export const hitContent = (hit: TRecipeSearchHit, lang: string): TRecipeHitContent =>
	hit.i18n?.[lang as TRecipeLang] || hit.i18n?.[hit.lang] || emptyHitContent