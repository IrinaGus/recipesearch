import type { TRecipe, TRecipeInput } from '#shared/types'

export type TParams = Partial<TRecipeInput> & Pick<TRecipeInput, 'title' | 'lang'>

export type TResponse = TRecipe
