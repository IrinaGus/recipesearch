import mongoose, { Schema, type InferRawDocType, type HydratedDocument } from 'mongoose'
import type { TRecipe } from '#shared/types'

// TYPES
const ingredientSchema = new Schema({
	name: { type: String, default: '' },
	weight: { type: String, default: '' }
}, { _id: false })

const schemaDefinition = {
	title: { type: String, required: true },
	description: { type: String, default: '' },
	ingredients: { type: [ingredientSchema], default: [] },
	steps: { type: [String], default: [] },
	photos: { type: [String], default: [] },
	servings: { type: Number, default: 0 },
	cook_time: { type: Number, default: 0 },
	author_id: { type: Schema.Types.ObjectId, ref: 'user', required: true },
	author_name: { type: String, default: '' }
} as const
type TDoc = InferRawDocType<typeof schemaDefinition> & {
	id: string
	created_at: Date
	updated_at: Date
}
export type TSchemaRecipe = Omit<HydratedDocument<TDoc>, 'toObject' | 'toJSON'> & {
	toObject(options?: mongoose.ToObjectOptions): TDoc
	toJSON(options?: mongoose.ToObjectOptions): TRecipe
}
type TModel = mongoose.Model<TDoc, {}, {}, {}, TSchemaRecipe>

// SCHEMA
const schema = new Schema<TDoc, TModel>({
	...schemaDefinition,
	ingredients: { type: [ingredientSchema], default: [] },
	steps: { type: [String], default: [] },
	photos: { type: [String], default: [] }
}, {
	id: true,
	versionKey: false,
	timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
	toJSON: {
		virtuals: true,
		transform: (doc, ret: TDoc & { _id: mongoose.Types.ObjectId, author_id: mongoose.Types.ObjectId }) => {
			const { _id, author_id, ...rest } = ret
			return { ...rest, author_id: author_id?.toString() }
		}
	}
})

// MODEL
export const SchemaRecipe: TModel = mongoose.models.recipe || mongoose.model('recipe', schema)
export default SchemaRecipe
