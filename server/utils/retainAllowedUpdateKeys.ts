export const retainAllowedUpdateKeys = <T extends object>(obj: T, allowed: (keyof T)[]) => {
	const allow = new Set(allowed as string[])

	for (const key of Object.keys(obj)) {
		if (!allow.has(key)) delete (obj as Record<string, unknown>)[key]
	}
}
