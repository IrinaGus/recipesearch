import mongoose, { Schema, type InferRawDocType, type HydratedDocument } from 'mongoose'
import type { TRecipe, TSavedRecipe } from '#shared/types'

// TYPES
const schemaDefinition = {
	user_id: { type: Schema.Types.ObjectId, ref: 'user', required: true },
	recipe_id: { type: Schema.Types.ObjectId, ref: 'recipe', required: true },
	notes: { type: String, default: '' }
} as const
type TDoc = InferRawDocType<typeof schemaDefinition> & {
	id: string
	created_at: Date
	updated_at: Date
}
type TVirtuals = {
	recipe?: TRecipe
}
export type TSchemaSavedRecipe = Omit<HydratedDocument<TDoc>, 'toObject' | 'toJSON'> & TVirtuals & {
	toObject(options?: mongoose.ToObjectOptions): TDoc
	toJSON(options?: mongoose.ToObjectOptions): TSavedRecipe
}
type TModel = mongoose.Model<TDoc, {}, {}, TVirtuals, TSchemaSavedRecipe>

// SCHEMA
const schema = new Schema<TDoc, TModel, {}, {}, TVirtuals>({
	...schemaDefinition
}, {
	id: true,
	versionKey: false,
	timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
	toJSON: {
		virtuals: true,
		transform: (doc, ret: TDoc & TVirtuals & { _id: mongoose.Types.ObjectId, user_id: mongoose.Types.ObjectId, recipe_id: mongoose.Types.ObjectId }) => {
			const { _id, user_id, recipe_id, ...rest } = ret
			return { ...rest, user_id: user_id?.toString(), recipe_id: recipe_id?.toString() }
		}
	}
})

// VIRTUALS
schema.virtual('recipe', {
	ref: 'recipe',
	localField: 'recipe_id',
	foreignField: '_id',
	justOne: true
})

// INDEXES
schema.index({ user_id: 1, recipe_id: 1 }, { unique: true })

// MODEL
export const SchemaSavedRecipe: TModel = mongoose.models.savedRecipe || mongoose.model('savedRecipe', schema)
export default SchemaSavedRecipe
