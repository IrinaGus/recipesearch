import type { TRecipe, TRecipeInput } from '#shared/types'

export type TParams = Partial<TRecipeInput> & Pick<TRecipeInput, 'title'>

export type TResponse = TRecipe
