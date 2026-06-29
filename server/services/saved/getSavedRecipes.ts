import type { TSavedRecipe, TListResponse } from '#shared/types'

export const getSavedRecipes = async (userId: string, opts: { limit: number, skip: number }): Promise<TListResponse<TSavedRecipe>> => {
	const [saved, count] = await Promise.all([
		SchemaSavedRecipe.find({ user_id: userId })
			.populate('recipe')
			.sort({ created_at: -1 })
			.skip(opts.skip)
			.limit(opts.limit),
		SchemaSavedRecipe.countDocuments({ user_id: userId })
	])

	// A save whose recipe was deleted populates to null — drop it from the results
	// and remove the dangling record so it stops showing as an empty card.
	const orphans = saved.filter(s => !s.recipe).map(s => s._id)
	if (orphans.length) await SchemaSavedRecipe.deleteMany({ _id: { $in: orphans } })

	return {
		items: saved.filter(s => s.recipe).map(s => s.toJSON()),
		count
	}
}
