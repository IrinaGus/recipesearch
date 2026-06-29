import type { TListResponse } from './list'

export type TRecipeIngredient = {
	name: string
	weight: string
}

export type TRecipeLang = 'en' | 'ru'

// Translatable part of a recipe — stored once per language under TRecipe.i18n
export type TRecipeContent = {
	title: string
	description: string
	ingredients: TRecipeIngredient[]
	steps: string[]
}

export type TRecipe = {
	id: string
	lang: TRecipeLang
	i18n: Partial<Record<TRecipeLang, TRecipeContent>>
	photos: string[]
	servings: number
	cook_time: number
	author_id: string
	author_name: string
	created_at: Date
	updated_at: Date
}

// Flat payload the form sends — server folds it into i18n[lang]
export type TRecipeInput = {
	lang: TRecipeLang
	title: string
	description: string
	ingredients: TRecipeIngredient[]
	steps: string[]
	photos: string[]
	servings: number
	cook_time: number
}

// Denormalised translatable fields stored in the Meili document (ingredients as names only)
export type TRecipeHitContent = {
	title: string
	description: string
	ingredients: string[]
}

export type TRecipeSearchHit = {
	id: string
	lang: TRecipeLang
	i18n: Partial<Record<TRecipeLang, TRecipeHitContent>>
	author_id: string
	author_name: string
	photo: string
	created_at: number
}

export type TRecipeSearchResult = TListResponse<TRecipeSearchHit>