function pick(block, tag) {
  const cdata = block.match(new RegExp(`<${tag}[^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>`))
  if (cdata) return decode(cdata[1].trim())
  const plain = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))
  return plain ? decode(plain[1].replace(/<[^>]+>/g, '').trim()) : ''
}

function decode(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

export function parseRss(xml, limit = 8) {
  const items = []
  for (const block of xml.split(/<item\b[^>]*>/i).slice(1)) {
    const title = pick(block, 'title')
    const link = pick(block, 'link')
    const date = pick(block, 'pubDate')
    if (!title || title === 'BBC News') continue
    items.push({ title, link, date })
    if (items.length >= limit) break
  }
  return items
}
