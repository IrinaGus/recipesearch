import { Meilisearch } from 'meilisearch'
import type { TRecipeSearchHit } from '#shared/types'

export const RECIPES_INDEX = 'recipes'

let client: Meilisearch | null = null

export const meiliClient = () => {
	if (client) return client

	const { meiliHost, meiliKey } = useRuntimeConfig()
	client = new Meilisearch({ host: meiliHost, apiKey: meiliKey })
	return client
}

export const recipesIndex = () => meiliClient().index<TRecipeSearchHit>(RECIPES_INDEX)
