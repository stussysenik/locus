import { useState } from 'react'
import type { FormEvent } from 'react'
import * as stylex from '@stylexjs/stylex'
import { color, font, space, radius } from './tokens.stylex'
import { ComplexityDial } from './components/ComplexityDial'
import { PerspectiveDeck } from './components/PerspectiveDeck'
import { Scratchpad } from './components/Scratchpad'
import { localization, factCount } from './data/localization'
import type { Level } from './data/localization'

const s = stylex.create({
  page: {
    position: 'relative',
    zIndex: 1,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },

  masthead: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    backgroundColor: color.paper,
    borderBottom: `1px solid ${color.edge}`,
  },
  mastInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    width: '100%',
    maxWidth: '1200px',
    marginInline: 'auto',
    paddingBlock: space.smd,
    paddingInline: space.lg,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: space.smd,
    minWidth: 0,
  },
  mark: {
    width: '10px',
    height: '10px',
    backgroundColor: color.proof,
    borderRadius: '1px',
    flexShrink: 0,
  },
  wordmark: {
    fontFamily: font.serif,
    fontWeight: 600,
    fontSize: '1.05rem',
    letterSpacing: '0.22em',
    color: color.ink,
  },
  vrule: {
    width: '1px',
    height: '14px',
    backgroundColor: color.edgeStrong,
  },
  tagline: {
    fontFamily: font.sans,
    fontSize: '0.66rem',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.14em',
    color: color.inkFaint,
    '@media (max-width: 560px)': { display: 'none' },
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    flexShrink: 0,
  },
  repo: {
    fontFamily: font.mono,
    fontSize: '0.76rem',
    color: color.inkSoft,
  },
  grounded: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: font.sans,
    fontSize: '0.72rem',
    fontWeight: 500,
    color: color.proofInk,
    '@media (max-width: 560px)': { display: 'none' },
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: color.proof,
  },

  main: {
    width: '100%',
    maxWidth: '1200px',
    marginInline: 'auto',
    paddingInline: space.lg,
    paddingTop: space.xxl,
    paddingBottom: space.huge,
    display: 'flex',
    flexDirection: 'column',
    gap: space.xxl,
  },

  folio: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
  },
  eyebrow: {
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.68rem',
    textTransform: 'uppercase',
    letterSpacing: '0.18em',
    color: color.proofInk,
  },
  form: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: space.md,
    flexWrap: 'wrap',
    borderBottom: `1px solid ${color.edgeStrong}`,
    paddingBottom: space.smd,
  },
  input: {
    flex: '1 1 420px',
    minWidth: 0,
    appearance: 'none',
    border: 0,
    outline: 'none',
    background: 'transparent',
    fontFamily: font.serif,
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 'clamp(1.35rem, 2.6vw, 2.05rem)',
    lineHeight: 1.25,
    letterSpacing: '-0.01em',
    color: color.ink,
    padding: 0,
    '::placeholder': { color: color.inkFaint },
  },
  submit: {
    appearance: 'none',
    cursor: 'pointer',
    flexShrink: 0,
    paddingBlock: space.sm,
    paddingInline: space.md,
    backgroundColor: { default: color.ink, ':hover': color.proof },
    color: color.paper,
    border: 0,
    borderRadius: radius.md,
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.82rem',
    letterSpacing: '0.02em',
    transitionProperty: 'background-color',
    transitionDuration: '160ms',
  },
  resolved: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.sm,
    fontFamily: font.sans,
    fontSize: '0.9rem',
    color: color.inkSoft,
  },
  seed: {
    fontFamily: font.mono,
    fontSize: '0.82rem',
    fontWeight: 500,
    color: color.proofInk,
    backgroundColor: color.proofWash,
    paddingBlock: '2px',
    paddingInline: '7px',
    borderRadius: radius.sm,
  },
  sep: { color: color.inkFaint },
  strong: { color: color.ink, fontWeight: 600 },

  controls: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.lg,
    flexWrap: 'wrap',
  },
  controlsLead: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    maxWidth: '54ch',
  },
  sectionTitle: {
    margin: 0,
    fontFamily: font.serif,
    fontWeight: 500,
    fontSize: '1.5rem',
    letterSpacing: '-0.01em',
    color: color.ink,
  },
  sectionNote: {
    margin: 0,
    fontFamily: font.serif,
    fontSize: '1rem',
    lineHeight: 1.55,
    color: color.inkSoft,
  },

  colophon: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: space.md,
    flexWrap: 'wrap',
    borderTop: `1px solid ${color.edge}`,
    paddingTop: space.lg,
    fontFamily: font.sans,
    fontSize: '0.76rem',
    lineHeight: 1.6,
    color: color.inkFaint,
  },
  colophonText: { maxWidth: '70ch' },
  colophonMark: { color: color.proofInk, fontWeight: 600 },
})

