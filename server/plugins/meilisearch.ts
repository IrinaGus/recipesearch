export default defineNitroPlugin(async () => {
	const { meiliHost } = useRuntimeConfig()

	if (!meiliHost) {
		console.warn('[meili] NUXT_MEILI_HOST is not set — search disabled')
		return
	}

	try {
		await ensureRecipesIndex()
		console.log('[meili] recipes index ready')
	} catch (e) {
		console.error('[meili] index setup failed:', e)
	}
})
