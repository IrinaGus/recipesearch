import type { TRecipeContent, TRecipeInput, TRecipeLang } from '#shared/types'

// Normalise the language of an incoming payload (defaults to ru)
export const inputLang = (input: Partial<TRecipeInput>): TRecipeLang => input.lang === 'en' ? 'en' : 'ru'

// Fold the flat form payload into a single-language content bundle
export const contentFromInput = (input: Partial<TRecipeInput>): TRecipeContent => ({
	title: (input.title || '').trim(),
	description: (input.description || '').trim(),
	ingredients: (input.ingredients || []).map(i => ({ name: i.name, weight: i.weight })),
	steps: input.steps || []
})