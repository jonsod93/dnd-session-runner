// Pure Notion helpers shared by the browser (notionUtils.js) and serverless
// functions (api/_lib/notionCache.js). Must not use browser or Vite-only APIs.

// Notion database IDs
export const LOCATIONS_DB_ID = '1372674d-44b5-812e-b947-ee4c1e09cfaa'
export const SESSIONS_DB_ID = '1372674d-44b5-8137-8898-f2d955405fd9'
export const PEOPLE_DB_ID = '1372674d-44b5-81a5-a374-c0ee38a5ca16'
export const ORGANIZATIONS_DB_ID = '1372674d-44b5-812d-9a5e-da895d041d0c'
export const WORLD_MASTER_ID = '1382674d44b580d788daf4515b74772f'
export const INGREDIENTS_DB_ID = '1b82674d-44b5-8029-adc7-ee083f2dc165'
export const TRADE_ITEMS_DB_ID = '3312674d-44b5-80bf-bb57-cea20b6fc2f5'
export const ECONOMY_DB_ID = '1372674d-44b5-8162-8a92-cb056b34e6ae'

// Extract plain text from Notion rich_text array
export function richTextToPlain(richText) {
  if (!richText) return ''
  return richText.map((t) => t.plain_text ?? t.text?.content ?? '').join('')
}

// Extract a preview string from Notion page blocks (plain text, for tooltips)
export function blocksToPreview(blocks, maxLength = 400) {
  const lines = []
  for (const block of blocks) {
    if (lines.join('\n').length > maxLength) break
    const type = block.type
    if (type === 'paragraph' || type === 'bulleted_list_item' || type === 'numbered_list_item') {
      const text = richTextToPlain(block[type]?.rich_text)
      if (text) lines.push(text)
    } else if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3') {
      const text = richTextToPlain(block[type]?.rich_text)
      if (text) lines.push(text)
    } else if (type === 'callout') {
      const text = richTextToPlain(block.callout?.rich_text)
      if (text) lines.push(text)
    } else if (type === 'quote') {
      const text = richTextToPlain(block.quote?.rich_text)
      if (text) lines.push(text)
    } else if (type === 'toggle') {
      const text = richTextToPlain(block.toggle?.rich_text)
      if (text) lines.push(text)
    }
  }
  const result = lines.join('\n')
  return result.length > maxLength ? result.slice(0, maxLength) + '…' : result
}

// Extract structured blocks for rich rendering (headings, paragraphs, lists, etc.)
// Returns [{ type: 'heading'|'paragraph'|'list-item'|'quote'|'callout'|'divider', text, level? }]
export function blocksToStructured(blocks) {
  const result = []
  for (const block of blocks) {
    const type = block.type
    if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3') {
      const text = richTextToPlain(block[type]?.rich_text)
      if (text) result.push({ type: 'heading', text, level: parseInt(type.slice(-1)) })
    } else if (type === 'paragraph') {
      const text = richTextToPlain(block.paragraph?.rich_text)
      if (text) result.push({ type: 'paragraph', text })
    } else if (type === 'bulleted_list_item' || type === 'numbered_list_item') {
      const text = richTextToPlain(block[type]?.rich_text)
      if (text) result.push({ type: 'list-item', text })
    } else if (type === 'callout') {
      const text = richTextToPlain(block.callout?.rich_text)
      if (text) result.push({ type: 'callout', text })
    } else if (type === 'quote') {
      const text = richTextToPlain(block.quote?.rich_text)
      if (text) result.push({ type: 'quote', text })
    } else if (type === 'toggle') {
      const text = richTextToPlain(block.toggle?.rich_text)
      if (text) {
        const children = block._children ? blocksToStructured(block._children) : []
        result.push({ type: 'toggle', text, children })
      }
    } else if (type === 'divider') {
      result.push({ type: 'divider' })
    }
  }
  return result
}

// Expands children of toggles, columns, etc. using fetchChildren(blockId) -> blocks
export async function flattenBlocks(blocks, depthLeft, fetchChildren) {
  const result = []
  for (const block of blocks) {
    if (block.has_children && depthLeft > 0) {
      const type = block.type
      // Expand toggles, toggleable headings, column_lists, columns, synced_block, and any other container
      const expandable = type === 'toggle' || type === 'column_list' || type === 'column' || type === 'synced_block'
        || type === 'heading_1' || type === 'heading_2' || type === 'heading_3'
      if (expandable) {
        try {
          const children = await fetchChildren(block.id)
          const nested = await flattenBlocks(children, depthLeft - 1, fetchChildren)
          if (type === 'toggle') {
            // Keep toggle children nested for collapsible rendering
            block._children = nested
          } else {
            // Flatten other containers (columns, synced_block, etc.)
            result.push(block)
            result.push(...nested)
            continue
          }
        } catch {
          // Skip blocks we can't fetch
        }
      }
    }
    result.push(block)
  }
  return result
}

// Extract property values from a Notion page object
export function extractPageProps(page) {
  const props = page.properties ?? {}
  const title = richTextToPlain(props.Name?.title)
  const blurb = props.Blurb?.rich_text ? richTextToPlain(props.Blurb.rich_text) : ''
  const types = (props.Type?.multi_select ?? []).map((t) => t.name)
  const tags = (props.Tags?.multi_select ?? []).map((t) => t.name)
  return { title, blurb, types, tags, id: page.id }
}
