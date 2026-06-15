import mongoose, { Schema, type InferRawDocType, type HydratedDocument } from 'mongoose'
import type { TUser } from '#shared/types'

// TYPES
const schemaDefinition = {
	name: { type: String, required: true },
	email: { type: String, required: true, unique: true, lowercase: true, trim: true },
	password: { type: String, required: true }
} as const
type TDoc = InferRawDocType<typeof schemaDefinition> & {
	id: string
	created_at: Date
	updated_at: Date
}
export type TSchemaUser = Omit<HydratedDocument<TDoc>, 'toObject' | 'toJSON'> & {
	toObject(options?: mongoose.ToObjectOptions): TDoc
	toJSON(options?: mongoose.ToObjectOptions): TUser
}
type TModel = mongoose.Model<TDoc, {}, {}, {}, TSchemaUser>

// SCHEMA
const schema = new Schema<TDoc, TModel>({
	...schemaDefinition
}, {
	id: true,
	versionKey: false,
	timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
	toJSON: {
		virtuals: true,
		transform: (doc, ret: TDoc & { _id: mongoose.Types.ObjectId, password: string }) => {
			const { _id, password, ...rest } = ret
			return { ...rest }
		}
	}
})

// MODEL
export const SchemaUser: TModel = mongoose.models.user || mongoose.model('user', schema)
export default SchemaUser
