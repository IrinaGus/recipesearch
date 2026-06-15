import dns from 'node:dns'
import mongoose from 'mongoose'

export default defineNitroPlugin(async () => {
	const { mongodbUri } = useRuntimeConfig()

	if (!mongodbUri) {
		console.warn('[mongoose] NUXT_MONGODB_URI is not set — database features disabled')
		return
	}

	// Node's c-ares resolver can't reach some loopback/VPN DNS stubs (ECONNREFUSED on SRV/TXT),
	// which breaks mongodb+srv:// lookups even when the OS resolver works. Force public DNS.
	dns.setServers(['8.8.8.8', '1.1.1.1'])

	try {
		await mongoose.connect(mongodbUri)
		console.log('[mongoose] connected')
	} catch (e) {
		console.error('[mongoose] connection error:', e)
	}
})