export function App() {
  const [level, setLevel] = useState<Level>('mid')
  const [query, setQuery] = useState(localization.query)
  const [runId, setRunId] = useState(0)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setRunId((n) => n + 1)
  }

  return (
    <div {...stylex.props(s.page)}>
      <header {...stylex.props(s.masthead)}>
        <div {...stylex.props(s.mastInner)}>
          <div {...stylex.props(s.brand)}>
            <span {...stylex.props(s.mark)} aria-hidden />
            <span {...stylex.props(s.wordmark)}>LOCUS</span>
            <span {...stylex.props(s.vrule)} aria-hidden />
            <span {...stylex.props(s.tagline)}>verified code localization</span>
          </div>
          <div {...stylex.props(s.meta)}>
            <span {...stylex.props(s.repo)}>{localization.repo}</span>
            <span {...stylex.props(s.grounded)}>
              <span {...stylex.props(s.dot)} aria-hidden />
              grounded · {factCount} facts
            </span>
          </div>
        </div>
      </header>

      <main {...stylex.props(s.main)}>
        <section {...stylex.props(s.folio)}>
          <span {...stylex.props(s.eyebrow)}>Query</span>
          <form {...stylex.props(s.form)} onSubmit={onSubmit}>
            <input
              {...stylex.props(s.input)}
              name="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Ask where or why, in plain English"
              spellCheck={false}
            />
            <button type="submit" {...stylex.props(s.submit)}>
              Localize
            </button>
          </form>
          <p {...stylex.props(s.resolved)}>
            Resolved to
            <code {...stylex.props(s.seed)}>{localization.resolvedSeed}</code>
            <span {...stylex.props(s.sep)}>·</span>
            <span {...stylex.props(s.strong)}>
              {localization.perspectives.length} perspectives
            </span>
            <span {...stylex.props(s.sep)}>·</span>
            <span>{factCount} verified facts</span>
          </p>
        </section>

        <section {...stylex.props(s.controls)}>
          <div {...stylex.props(s.controlsLead)}>
            <h1 {...stylex.props(s.sectionTitle)}>The places that govern it</h1>
            <p {...stylex.props(s.sectionNote)}>
              Each perspective is a structural role the symbol plays — read from
              the program graph, not inferred. Locus localizes; it does not
              diagnose.
            </p>
          </div>
          <ComplexityDial level={level} onChange={setLevel} />
        </section>

        <PerspectiveDeck
          perspectives={localization.perspectives}
          level={level}
          runId={runId}
        />

        <Scratchpad query={query} seed={localization.resolvedSeed} />

        <footer {...stylex.props(s.colophon)}>
          <span {...stylex.props(s.colophonText)}>
            Structure verified via tree-sitter + the TypeScript language server.
            Narration generated via{' '}
            <span {...stylex.props(s.colophonMark)}>NVIDIA NIM</span>. Generated
            prose is never presented as fact.
          </span>
          <span>Locus — prototype</span>
        </footer>
      </main>
    </div>
  )
}
