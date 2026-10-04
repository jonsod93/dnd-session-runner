// Shared Notion + POI blob logic for api/sync-notion.js and api/seed-notion.js.
// Lives in _lib so Vercel does not deploy it as its own function.
import { put, list } from '@vercel/blob'
import {
  extractPageProps,
  blocksToPreview,
  blocksToStructured,
  flattenBlocks,
} from '../../src/utils/notionCore.js'

const BLOB_PATH = 'pois.json'
const NOTION_API = 'https://api.notion.com'
const NOTION_VERSION = '2022-06-28'

// ── POI blob helpers (same pattern as api/pois.js) ──

export async function readBlob() {
  const { blobs } = await list({ prefix: BLOB_PATH })
  if (blobs.length === 0) return null
  const response = await fetch(blobs[0].url)
  return response.json()
}

export async function writeBlob(data) {
  await put(BLOB_PATH, JSON.stringify(data), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
  })
}

// ── Notion API fetchers ──

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function notionFetchRaw(path, options = {}) {
  const res = await fetch(`${NOTION_API}/${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  return res
}

export async function notionFetchWithRetry(path, options = {}, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await notionFetchRaw(path, options)
    if (res.status === 429 && attempt < retries) {
      const retryAfter = parseInt(res.headers.get('retry-after') || '1', 10)
      await sleep(retryAfter * 1000)
      continue
    }
    return res
  }
}

async function fetchPageBlocks(blockId) {
  const res = await notionFetchWithRetry(`v1/blocks/${blockId}/children?page_size=100`)
  if (!res.ok) throw new Error(`Notion blocks ${blockId} returned ${res.status}`)
  const data = await res.json()
  return data.results ?? []
}

export async function fetchNotionCache(pageId) {
  const propsRes = await notionFetchWithRetry(`v1/pages/${pageId}`)

  if (!propsRes.ok) {
    const status = propsRes.status
    if (status === 404) {
      return { title: '', blurb: '', types: [], tags: [], content: '', fullBlocks: [], lastSynced: new Date().toISOString(), notFound: true }
    }
    throw new Error(`Notion page ${pageId} returned ${status}`)
  }

  const props = extractPageProps(await propsRes.json())

  // Fetch top-level blocks, then recursively expand children
  const topBlocks = await fetchPageBlocks(pageId)
  const allBlocks = await flattenBlocks(topBlocks, 3, fetchPageBlocks)
  const content = blocksToPreview(allBlocks)
  const fullBlocks = blocksToStructured(allBlocks)

  return {
    title: props.title,
    blurb: props.blurb,
    types: props.types,
    tags: props.tags,
    content,
    fullBlocks,
    cacheVersion: 2,
    lastSynced: new Date().toISOString(),
  }
}
