import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { completeRequest } from '../server/complete.mjs'
import { buildFindings } from './findings.mjs'
import { parseRss } from './rss.mjs'
import { METHOD, MIN_N, WEAK_R, bestLag } from './stats.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const HISTORICAL_CUTOFF = 2025
const QUESTION =
  'What would have to be true, between now and 2040, for South Africa to widen decent work and shared prosperity without exhausting its social compact or its ecological base?'

const WDI = [
  ['SL.UEM.TOTL.ZS', 'economic', '%', 'Modelled ILO estimate. Not the Statistics South Africa rate.'],
  ['SL.UEM.1524.ZS', 'social', '%', 'Modelled ILO youth rate, ages 15–24. Not the official Statistics South Africa rate.'],
  ['SI.POV.GINI', 'social', 'index', 'Gini index. Higher means more unequal. Observations lag the current year.'],
  ['NY.GDP.MKTP.KD.ZG', 'economic', '%', 'Annual real GDP growth.'],
  ['EG.ELC.ACCS.ZS', 'economic', '%', 'Access to electricity is connection, not reliability.'],
  ['NY.GDP.PCAP.KD.ZG', 'economic', '%', 'Annual real GDP per person.'],
  ['SI.POV.NAHC', 'social', '%', 'Share of people below the national poverty line.'],
  ['SE.SEC.ENRR', 'social', '%', 'Secondary school enrolment, gross. Access, not the quality of the route into work.'],
  ['SP.POP.GROW', 'social', '%', 'Annual population growth. A rough stand-in for cohort pressure, not the youth count.'],
  ['EN.ATM.CO2E.PC', 'environmental', 'tonnes', 'CO2 per person. This is not a measure of flood or drought shock.'],
  ['GC.DOD.TOTL.GD.ZS', 'economic', '% of GDP', 'Central government debt. Used when the IMF DataMapper refuses the request. It is not fiscal room.'],
]

const IMF = [
  ['NGDP_RPCH', 'Real GDP growth', 'economic', '%', 'Real GDP growth in the IMF DataMapper. Years after 2025 are the Fund’s projections and are left out.'],
  ['LUR', 'Unemployment rate', 'economic', '%', 'Unemployment rate in the IMF DataMapper. Years after 2025 are projections and are left out.'],
  ['GGXWDG_NGDP', 'General government gross debt', 'economic', '% of GDP', 'General government gross debt. This is not fiscal room. Years after 2025 are projections and are left out.'],
]

const SDG = [
  ['SI_POV_DAY1', 'social', '%', 'Share of people below the international poverty line, UN SDG series for South Africa.'],
  ['SL_TLF_UEM', 'economic', '%', 'Unemployment rate, UN SDG series for South Africa, where the series is published.'],
]

const OWID = [
  {
    id: 'owid:poverty3',
    url: 'https://ourworldindata.org/grapher/share-of-population-in-extreme-poverty.csv',
    steep: 'social',
    note: 'Our World in Data poverty chart, South Africa only. Empty years are dropped.',
  },
  {
    id: 'owid:co2',
    url: 'https://ourworldindata.org/grapher/co-emissions-per-capita.csv',
    steep: 'environmental',
    note: 'Our World in Data, CO2 per person, South Africa only. Not a shock series.',
  },
]

const ASSUMED_EDGES = [
  ['e-skills-youth', 'positive', 'medium'],
  ['e-enterprise-youth', 'positive', 'short'],
  ['e-energy-enterprise', 'positive', 'short'],
  ['e-freight-invest', 'positive', 'short'],
  ['e-safety-school', 'negative', 'short'],
  ['e-safety-enterprise', 'negative', 'short'],
  ['e-inequality-cohesion', 'negative', 'long'],
  ['e-trust-invest', 'positive', 'medium'],
  ['e-cohesion-trust', 'positive', 'long'],
  ['e-fiscal-transition', 'positive', 'medium'],
  ['e-transition-cohesion', 'positive', 'long'],
  ['e-municipal-enterprise', 'positive', 'medium'],
  ['e-municipal-trust', 'positive', 'long'],
]

