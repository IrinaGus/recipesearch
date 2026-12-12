# Menu Finder (RecipeSearch)

A full-stack bilingual (English / Russian) recipe app: search recipes by name or ingredient, save favourites with personal notes, and publish your own recipes with photos.

Built with **Nuxt 4, Vue 3, TypeScript, MongoDB and Meilisearch**, with strict end-to-end typing from the database through the API to the UI.

<!-- Screenshots: add 2–3 images to docs/ and uncomment
![Search](docs/search.png)
![Recipe page](docs/recipe.png)
![Personal cabinet](docs/cabinet.png)
-->

## Features

- **Bilingual full-text search.** Meilisearch indexes titles, ingredients and descriptions in both languages, with typo tolerance and relevance ranking.
- **Bilingual content model.** Each recipe stores its text per language (`i18n.en`, `i18n.ru`); the UI switches language on the fly.
- **Accounts.** Registration and login with bcrypt-hashed passwords and JWT access tokens; route middleware keeps guest-only and members-only pages apart.
- **Access control on the server.** Only a recipe's author can edit or delete it (checked in the API, not just hidden in the UI), and updates pass through an allowlist of editable fields.
- **Personal cabinet.** Saved recipes with your own notes, plus the recipes you have published.
- **Recipe editor.** Create, edit and delete recipes with ingredients, steps, cooking time, servings and photo uploads.
- **Search index kept in sync.** Creating, editing or deleting a recipe updates the Meilisearch index from the service layer, so search results always match the database.
- **Seed data.** A script fills the database with up to 1,000 demo recipes in both languages, with photos.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | Vue 3 (Composition API), Nuxt 4, TypeScript, i18next, custom UI kit (Button, Input, Textarea, Carousel, Lightbox, ConfirmDialog) |
| Backend | Nuxt server API (Nitro), Node.js, JWT (`jsonwebtoken`), `bcryptjs` |
| Data | MongoDB with Mongoose, Meilisearch |
| Tooling | Docker Compose (local MongoDB and Meilisearch), `@nuxt/image`, `@nuxt/fonts`, `@nuxt/icon` |

## Architecture

```
app/        Frontend: pages, components, composables (useAuth, useSaved, useToast…), route middleware
server/
  api/        Thin route handlers: parse the request, call a service, return the result
  services/   Business logic, grouped by domain: auth, recipe, saved, search, upload
  schemas/    Mongoose models: User, Recipe, SavedRecipe
  middleware/ Reads the JWT and attaches the current user to the request
  plugins/    Connects to MongoDB and prepares the Meilisearch index on startup
shared/     Types shared by client and server: one request/response type per API endpoint
scripts/    Seeding, search reindexing, data migration
locales/    UI translations (en, ru)
```

Each API endpoint has its request and response types in `shared/types/api/…`. The server handler and the frontend call use the same types, so a change on one side shows up as a type error on the other.

## Getting started

Requirements: Node.js 22.6+ and Docker.

```bash
# 1. Start MongoDB and Meilisearch
docker compose up -d

# 2. Configure the environment
cp .env.example .env    # then set NUXT_JWT_SECRET to a long random string

# 3. Install dependencies and fill the database with demo recipes
npm install
npm run seed

# 4. Run the app
npm run dev             # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NUXT_MONGODB_URI` | MongoDB connection string |
| `NUXT_JWT_SECRET` | Secret used to sign access tokens |
| `NUXT_MEILI_HOST` | Meilisearch URL |
| `NUXT_MEILI_KEY` | Meilisearch master key |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm run preview` | Production build and local preview |
| `npm run seed` | Create demo users and recipes (`SEED_COUNT`, `SEED_RESET=1` and other options are documented at the top of `scripts/seed.ts`) |
| `npm run reindex` | Rebuild the Meilisearch index from MongoDB |
| `npm run migrate` | One-off migration of older single-language recipes to the bilingual model |
| `npm run tunnel` | Share the local dev server through a temporary Cloudflare link |

## API overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Create an account |
| POST | `/api/auth/login` | — | Log in, receive a token |
| GET | `/api/users/me` | ✓ | Current user |
| GET | `/api/recipes?q=` | — | Search recipes (paginated) |
| GET | `/api/recipes/:id` | — | Recipe details |
| POST | `/api/recipes` | ✓ | Create a recipe |
| PUT / DELETE | `/api/recipes/:id` | ✓ (author) | Edit or delete own recipe |
| GET | `/api/recipes/mine` | ✓ | Recipes published by the current user |
| GET / POST | `/api/saved` | ✓ | List or add saved recipes |
| PUT / DELETE | `/api/saved/:recipeId` | ✓ | Update notes on a saved recipe, or remove it |
| POST | `/api/upload` | ✓ | Upload a recipe photo |

## Author

Irina Guseva · [LinkedIn](https://www.linkedin.com/in/irina-guseva-718b47306/)
