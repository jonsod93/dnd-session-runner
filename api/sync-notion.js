import { readBlob, writeBlob, notionFetchWithRetry, fetchNotionCache } from './_lib/notionCache.js'
import { LOCATIONS_DB_ID } from '../src/utils/notionCore.js'

// Vercel Hobby allows up to 60s with this config
export const config = { maxDuration: 60 }

// ── Auth ──

function checkAuth(req) {
  const authHeader = req.headers['authorization'] || ''
  if (process.env.CRON_SECRET && authHeader === `Bearer ${process.env.CRON_SECRET}`) return true
  if (process.env.API_SECRET && authHeader === `Bearer ${process.env.API_SECRET}`) return true
  return false
}

// ── Handler (incremental sync) ──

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
    const poiByNotionId = new Map()
    for (const poi of pois) {
      if (poi.notionPageId) poiByNotionId.set(poi.notionPageId, poi)
    }

    if (poiByNotionId.size === 0) {
      return res.status(200).json({ updated: 0, message: 'No POIs with Notion pages' })
    }

    // Find the oldest lastSynced across all cached POIs (fallback: 24h ago)
    let sinceDate = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString()
    for (const poi of poiByNotionId.values()) {
      if (poi.notionCache?.lastSynced && poi.notionCache.lastSynced < sinceDate) {
        sinceDate = poi.notionCache.lastSynced
      }
    }

    // Query Notion Locations database for pages edited after sinceDate
    const queryRes = await notionFetchWithRetry(`v1/databases/${LOCATIONS_DB_ID}/query`, {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          timestamp: 'last_edited_time',
          last_edited_time: { after: sinceDate },
        },
        page_size: 100,
      }),
    })

    if (!queryRes.ok) {
      throw new Error(`Notion database query failed: ${queryRes.status}`)
    }

    const queryData = await queryRes.json()
    const changedPages = queryData.results ?? []

    // Filter to only pages that match our POIs
    const toUpdate = changedPages.filter((page) => poiByNotionId.has(page.id))
    const results = { updated: 0, failed: 0, checked: changedPages.length, total: poiByNotionId.size, errors: [] }

    // Process changed POIs in batches of 3
    const BATCH_SIZE = 3
    for (let i = 0; i < toUpdate.length; i += BATCH_SIZE) {
      const batch = toUpdate.slice(i, i + BATCH_SIZE)
      const settled = await Promise.allSettled(
        batch.map(async (page) => {
          const poi = poiByNotionId.get(page.id)
          const cached = await fetchNotionCache(page.id)
          poi.notionCache = cached
        })
      )
      settled.forEach((result, idx) => {
        if (result.status === 'fulfilled') {
          results.updated++
        } else {
          const page = batch[idx]
          const poi = poiByNotionId.get(page.id)
          console.error(`[sync-notion] Failed "${poi.name}":`, result.reason?.message)
          results.failed++
          results.errors.push({ name: poi.name, error: result.reason?.message })
        }
      })
    }

    if (results.updated > 0) {
      await writeBlob(pois)
    }

    console.log(`[sync-notion] Done: ${results.checked} changed in Notion, ${results.updated} POIs updated, ${results.failed} failed`)
    return res.status(200).json(results)
  } catch (err) {
    console.error('[sync-notion] Fatal error:', err.message)
    return res.status(500).json({ error: err.message })
  }
}
