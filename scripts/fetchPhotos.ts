// Downloads real per-dish photos from Wikimedia Commons into public/seed.
// Reads the catalog (scripts/dishes.ts) and saves <slug>-1.jpg / <slug>-2.jpg.
// Idempotent: existing files are skipped, so re-runs only fetch what is missing.
//
//   node --experimental-strip-types scripts/fetchPhotos.ts
//
// Env: PHOTOS_PER (default 2), PHOTO_WIDTH (default 640), FORCE=1 (re-download),
//      LIMIT=N (only first N dishes — handy for a quick smoke test).

import dns from 'node:dns'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { dishes } from './dishes.ts'

// Same DNS workaround as the seed/reindex scripts — some networks can't resolve
// external hosts through the local stub via Node's default resolver.
dns.setServers(['8.8.8.8', '1.1.1.1'])

const UA = 'MenuFinderSeed/1.0 (recipe demo seed; incusha@gmail.com)'
const DIR = join(process.cwd(), 'public', 'seed')
const PER = Number(process.env.PHOTOS_PER || 2)
const WIDTH = Number(process.env.PHOTO_WIDTH || 640)
const FORCE = process.env.FORCE === '1'
const LIMIT = Number(process.env.LIMIT || 0)

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

mkdirSync(DIR, { recursive: true })

const fetchJson = async (url: string) => {
	for (let attempt = 1; attempt <= 4; attempt++) {
		try {
			const res = await fetch(url, { headers: { 'User-Agent': UA } })
			if (res.status === 429) { await sleep(8000 * attempt); continue }
			if (!res.ok) throw new Error('HTTP ' + res.status)
			return await res.json()
		} catch (e) {
			if (attempt === 4) throw e
			await sleep(3000 * attempt)
		}
	}
}

const download = async (url: string, dest: string) => {
	for (let attempt = 1; attempt <= 4; attempt++) {
		try {
			const res = await fetch(url, { headers: { 'User-Agent': UA } })
			if (res.status === 429) { await sleep(8000 * attempt); continue }
			if (!res.ok) throw new Error('HTTP ' + res.status)
			const buf = Buffer.from(await res.arrayBuffer())
			if (buf.length < 1500) throw new Error('suspiciously small')
			writeFileSync(dest, buf)
			return true
		} catch {
			if (attempt === 4) return false
			await sleep(3000 * attempt)
		}
	}
	return false
}

// returns up to a handful of 640px thumbnail URLs relevant to the search term
const candidates = async (term: string): Promise<string[]> => {
	const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json`
		+ `&generator=search&gsrsearch=${encodeURIComponent(term)}&gsrnamespace=6&gsrlimit=12`
		+ `&prop=imageinfo&iiprop=url|mime&iiurlwidth=${WIDTH}`
	const data = await fetchJson(url)
	const pages = data?.query?.pages
	if (!pages) return []
	return (Object.values(pages) as { index: number, imageinfo?: { mime: string, thumburl: string }[] }[])
		.sort((a, b) => a.index - b.index)
		.map(p => p.imageinfo?.[0])
		.filter((ii): ii is { mime: string, thumburl: string } =>
			!!ii && (ii.mime === 'image/jpeg' || ii.mime === 'image/png') && !!ii.thumburl)
		.map(ii => ii.thumburl)
}

const run = async () => {
	const list = LIMIT ? dishes.slice(0, LIMIT) : dishes
	let done = 0
	const failed: string[] = []

	for (const d of list) {
		const targets = Array.from({ length: PER }, (_, i) => join(DIR, `${d.slug}-${i + 1}.jpg`))
		if (!FORCE && targets.every(t => existsSync(t))) {
			done++
			continue
		}

		let urls: string[] = []
		try { urls = await candidates(d.search) } catch { urls = [] }
		await sleep(1200) // be polite to the Commons API

		let got = 0
		for (let i = 0; i < PER; i++) {
			const dest = targets[i]!
			if (!FORCE && existsSync(dest)) { got++; continue }
			const url = urls[i]
			if (!url) continue
			if (await download(url, dest)) got++
			await sleep(500)
		}

		if (got >= PER) done++
		else failed.push(`${d.slug} (${d.search}) — ${got}/${PER}`)
		console.log(`[${done + failed.length}/${list.length}] ${d.slug}: ${got}/${PER}`)
	}

	console.log(`\n[fetchPhotos] ok=${done} incomplete=${failed.length}`)
	if (failed.length) console.log('[fetchPhotos] need attention:\n' + failed.join('\n'))
	process.exit(0)
}

run().catch(e => { console.error(e); process.exit(1) })
