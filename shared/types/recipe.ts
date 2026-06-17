export type TRecipeIngredient = {
	name: string
	weight: string
}

export type TRecipe = {
	id: string
	title: string
	description: string
	ingredients: TRecipeIngredient[]
	steps: string[]
	photos: string[]
	servings: number
	cook_time: number
	author_id: string
	author_name: string
	created_at: Date
	updated_at: Date
}

export type TRecipeInput = {
	title: string
	description: string
	ingredients: TRecipeIngredient[]
	steps: string[]
	photos: string[]
	servings: number
	cook_time: number
}

export type TRecipeSearchHit = {
	id: string
	title: string
	description: string
	ingredients: string[]
	author_id: string
	author_name: string
	photo: string
	created_at: number
}

export type TRecipeSearchResult = {
	hits: TRecipeSearchHit[]
	count: number
}
