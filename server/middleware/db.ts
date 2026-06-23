import mongoose from 'mongoose'

export default defineEventHandler((event) => {
	if (!event.path.startsWith('/api/')) return

	// Only proceed when the connection is fully established (readyState 1).
	// Any other state (disconnected / connecting / disconnecting) means a query
	// would hang on the buffering timeout and surface as a generic 500 — fail
	// fast with a clear 503 instead.
	if (mongoose.connection.readyState === 1) return

	throw returnError(503, 'ServiceUnavailable')
})
