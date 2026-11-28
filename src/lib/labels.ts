import type { ClaLayer, Confidence, Outcome, Steep, Structure } from '../types'

export const STEEP_LABEL: Record<Steep, string> = {
  social: 'Social',
  technological: 'Technological',
  economic: 'Economic',
  environmental: 'Environmental',
  political: 'Political',
}

export const CLA_LABEL: Record<ClaLayer, string> = {
  litany: 'Litany',
  systemic: 'Systemic causes',
  worldview: 'Worldview',
  myth: 'Myth and metaphor',
}

export const STRUCTURE_LABEL: Record<Structure, string> = {
  stable: 'Stable structure',
  unstable: 'Unstable structure',
}

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  open: 'Open',
  'borne-out': 'Borne out',
  partial: 'Borne out in part',
  'not-borne-out': 'Not borne out',
  withdrawn: 'Withdrawn',
}

export function hiddenLayer(layer: ClaLayer, stealth: boolean): boolean {
  return stealth && (layer === 'worldview' || layer === 'myth')
}

export function formatCalled(iso: string): string {
  if (/^\d{4}$/.test(iso)) return iso
  const date = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatStat(value: number): string {
  const digits = Math.abs(value) >= 10 ? 1 : 2
  return value.toFixed(digits)
}
