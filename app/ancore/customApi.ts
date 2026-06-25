// ancore (useAnData / useAnList) loads its fetch wrapper from here (see nuxt.config `ancore.api`).
// Single source of truth lives in utils/api.ts — re-export it so there is only one impl.
export { api } from '~/utils/api'