export type TUser = {
	id: string
	name: string
	email: string
	created_at: Date
	updated_at: Date
}

export type TAuthResult = {
	user: TUser
	token: string
}