async function getText(url, attempt = 0) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(45000),
      headers: {
        accept: 'application/json, text/csv, application/xml, text/xml, */*',
        'user-agent': 'Izindlela/0.1 (foresight pilot; public-data refresh)',
      },
    })
    if (!response.ok) throw new Error(`${response.status} ${url}`)
    return response.text()
  } catch (error) {
    if (attempt >= 1) throw error
    await new Promise((resolve) => setTimeout(resolve, 800))
    return getText(url, attempt + 1)
  }
}

function pointsFromPairs(pairs) {
  return pairs
    .filter((point) => point.value != null && Number.isFinite(point.value))
    .sort((a, b) => a.year - b.year)
}

async function fetchWdi(code, steep, unit, note, failures) {
  try {
    const payload = JSON.parse(
      await getText(`https://api.worldbank.org/v2/country/ZAF/indicator/${code}?format=json&per_page=40&date=1990:2025`),
    )
    const rows = Array.isArray(payload?.[1]) ? payload[1] : []
    const points = pointsFromPairs(
      rows
        .filter((row) => row.value != null)
        .map((row) => ({ year: Number(row.date), value: Math.round(Number(row.value) * 1000) / 1000 })),
    )
    if (!points.length) throw new Error('no observations')
    return {
      id: `wdi:${code}`,
      source: 'World Bank',
      code,
      name: rows[0]?.indicator?.value || code,
      unit,
      steep,
      note,
      href: `https://data.worldbank.org/indicator/${code}?locations=ZA`,
      points,
    }
  } catch (error) {
    failures.push({ source: `World Bank ${code}`, error: error instanceof Error ? error.message : 'failed' })
    return null
  }
}

async function fetchImf(code, name, steep, unit, note, failures) {
  try {
    const payload = JSON.parse(await getText(`https://www.imf.org/external/datamapper/api/v1/${code}/ZAF`))
    const raw = payload?.values?.[code]?.ZAF
    if (!raw) throw new Error('no series')
    const points = pointsFromPairs(
      Object.entries(raw)
        .filter(([year]) => Number(year) <= HISTORICAL_CUTOFF)
        .map(([year, value]) => ({ year: Number(year), value: Math.round(Number(value) * 1000) / 1000 })),
    )
    if (!points.length) throw new Error('no historical observations')
    return {
      id: `imf:${code}`,
      source: 'IMF DataMapper',
      code,
      name,
      unit,
      steep,
      note,
      href: `https://www.imf.org/external/datamapper/${code}/ZAF`,
      points,
    }
  } catch (error) {
    failures.push({ source: `IMF ${code}`, error: error instanceof Error ? error.message : 'failed' })
    return null
  }
}

async function fetchSdg(code, steep, unit, note, failures) {
  try {
    const payload = JSON.parse(
      await getText(`https://unstats.un.org/SDGAPI/v1/sdg/Series/Data?seriesCode=${code}&areaCode=710&pageSize=200`),
    )
    const rows = Array.isArray(payload?.data) ? payload.data : []
    const points = pointsFromPairs(
      rows
        .filter((row) => {
          const sex = row.dimensions?.Sex
          const age = row.dimensions?.Age
          const place = row.dimensions?.Location
          return (!sex || sex === 'BOTHSEX') && (!age || age === 'ALLAGE') && (!place || place === 'ALLAREA')
        })
        .map((row) => ({ year: Math.trunc(Number(row.timePeriodStart)), value: Number(row.value) })),
    )
    if (!points.length) throw new Error('no observations')
    const name = rows[0]?.seriesDescription || code
    return {
      id: `sdg:${code}`,
      source: 'UN SDG',
      code,
      name,
      unit,
      steep,
      note,
      href: 'https://unstats.un.org/sdgs/dataportal',
      points,
    }
  } catch (error) {
    failures.push({ source: `UN SDG ${code}`, error: error instanceof Error ? error.message : 'failed' })
    return null
  }
}

function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i += 1
        } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (ch !== '\r') cell += ch
  }
  if (cell.length || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((item) => item.some((value) => value !== ''))
}

function owidColumn(fields) {
  return fields.find((field) => !['Entity', 'Code', 'Year', 'Population', 'World region according to OWID'].includes(field))
}

