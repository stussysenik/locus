/**
 * Saved scratchpad snapshots ("gists").
 *
 * Saving a note freezes its text under a content hash — the same primitive as
 * narration pinning. Identical text re-pins to the same key (a dedupe, not a
 * duplicate), which is exactly what makes a saved note a deterministic snapshot.
 */

import { hash } from './pin'

export interface Gist {
  key: string
  text: string
  query: string // the localization query the note was taken against
  seed: string // the symbol that query resolved to
  createdAt: number
}

const STORE = 'locus.gists'

export function listGists(): Gist[] {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? (JSON.parse(raw) as Gist[]) : []
  } catch {
    return []
  }
}

function persist(gists: Gist[]): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(gists))
  } catch {
    /* storage unavailable — the in-memory list still updates this session */
  }
}

/** Freeze the scratchpad as a content-addressed snapshot, newest first. */
export function pinGist(
  text: string,
  meta: { query: string; seed: string },
  now: number,
): Gist {
  const key = hash(text)
  const gist: Gist = { key, text, query: meta.query, seed: meta.seed, createdAt: now }
  const rest = listGists().filter((g) => g.key !== key) // identical text dedupes
  persist([gist, ...rest])
  return gist
}

export function deleteGist(key: string): void {
  persist(listGists().filter((g) => g.key !== key))
}
