import type { TRecipe } from './recipe'

export type TSavedRecipe = {
	id: string
	user_id: string
	recipe_id: string
	notes: string
	recipe?: TRecipe
	created_at: Date
	updated_at: Date
}