async function fetchOwid(spec, failures) {
  try {
    const rows = parseCsv(await getText(spec.url))
    const fields = rows[0] || []
    const column = owidColumn(fields)
    if (!column) throw new Error('no value column')
    const yearIndex = fields.indexOf('Year')
    const codeIndex = fields.indexOf('Code')
    const valueIndex = fields.indexOf(column)
    const points = []
    for (const cells of rows.slice(1)) {
      if (cells[codeIndex] !== 'ZAF') continue
      const raw = (cells[valueIndex] || '').trim()
      const year = Number(cells[yearIndex])
      if (!raw || !Number.isFinite(year) || year < 1990) continue
      const value = Number(raw)
      if (!Number.isFinite(value)) continue
      points.push({ year, value: Math.round(value * 1000) / 1000 })
    }
    points.sort((a, b) => a.year - b.year)
    if (!points.length) throw new Error('no South Africa observations')
    return {
      id: spec.id,
      source: 'Our World in Data',
      code: spec.id,
      name: column,
      unit: '',
      steep: spec.steep,
      note: spec.note,
      href: spec.url,
      points,
    }
  } catch (error) {
    failures.push({ source: spec.id, error: error instanceof Error ? error.message : 'failed' })
    return null
  }
}

async function fetchNews(failures) {
  const feeds = [
    ['Google News, South Africa', 'https://news.google.com/rss/search?q=South+Africa&hl=en-ZA&gl=ZA&ceid=ZA:en'],
    ['BBC News Africa', 'https://feeds.bbci.co.uk/news/world/africa/rss.xml'],
  ]
  for (const [source, url] of feeds) {
    try {
      const xml = await getText(url)
      const items = parseRss(xml, 8).map((item) => ({ ...item, source }))
      if (items.length) return { source, retrievedFrom: url, items }
    } catch (error) {
      failures.push({ source, error: error instanceof Error ? error.message : 'failed' })
    }
  }
  return { source: null, retrievedFrom: null, items: [] }
}

function round(value) {
  return value == null ? null : Math.round(value * 1000) / 1000
}

function estimateEdges(series, pairs) {
  const byId = new Map(series.map((item) => [item.id, item]))
  const estimated = pairs.map((pair) => {
    const source = byId.get(pair.sourceId) || byId.get(pair.sourceFallbackId)
    const target = byId.get(pair.targetId) || byId.get(pair.targetFallbackId)
    const base = {
      edgeId: pair.edgeId,
      assumption: { polarity: pair.polarity, lag: pair.lagLabel },
      proxy: pair.proxy,
      probability: null,
      probabilityNote: 'Probability withheld. A historical association is not a stable causal structure.',
    }
    if (!source || !target) {
      return {
        ...base,
        status: 'assumed',
        reason: 'One or both series failed to load, so the working assumption stays in place.',
        computed: null,
      }
    }
    const fit = bestLag(source.points, target.points)
    if (!fit) {
      return {
        ...base,
        status: 'assumed',
        reason: `Fewer than ${MIN_N} overlapping years at every lag. The working assumption stays in place.`,
        source: { id: source.id, label: source.name },
        target: { id: target.id, label: target.name },
        computed: null,
      }
    }
    const computed = {
      lagYears: fit.lag,
      r: round(fit.r),
      beta: round(fit.beta),
      se: round(fit.se),
      n: fit.n,
      fromYear: fit.fromYear,
      toYear: fit.toYear,
      source: { id: source.id, label: source.name },
      target: { id: target.id, label: target.name },
    }
    const strong = fit.n >= MIN_N && Math.abs(fit.r) >= WEAK_R
    return {
      ...base,
      status: strong ? 'estimated' : 'assumed',
      reason: strong
        ? 'Reported from the sample. The map keeps its working sign beside this estimate.'
        : 'The association in this sample is weak, so the working assumption stays in place. The estimate is still shown.',
      computed,
    }
  })
  const assumed = ASSUMED_EDGES.map(([edgeId, polarity, lag]) => ({
    edgeId,
    status: 'assumed',
    reason: 'No annual series measures both ends of this link.',
    assumption: { polarity, lag },
    proxy: null,
    computed: null,
    probability: null,
    probabilityNote: 'Probability withheld. The working assumption is not a probability.',
  }))
  return [...estimated, ...assumed]
}

