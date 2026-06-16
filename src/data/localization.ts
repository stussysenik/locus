/**
 * Mocked output of the Locus engine for one query.
 *
 * In production this is assembled from the program fact-graph (tree-sitter +
 * the TS language server) on the structure side, and NVIDIA NIM on the
 * narration side. The shape keeps the two strictly separate: `excerpt` + `facts`
 * are verified; `narration` is generated. The UI must never blend them.
 */

export type Level = 'beginner' | 'mid' | 'senior'

/** Kinds of verified relationships, rendered as proofreader's marks. */
export type Mark = 'def' | 'mut' | 'ref' | 'call'

export interface Seg {
  t: string
  mark?: Mark
}

export interface Line {
  n: number
  segs: Seg[]
}

export interface Excerpt {
  file: string
  anchor: number // the line the engine resolved as the headline fact
  lines: Line[]
}

export interface Fact {
  kind: Mark
  label: string
}

export interface Perspective {
  id: string
  role: string // structural role — a fact, not a guess
  title: string
  span: 'wide' | 'tall' | 'unit' // bento footprint
  facts: Fact[]
  narration: Record<Level, string>
  excerpt: Excerpt
}

export interface Localization {
  query: string
  repo: string
  resolvedSeed: string // the symbol the query was grounded to
  perspectives: Perspective[]
}

const t = (text: string): Seg => ({ t: text })
const m = (text: string, mark: Mark): Seg => ({ t: text, mark })

export const MARK_LABEL: Record<Mark, string> = {
  def: 'definition',
  mut: 'mutation',
  ref: 'reference',
  call: 'call edge',
}

export const localization: Localization = {
  query:
    'why isn’t the upload progress bar advancing — point me to the exact programmatic places',
  repo: 'acme/web',
  resolvedSeed: 'progress',
  perspectives: [
    {
      id: 'def',
      role: 'Definition',
      title: 'Where the value lives',
      span: 'unit',
      facts: [
        { kind: 'def', label: 'declared · useUploader.ts:14' },
        { kind: 'ref', label: 'read by 2 components' },
        { kind: 'mut', label: 'written from 1 callsite' },
      ],
      narration: {
        beginner:
          'progress is a single number that starts at 0 and stands for how far the upload has gotten. Everything that moves on screen is driven by this one value.',
        mid: 'The progress state is owned by the useUploader hook and initialised to 0. Because it lives in the hook, every component that calls the hook shares one source of truth for completion.',
        senior:
          'Single useState source of truth, hook-scoped — no reducer, no external store. The bar can only reflect what re-renders this hook’s consumers. Note the initial value is a literal 0, not derived from any resumable state.',
      },
      excerpt: {
        file: 'src/upload/useUploader.ts',
        anchor: 14,
        lines: [
          { n: 13, segs: [t('export function useUploader(endpoint: string) {')] },
          {
            n: 14,
            segs: [
              t('  const ['),
              m('progress', 'def'),
              t(', setProgress] = useState(0)'),
            ],
          },
          { n: 15, segs: [t('  const [status, setStatus] = useState<Status>(\'idle\')')] },
        ],
      },
    },
    {
      id: 'mut',
      role: 'Mutation',
      title: 'The only thing that advances it',
      span: 'wide',
      facts: [
        { kind: 'mut', label: 'sole writer of progress' },
        { kind: 'call', label: 'bound to xhr.upload.onprogress' },
        { kind: 'def', label: 'guarded by e.lengthComputable' },
      ],
      narration: {
        beginner:
          'This is the one and only place the number changes. It listens to the browser’s upload events and, each time more bytes go out, sets progress to the new percentage.',
        mid: 'setProgress is called from exactly one site: the onprogress handler on the XHR upload object. The new value is computed from loaded / total, and the write is gated behind e.lengthComputable.',
        senior:
          'Sole mutator, bound to xhr.upload.onprogress. Two structural facts matter: the write is conditional on lengthComputable, and it listens on the upload stream (xhr.upload), not the download stream (xhr.onprogress). Both are exact and clickable — the engine resolved this as the single edge into progress.',
      },
      excerpt: {
        file: 'src/upload/useUploader.ts',
        anchor: 33,
        lines: [
          { n: 30, segs: [t('  xhr.upload.'), m('onprogress', 'call'), t(' = (e) => {')] },
          { n: 31, segs: [t('    if ('), m('e.lengthComputable', 'def'), t(') {')] },
          { n: 32, segs: [t('      const pct = Math.round((e.loaded / e.total) * 100)')] },
          { n: 33, segs: [t('      '), m('setProgress(pct)', 'mut')] },
          { n: 34, segs: [t('    }')] },
          { n: 35, segs: [t('  }')] },
        ],
      },
    },
    {
      id: 'read',
      role: 'Consumption',
      title: 'Who reads it',
      span: 'tall',
      facts: [
        { kind: 'ref', label: 'reads progress' },
        { kind: 'call', label: 'forwards value → ProgressBar' },
      ],
      narration: {
        beginner:
          'Here the component grabs progress from the hook and hands it straight to the bar as value. No maths, no copy — it just forwards it.',
        mid: 'UploadCard is one of the two readers. It destructures progress from the hook and passes it unchanged as the value prop of ProgressBar.',
        senior:
          'Pure pass-through reader: progress → ProgressBar.value, no memoisation, no local mirror. The component re-renders whenever progress changes — the intended subscription path.',
      },
      excerpt: {
        file: 'src/upload/UploadCard.tsx',
        anchor: 20,
        lines: [
          {
            n: 20,
            segs: [t('  const { '), m('progress', 'ref'), t(', status } = useUploader(\'/api/upload\')')],
          },
          { n: 21, segs: [t('')] },
          { n: 22, segs: [t('  return (')] },
          { n: 23, segs: [t('    <ProgressBar value={'), m('progress', 'call'), t('} />')] },
          { n: 24, segs: [t('  )')] },
        ],
      },
    },
    {
      id: 'render',
      role: 'Render path',
      title: 'Where it becomes pixels',
      span: 'unit',
      facts: [
        { kind: 'ref', label: 'value → inline width' },
        { kind: 'def', label: 'terminal render node' },
      ],
      narration: {
        beginner:
          'Finally the number becomes visible: it’s written as a percentage width on the coloured fill. 40 means the fill is 40% as wide as the track.',
        mid: 'The terminal node. value is interpolated directly into an inline width: ${value}%. This is where the abstract number turns into pixels.',
        senior:
          'Terminal render node — value drives width via inline style; no JS transition is declared, so any easing lives in CSS on .fill. This is the leaf of the def → mut → read → render chain walked from the single progress declaration.',
      },
      excerpt: {
        file: 'src/ui/ProgressBar.tsx',
        anchor: 10,
        lines: [
          { n: 7, segs: [t('export function ProgressBar({ '), m('value', 'def'), t(' }: Props) {')] },
          { n: 8, segs: [t('  return (')] },
          { n: 9, segs: [t('    <div className={s.track}>')] },
          {
            n: 10,
            segs: [t('      <div className={s.fill} style={{ width: `${'), m('value', 'ref'), t('}%` }} />')],
          },
          { n: 11, segs: [t('    </div>')] },
        ],
      },
    },
  ],
}

export const factCount = localization.perspectives.reduce(
  (sum, p) => sum + p.facts.length,
  0,
)
