# CLAUDE.md — Project Conventions

## Stack

Nuxt 4 (Vue 3 Composition API, Nitro server, TypeScript).
Modules: `@anweb/nuxt-ancore`, `@nuxt/icon`, `@nuxt/image`, `@nuxt/fonts`, `@nuxt/content`, `@nuxt/scripts`.
DB: MongoDB (Mongoose). Auth: JWT + Firebase. Storage: AWS S3. Email: Postmark. AI: OpenAI, Google Vision.

## Project Structure

```
app/              # Frontend (pages, components, composables, utils, layouts, middleware, plugins, assets)
server/           # Backend (api, services, schemas, middleware, plugins, tasks, utils, types)
shared/           # Shared types and utils (types/, utils/)
locales/          # Global i18n translations
content/          # Markdown content pages
public/           # Static files
scripts/          # Build/utility scripts
```

---

## Code Style

### General

- **Indentation**: tabs (not spaces)
- **SFC root indent**: content inside `<script>`, `<template>`, `<style>` always starts with one tab
- **Trailing whitespace**: not allowed
- **Trailing newline at EOF**: NO — files end without a trailing empty line
- **Quotes**: single quotes `'`
- **Semicolons**: none
- **Language**: TypeScript everywhere (`lang="ts"` in Vue SFC)
- **Never use `as any`** — fix types properly instead of silencing the compiler

### Naming

| Entity | Convention | Example |
|---|---|---|
| Variables, refs, computed | camelCase | `searchTimer`, `refInput` |
| Functions, methods | camelCase | `getActive()`, `setFocus()` |
| Composables | camelCase with `use` prefix | `useAuth()`, `useMenu()` |
| Components (files & usage) | PascalCase | `PagesHomeMenuItem`, `UIInput` |
| Pages (files) | kebab-case | `index.vue`, `gallery.vue` |
| Types / Interfaces | `T` prefix + PascalCase | `TMenu`, `TUser`, `TProps` |
| Schema types | `TSchema` prefix | `TSchemaMenu`, `TSchemaUser` |
| API params/response | `TParams`, `TResponse` | per endpoint file |
| CSS variables (global, in `:root`) | PascalCase | `--Color-Red`, `--Font-H3`, `--Font-Jp` |
| CSS variables (local, in component) | lowercase / kebab-case | `--left`, `--offset` |
| Utility CSS classes | leading `-` | `.-flex`, `.-cur`, `.-ellipsis` |
| Block-level CSS classes | leading `--` | `.--card`, `.--roundIcon` |
| BEM elements (scoped) | `__` separator | `.item__title`, `.input__box` |
| State modifiers (scoped) | leading `-` | `.-error`, `.-disabled` |
| Buttons | `button-{color}` | `.button-black`, `.button-yellow` |

### Loading state variable

Use a single state ref named `loading` for any in-flight async operation in a component (creating, saving, deleting, etc.). Don't invent per-action names like `creating`, `savingName`, `deleting` — they fragment state and obscure the intent. Operations in the same component are usually mutually exclusive (or should be guarded by the same flag), so one `loading` is enough.

If a component receives `loading` via `props.loading`, the local `loading` ref may shadow it — that's fine, they describe the same concept. Do not rename the local one to avoid the collision.

When you see an existing variable like `creating`, `saving`, `submitting` in code you're editing, rename it to `loading`. If you're tempted to introduce a differently-named flag, stop and use `loading` instead.

### Two blank lines between logical blocks

Always leave **2 empty lines** between major sections inside `<script setup>`. One blank line between items within a section. **Do NOT add section comments for simple single-statement blocks** like `defineEmits`, `defineProps`, `defineExpose` — only add comments for multi-line sections with logic (USE, DATA, METHODS, COMPUTED, etc.). Example:

```vue
<script setup lang="ts">
import { useDateFormat } from '@vueuse/core'


const translate = {
	en: {
		Title: 'Title'
	}
}


// TYPES
interface TProps {
	title?: string
}


const emit = defineEmits(['update:modelValue', 'change'])


const props = withDefaults(defineProps<TProps>(), {
	title: ''
})


// USE
const { t } = useAnI18n(translate)
const route = useRoute()
const Auth = useAuth()


// DATA
const refInput = ref<HTMLInputElement>()
const loading = ref(false)


// METHODS
const save = () => { ... }


// COMPUTED
const isValid = computed(() => ...)


// EVENTS
onMounted(() => { ... })


// INIT
await asyncInit(list.init)


// WATCHES
watch(() => props.modelValue, () => { ... })


defineExpose({ ... })
</script>
```

---

## Script Setup Block Order

Strict order inside `<script setup lang="ts">`:

