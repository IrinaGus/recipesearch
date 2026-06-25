// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',
	devtools: { enabled: true },

	modules: [
		'@anweb/nuxt-ancore',
		'@nuxt/icon',
		'@nuxt/fonts',
		'@nuxt/image'
	],

	css: ['~/assets/css/main.css'],

	image: {
		domains: ['loremflickr.com', 'live.staticflickr.com', 'picsum.photos', 'fastly.picsum.photos']
	},

	nitro: {
		imports: {
			dirs: [
				'server/schemas',
				'server/services/auth',
				'server/services/recipe',
				'server/services/saved',
				'server/services/search',
				'server/services/upload'
			]
		}
	},

	vite: {
		// Allow Cloudflare quick-tunnel hosts (*.trycloudflare.com) so the dev server
		// doesn't reject tunnelled requests with "Blocked request. This host is not allowed."
		server: {
			allowedHosts: ['.trycloudflare.com']
		}
	},

	app: {
		pageTransition: { name: 'page', mode: 'out-in' },
		head: {
			title: 'Menu Finder',
			htmlAttrs: { lang: 'en' },
			meta: [
				{ charset: 'utf-8' },
				{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
				{ name: 'description', content: 'Search recipes, save your favourites, and share your own.' }
			],
			link: [
				{ rel: 'icon', type: 'image/png', href: '/favicon.png' },
				{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
				{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
			]
		}
	},

	ancore: {
		api: '~/ancore/customApi',
		i18n: {
			cookie: 'rs_lang',
			fallbackLng: 'en',
			supportedLngs: ['en', 'ru'],
			resources: {
				en: { translation: '~~/locales/en.json' },
				ru: { translation: '~~/locales/ru.json' }
			}
		}
	},

	runtimeConfig: {
		mongodbUri: '',
		jwtSecret: '',
		meiliHost: '',
		meiliKey: '',
		public: {}
	},

	fonts: {
		families: [
			{ name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
			{ name: 'Playfair Display', provider: 'google', weights: [500, 600, 700] }
		]
	}
})
