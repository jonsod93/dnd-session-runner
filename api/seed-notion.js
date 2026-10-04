import { readBlob, writeBlob, fetchNotionCache } from './_lib/notionCache.js'

const BATCH_SIZE = 3
const MAX_PER_CALL = 5

// Vercel Hobby allows up to 60s with this config
export const config = { maxDuration: 60 }

// ── Auth ──

function checkAuth(req) {
  const authHeader = req.headers['authorization'] || ''
  if (process.env.API_SECRET && authHeader === `Bearer ${process.env.API_SECRET}`) return true
  return false
}

// ── Handler ──
// Call repeatedly to seed all POIs. Each call processes up to MAX_PER_CALL
// un-cached POIs. Returns { remaining } so you know when it's done.
//
// Usage: curl -H "Authorization: Bearer $SECRET" .../api/seed-notion
// Keep calling until remaining === 0.

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if (!process.env.NOTION_API_KEY) {
    return res.status(500).json({ error: 'NOTION_API_KEY not configured' })
  }

  try {
    const pois = (await readBlob()) ?? []
    const unseeded = pois.filter((p) => p.notionPageId && (!p.notionCache || p.notionCache.cacheVersion !== 2))
    const toProcess = unseeded.slice(0, MAX_PER_CALL)

    if (toProcess.length === 0) {
      return res.status(200).json({
        message: 'All POIs are seeded',
        remaining: 0,
        total: pois.length,
        cached: pois.filter((p) => p.notionCache).length,
      })
    }

    const results = { updated: 0, failed: 0, errors: [] }

    for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
      const batch = toProcess.slice(i, i + BATCH_SIZE)
      const settled = await Promise.allSettled(
        batch.map(async (poi) => {
          const cached = await fetchNotionCache(poi.notionPageId)
          poi.notionCache = cached
        })
      )
      settled.forEach((result, idx) => {
        if (result.status === 'fulfilled') {
          results.updated++
        } else {
          const poi = batch[idx]
          console.error(`[seed-notion] Failed "${poi.name}":`, result.reason?.message)
          results.failed++
          results.errors.push({ name: poi.name, error: result.reason?.message })
        }
      })
    }

    await writeBlob(pois)

    const remaining = unseeded.length - results.updated
    console.log(`[seed-notion] Seeded ${results.updated}, failed ${results.failed}, remaining ${remaining}`)

    return res.status(200).json({
      ...results,
      remaining,
      total: pois.length,
      cached: pois.filter((p) => p.notionCache).length,
    })
  } catch (err) {
    console.error('[seed-notion] Fatal error:', err.message)
    return res.status(500).json({ error: err.message })
  }
}