1. **Imports** — external packages, types
2. **TRANSLATE** — inline translation object `const translate = { en: { ... } }`
3. **TYPES** — local interfaces (`interface TProps { ... }`)
4. **Emits** — `defineEmits` (no section comment needed)
5. **Props** — `defineProps`, `withDefaults` (no section comment needed)
6. **USE** — composables (ancore first, then vueuse, vue, nuxt, nitro, local)
7. **DATA** — `ref()`, `reactive()`, state variables
8. **METHODS** — functions
9. **COMPUTED** — `computed()`
10. **EVENTS** — `onMounted()`, `onUnmounted()`, lifecycle hooks
11. **INIT** — `asyncInit()`, initial data loading
12. **WATCHES** — `watch()`, `watchEffect()`
13. **defineExpose()** — exposed API (no section comment needed)

### Import Priority (within USE block)

1. `@anweb/nuxt-ancore` composables (`useAnI18n`, `useAnDialogs`)
2. `@vueuse/*` composables
3. Vue / Nuxt built-ins (`useRoute`, `ref`, `computed`, `onMounted`)
4. Local project composables (`useAuth`, `useMenu`, `useUsers`)

---

## Composables (ancore module)

### useAnData — single resource

```ts
const data = useAnData<TMenu>({
	request: '/api/menu/:id',
	params: { id }
})
await asyncInit(data.init)
// data.data, data.loading, data.error, data.set(), data.refresh()
```

### useAnList — paginated list with infinite scroll

```ts
const list = useAnList<TMenu, Partial<TListFilter>>({
	request: '/api/menu',
	filter: { limit: 20 }
})
await asyncInit(list.init)
list.infiniteScroll()
// list.items, list.count, list.loading, list.status, list.filter
```

### useAnForm — form with validation and history

```ts
const form = useAnForm<TForm>({
	email: {
		default: '',
		rules: [{ type: 'email', required: true, message: t('EnterYourEmail') }]
	}
})

const valid = await form.validator.check()
if (!valid.pass) return

// form.state.value — reactive form data
// form.diff — only changed fields
// form.validator.errors.value — field error messages
// form.history.isChanged — has unsaved changes
// form.history.commit() — mark saved
// form.history.reset() — revert to last commit
// form.merge(data) — merge external data into form
```

### useAnI18n — translations

```ts
// With local translations
const translate = {
	en: {
		Save: 'Save',
		Cancel: 'Cancel'
	}
}
const { t } = useAnI18n(translate)

// Without local translations (global only)
const { t } = useAnI18n()
```

---

## Translations (i18n)

- **Global** translations: `locales/en.json` — shared across multiple components
- **Local** translations: `const translate = { en: { ... } }` inside component — component-specific
- **Rule**: if a key is used in 2+ components → move to global `locales/en.json`
- **Never** duplicate translations across components — extract to global
- Global keys can be used without passing `translate` to `useAnI18n()`

---

## Vue Templates

- Props accessed via `props.modelValue` (not destructured)
- Dynamic classes: `:class="{ '-error': props.error }"`
- Events: `@click="method"`, `@input="input"`, `@keydown.enter`
- `v-for` key: unique, template-based `:key="\`prefix${index}\`"`
- Self-closing tags for components without content: `<UIInput />`
- Utility + scoped class combo: `<div class="item --card -flex -flex__yCenter">`
- **Auto-imported component names collapse repeated path segments**: Nuxt de-duplicates adjacent repeated dir/file names. `components/Pages/Menu/Menu.vue` → `<PagesMenu>` (not `<PagesMenuMenu>`). Same for `Pages/Partner/Restaurants/Menu/Menu.vue` → `<PagesPartnerRestaurantsMenu>`. Before writing a tag, check if the last directory matches the filename — if so, write only one of them.

---

## Styles

- `<style scoped>` — always scoped unless explicitly global
- CSS nesting — always use `&` for nesting. Inside a selector nest **only**: state modifiers (`&.-active`, `&.-disabled`), pseudo-classes/elements (`&:hover`, `&::before`), media queries (`@media`), and in rare cases child element styles (but always with full class: `& .card__avatar`, never `&__avatar`)
- **Flat class structure** — each BEM-level class is a separate top-level selector, no `&__` nesting:

```css
.card { ... }

.card__avatar { ... }

.card__content { ... }

.card__content__text { ... }
```

Nesting is only for modifiers, pseudo, media, and rare child overrides:

```css
.card {
	&.-active { ... }

	&:hover { ... }

	@media (width < 768px) { ... }

	& .card__avatar { ... }   /* rare: child override */
}
```

- Media breakpoint: `768px` (`width < 768px` for mobile, `width >= 768px` for desktop)
- Viewport units (`vw`) on mobile, `px` on desktop
- CSS variables for colors and fonts (see `assets/css/main.css`)