async function sense(retrievedAt, counts) {
  const key = process.env.GEMINI_API_KEY?.trim()
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'
  if (!key) {
    const text = [
      `Public series were refreshed at ${retrievedAt}.`,
      `World Bank series saved: ${counts.worldBank}. UN SDG: ${counts.sdg}. IMF: ${counts.imf}. Our World in Data: ${counts.owid}. Headlines: ${counts.headlines}.`,
      'The model step was skipped because the repository secret GEMINI_API_KEY is not set.',
      'This note is evidence of what was retrieved.',
    ].join(' ')
    return buildFindings({
      retrievedAt,
      llm: { status: 'skipped', provider: null, model: null, detail: 'GEMINI_API_KEY is not set.' },
      text,
      counts,
    })
  }
  const prompt = [
    'You are a sensing agent in the Izindlela foresight pilot.',
    'Return evidence a person could check. Do not recommend a strategy. Do not assign a probability unless the causal structure is stable, and say when it is not.',
    'If you are unsure of a figure, say so. Do not invent one.',
    `Project question: ${QUESTION}`,
    `A refresh just saved World Bank ${counts.worldBank}, UN SDG ${counts.sdg}, IMF ${counts.imf}, Our World in Data ${counts.owid}, and ${counts.headlines} headlines.`,
    'Name up to five pieces of evidence a South African inclusive-growth scan should not ignore. For each: a source a person could open, a STEEP tag, a CLA layer, and one sentence of uncertainty.',
    'Close by labelling the reply as evidence.',
  ].join('\n')
  const result = await completeRequest({ provider: 'gemini', apiKey: key, model, prompt, baseUrl: '' })
  if (result.status !== 200) {
    return buildFindings({
      retrievedAt,
      llm: { status: 'failed', provider: 'gemini', model, detail: result.body?.error || 'The model call failed.' },
      text: `The public series were refreshed at ${retrievedAt}. The model step failed, and no key was written down. The counts stand as evidence of what was retrieved.`,
      counts,
    })
  }
  return buildFindings({
    retrievedAt,
    llm: { status: 'ok', provider: 'gemini', model, detail: '' },
    text: result.body.text,
    counts,
  })
}

const retrievedAt = new Date().toISOString()
const failures = []
async function oneByOne(items, fetchOne) {
  const out = []
  for (const item of items) {
    out.push(await fetchOne(item))
  }
  return out
}

const [wdi, imf, sdg, owid, news] = await Promise.all([
  oneByOne(WDI, (item) => fetchWdi(...item, failures)),
  oneByOne(IMF, (item) => fetchImf(...item, failures)),
  oneByOne(SDG, (item) => fetchSdg(...item, failures)),
  oneByOne(OWID, (item) => fetchOwid(item, failures)),
  fetchNews(failures),
])
const series = [...wdi, ...imf, ...sdg, ...owid].filter(Boolean)
const pairs = JSON.parse(await readFile(new URL('./edge-pairs.json', import.meta.url), 'utf8'))
const estimates = {
  retrievedAt,
  method: METHOD,
  minSample: MIN_N,
  weakCorrelation: WEAK_R,
  ifs: 'International Futures (IFs) is a next step. This pilot does not call it.',
  edges: estimateEdges(series, pairs),
}
const counts = {
  worldBank: wdi.filter(Boolean).length,
  sdg: sdg.filter(Boolean).length,
  imf: imf.filter(Boolean).length,
  owid: owid.filter(Boolean).length,
  headlines: news.items.length,
}
const findings = await sense(retrievedAt, counts)
const day = retrievedAt.slice(0, 10)
const dataDir = path.join(ROOT, 'public/data')
const findingsDir = path.join(ROOT, 'public/findings')
await mkdir(dataDir, { recursive: true })
await mkdir(findingsDir, { recursive: true })
await writeFile(path.join(dataDir, 'series.json'), JSON.stringify({ retrievedAt, failures, series }, null, 2))
await writeFile(path.join(dataDir, 'news.json'), JSON.stringify({ retrievedAt, ...news }, null, 2))
await writeFile(path.join(dataDir, 'estimates.json'), JSON.stringify(estimates, null, 2))
await writeFile(path.join(findingsDir, 'latest.json'), JSON.stringify(findings, null, 2))
await writeFile(path.join(findingsDir, `${day}.json`), JSON.stringify(findings, null, 2))
console.log(JSON.stringify({ retrievedAt, counts, failures: failures.length, llm: findings.llm.status }))