---

## Server API

**Important**: if the task does not require server-side logic, do NOT start/touch the server. Work only on the client side.

### Route file naming

`server/api/[resource]/[nested]/index.[method].ts` or `[name].[method].ts`

Examples:
- `server/api/menu/visited.get.ts` → `GET /api/menu`
- `server/api/menu/index.post.ts` → `POST /api/menu`
- `server/api/menu/[id]/index.put.ts` → `PUT /api/menu/:id`
- `server/api/users/me.get.ts` → `GET /api/users/me`

### Handler pattern

Route handlers must be thin — only auth, param extraction, validation, and delegation to services. Business logic belongs in services, never in routes.

**Database access in routes:**
- ✅ **Allowed**: simple reads — `Schema.findById(id)` or `Schema.findOne({ field })` with a single direct filter, optionally followed by `.populate(...)` and `.toJSON()`. Used to load a resource for authorization checks or to return it as-is.
- ❌ **Not allowed**: any `create`, `insert`, `save`, `update*`, `delete*`, `findOneAndUpdate`, `findOneAndDelete`, `findByIdAndUpdate`, `findByIdAndDelete`, aggregations, multi-step queries, or queries with non-trivial filters/joins. All writes and complex reads must go through a service.

```ts
export default defineEventHandler(async (event): Promise<TResponse> => {
	// 1. Auth
	const user = await isAuthGetUser(event)

	// 2. Extract params
	const params: TParams = getQuery(event) // or readBody(event)
	const id = getRouterParam(event, 'id')

	// 3. Validate
	if (!id) throw returnError(400)

	// 4. Authorize
	if (resource.user_id.toString() !== user.id) throw returnError(403)

	// 5. Whitelist fields
	retainAllowedUpdateKeys<TParams>(params, ['field1', 'field2'])

	// 6. Delegate to service
	return await serviceFunction(params)
})
```

### Error handling

```ts
throw returnError(400)  // Bad request
throw returnError(401)  // Unauthorized
throw returnError(403)  // Forbidden
throw returnError(404)  // Not found
throw returnError(503)  // Service unavailable
```

---

## Shared Types

### Organization

```
shared/types/
  index.ts         # barrel export
  menu.ts          # TMenu, TMenuCategory, TMenuItem
  user.ts          # TUser, TUserStatus
  dish.ts          # TDish
  ...
shared/types/api/
  menu/visited.get.ts   # { TParams, TResponse } per endpoint
  users/me.put.ts
  ...
```

**API type files** (`shared/types/api/`) do NOT have auto-import — always use explicit `import` for shared types (e.g. `import type { TPartner } from '#shared/types'`). Prefer deriving params from shared types (`Pick`, `Omit`) instead of duplicating fields.

### Schema files

```
server/schemas/
  Menu.ts          # TSchemaMenu + Mongoose schema + model
  User.ts          # TSchemaUser + schema + model
  ...
```

**Schema-first approach** — types are inferred from the schema definition, never hardcoded manually.

#### File structure

1. **Imports** — `mongoose`, `Schema`, `InferRawDocType`, `HydratedDocument`
2. **TYPES** — `schemaDefinition` with `as const`, `TDoc`, `TVirtuals`, `TSchema[Entity]`, `TModel`
3. **SCHEMA** — `new Schema<TDoc, TModel, {}, {}, TVirtuals>({...schemaDefinition}, { ... })`
4. **VIRTUALS** — `schema.virtual(...)` (optional)
5. **INDEXES** — `schema.index(...)` (optional)
6. **HOOKS** — `schema.pre(...)`, `schema.post(...)` (optional)
7. **MODEL** — `const Model: TModel = mongoose.models.name || mongoose.model('name', schema)`

#### Type definitions pattern

```ts
import mongoose, { Schema, type InferRawDocType, type HydratedDocument } from 'mongoose'

// TYPES
const schemaDefinition = {
	name: { type: String, required: true },
	status: { type: String, default: 'active' },
	ref_id: { type: Schema.Types.ObjectId, ref: 'other' }
} as const
type TDoc = InferRawDocType<typeof schemaDefinition> & {
	id: string
	updated_at: Date
}
type TVirtuals = {
	other?: TSchemaOther
}
export type TSchemaEntity = Omit<HydratedDocument<TDoc>, 'toObject' | 'toJSON'> & TVirtuals & {
	toObject(options?: mongoose.ToObjectOptions): TDoc
	toJSON(options?: mongoose.ToObjectOptions): TEntity
}
type TModel = mongoose.Model<TDoc, {}, {}, TVirtuals, TSchemaEntity>

// SCHEMA
const schema = new Schema<TDoc, TModel, {}, {}, TVirtuals>({
	...schemaDefinition,
	// override fields with default: [] to avoid readonly conflict from as const
}, {
	id: true,
	versionKey: false,
	timestamps: { createdAt: false, updatedAt: 'updated_at' },
	toJSON: {
		virtuals: true,
		transform: (doc, ret, options) => {
			const { _id, ref_id, ...rest } = ret
			return { ...rest }
		}
	}
})

// VIRTUALS
schema.virtual('other', {
	ref: 'other',
	localField: 'ref_id',
	foreignField: '_id',
	justOne: true
})

// MODEL
const EntityModel: TModel = mongoose.models.entity || mongoose.model('entity', schema)
export default EntityModel
```

#### Key rules

- **`as const`** on `schemaDefinition` — prevents type widening, enables `InferRawDocType`
- **`InferRawDocType<typeof schemaDefinition>`** — infer doc type from schema, never hardcode
- **`Omit<HydratedDocument<TDoc>, 'toObject' | 'toJSON'>`** — remove original signatures so custom overrides are used
- **TVirtuals** — pass to Schema (5th generic), Model (4th generic), and merge via `& TVirtuals` on TSchema
- **No TVirtuals** — if no virtuals, omit TVirtuals type, use `Schema<TDoc, TModel>` and `Model<TDoc, {}, {}, {}, TSchema>`
- **Timestamps** — add to TDoc manually: `& { updated_at: Date }` (and `created_at: Date` if used)
- **Sub-schemas with `default: []`** — spread schemaDefinition and override the field without `readonly`:
  ```ts
  const schema = new Schema<TDoc, TModel>({
  	...schemaDefinition,
  	items: { type: [subSchema], default: [] }
  }, { ... })
  ```
- **`toJSON` transform with virtuals** — type `ret` explicitly: `ret: TDoc & TVirtuals`
- **Custom toJSON options** — extended in `server/types/mongoose.d.ts` via module augmentation

**Mongoose queries**: do NOT pass generic type parameters to query methods (`find`, `findById`, `findOne`, `create`, etc.). The model already knows its types.
```ts
// ✅ Correct
SchemaRestaurant.find({ _id: { $in: ids } })

// ❌ Wrong
SchemaRestaurant.find<TSchemaRestaurant>({ _id: { $in: ids } })
```

---

## Services

Business logic lives in `server/services/[domain]/`. Thin API handlers delegate to service functions.

```
server/services/
  menu/addMenu.ts, getMenuList.ts, ...
  auth/createTokens.ts, ...
  ai/analyzeMenu.ts, ...
```

Barrel exports: `server/services/menu/index.ts` → `export * from './addMenu'`

---

## WebSocket

Real-time updates via event bus + WebSocket:

```ts
// Server: send event
ws.send<TWSEventMenuAdded>('menuAdded', data, [user_id])

// Client: listen via event bus
const busMenuUpdated = useEventBus<Partial<TMenu>>('menu:updated')
busMenuUpdated.on(value => { ... })
```

---

## Middleware

### Client (app/middleware/)

- `auth.ts` — handles OAuth tokens from query params
- `client.ts` — requires access token, redirects to auth
- `admin.ts` — checks admin role
- `guest.ts` — public access

Usage in pages: `definePageMeta({ middleware: ['auth', 'client'] })`

### Server (server/middleware/)

- `user.ts` — extracts JWT from `access-token` header → `event.context.auth`
- `global.ts` — sets cache/no-store headers

---

## Key Utilities

| Utility | Location | Purpose |
|---|---|---|
| `api()` | `app/utils/api.ts` | Fetch wrapper with auto auth token injection |
| `returnError()` | `server/utils/returnError.ts` | Create HTTP errors |
| `retainAllowedUpdateKeys()` | `server/utils/` | Whitelist allowed update fields |
| `extractLimitSkip()` | `server/utils/` | Pagination with max 90 items |
| `isAuthGetUser()` | `server/utils/` | Get authenticated user or throw 401 |
| `asyncInit()` | ancore | Async composable initialization |

---

## Quick Reference

- Props: `defineProps<TProps>()` with `withDefaults()` when needed
- Emits: `defineEmits(['update:modelValue', 'change'])`
- v-model: `:modelValue` + `@update:modelValue`
- Pages are thin wrappers → delegate to `<PagesXxx />` components
- Component auto-import: no explicit `import` needed for components
- Icons: `<Icon name="memi:icon-name" />` (custom collection with `memi` prefix)
- Images: `<NuxtImg />` with `@nuxt/image`
- Pagination: max 90 items, default 30, validated by `extractLimitSkip()`