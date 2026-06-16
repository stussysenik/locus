import { useEffect, useRef, useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { EditorView, lineNumbers } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { basicSetup } from 'codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { color, font, space, radius } from '../tokens.stylex'
import { pinGist, listGists, deleteGist } from '../engine/gists'
import type { Gist } from '../engine/gists'

/**
 * CodeMirror 6 is the writable surface — the de-facto solved editor, so we don't
 * hand-roll selection / cursor / undo. Saving a note pins it as a
 * content-addressed snapshot (a "gist"): same bytes → same key → a deterministic
 * freeze, the same primitive that pins narration.
 */

// Mirrors tokens.stylex.tsx — CodeMirror styles a third-party DOM tree, so the
// OKLCH literals are duplicated here rather than threaded through StyleX vars.
const cmTheme = EditorView.theme({
  '&': {
    backgroundColor: 'oklch(0.963 0.008 78)', // paperSunk
    color: 'oklch(0.26 0.018 264)', // ink
    fontSize: '0.82rem',
    borderRadius: '4px',
  },
  '.cm-scroller': {
    fontFamily: '"Spline Sans Mono", ui-monospace, "SF Mono", monospace',
    lineHeight: '1.7',
  },
  '.cm-content': { caretColor: 'oklch(0.555 0.193 31)' }, // proof
  '&.cm-focused': { outline: 'none' },
  '.cm-gutters': {
    backgroundColor: 'oklch(0.963 0.008 78)',
    color: 'oklch(0.62 0.011 264)', // inkFaint
    border: 'none',
  },
  '.cm-activeLine': { backgroundColor: 'oklch(0.95 0.035 38 / 0.45)' }, // proofWash
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
    color: 'oklch(0.46 0.17 31)', // proofInk
  },
  '.cm-cursor': { borderLeftColor: 'oklch(0.555 0.193 31)' },
  '.cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'oklch(0.9 0.045 38) !important',
  },
})

const seedNote = (seed: string) =>
  `// scratchpad — pinned notes are content-addressed ("gists").
// same bytes → same pin key → a deterministic snapshot, forever.

localized: ${seed}
chain:     def → mut → read → render

open Q: bar stalls — is setProgress() gated by e.lengthComputable
        never firing for chunked uploads? check useUploader.ts:31
`

const s = stylex.create({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
  },
  head: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
    maxWidth: '54ch',
  },
  eyebrow: {
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.68rem',
    textTransform: 'uppercase',
    letterSpacing: '0.18em',
    color: color.proofInk,
  },
  title: {
    margin: 0,
    fontFamily: font.serif,
    fontWeight: 500,
    fontSize: '1.5rem',
    letterSpacing: '-0.01em',
    color: color.ink,
  },
  note: {
    margin: 0,
    fontFamily: font.serif,
    fontSize: '1rem',
    lineHeight: 1.55,
    color: color.inkSoft,
  },
  editorShell: {
    border: `1px solid ${color.edge}`,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  host: {
    minHeight: '180px',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    flexWrap: 'wrap',
  },
  pinBtn: {
    appearance: 'none',
    cursor: 'pointer',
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
  status: {
    fontFamily: font.mono,
    fontSize: '0.74rem',
    color: color.inkFaint,
  },
  statusKey: {
    color: color.proofInk,
    fontWeight: 500,
  },
  gists: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
  },
  gist: {
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    paddingBlock: space.sm,
    paddingInline: space.smd,
    backgroundColor: color.paperSunk,
    border: `1px solid ${color.edge}`,
    borderRadius: radius.sm,
  },
  gistKey: {
    fontFamily: font.mono,
    fontSize: '0.74rem',
    fontWeight: 500,
    color: color.proofInk,
    flexShrink: 0,
  },
  gistText: {
    flex: '1 1 auto',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontFamily: font.mono,
    fontSize: '0.74rem',
    color: color.inkSoft,
  },
  gistActions: {
    display: 'flex',
    gap: space.sm,
    flexShrink: 0,
  },
  link: {
    appearance: 'none',
    border: 0,
    background: 'transparent',
    cursor: 'pointer',
    padding: 0,
    fontFamily: font.sans,
    fontSize: '0.74rem',
    fontWeight: 500,
    color: { default: color.inkFaint, ':hover': color.proofInk },
  },
})

const oneLine = (text: string) =>
  text.split('\n').find((l) => l.trim().length > 0)?.trim() ?? '(empty)'

interface Props {
  query: string
  seed: string
}

export function Scratchpad({ query, seed }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [gists, setGists] = useState<Gist[]>(() => listGists())
  const [lastPin, setLastPin] = useState<string | null>(null)

  useEffect(() => {
    if (!hostRef.current) return
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: seedNote(seed),
        extensions: [
          basicSetup,
          lineNumbers(),
          javascript({ typescript: true }),
          EditorView.lineWrapping,
          cmTheme,
        ],
      }),
    })
    viewRef.current = view
    return () => {
      view.destroy()
      viewRef.current = null
    }
    // mount once — seed only initialises the doc, edits live in CodeMirror
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPin = () => {
    const text = viewRef.current?.state.doc.toString() ?? ''
    if (!text.trim()) return
    const gist = pinGist(text, { query, seed }, Date.now())
    setGists(listGists())
    setLastPin(gist.key)
  }

  const onRestore = (gist: Gist) => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: gist.text },
    })
    view.focus()
  }

  const onDelete = (key: string) => {
    deleteGist(key)
    setGists(listGists())
    if (lastPin === key) setLastPin(null)
  }

  return (
    <section {...stylex.props(s.section)}>
      <div {...stylex.props(s.head)}>
        <span {...stylex.props(s.eyebrow)}>Scratchpad</span>
        <h2 {...stylex.props(s.title)}>Notes you can pin</h2>
        <p {...stylex.props(s.note)}>
          A writable surface beside the verified excerpts. Pin a note and it
          freezes under a content hash — identical text always pins to the same
          key, so a saved gist is a deterministic snapshot, not a copy.
        </p>
      </div>

      <div {...stylex.props(s.editorShell)}>
        <div {...stylex.props(s.host)} ref={hostRef} />
      </div>

      <div {...stylex.props(s.toolbar)}>
        <button type="button" {...stylex.props(s.pinBtn)} onClick={onPin}>
          Pin as gist
        </button>
        {lastPin && (
          <span {...stylex.props(s.status)}>
            pinned · <span {...stylex.props(s.statusKey)}>{lastPin}</span>
          </span>
        )}
      </div>

      {gists.length > 0 && (
        <ul {...stylex.props(s.gists)}>
          {gists.map((g) => (
            <li key={g.key} {...stylex.props(s.gist)}>
              <span {...stylex.props(s.gistKey)}>{g.key}</span>
              <span {...stylex.props(s.gistText)}>{oneLine(g.text)}</span>
              <span {...stylex.props(s.gistActions)}>
                <button
                  type="button"
                  {...stylex.props(s.link)}
                  onClick={() => onRestore(g)}
                >
                  restore
                </button>
                <button
                  type="button"
                  {...stylex.props(s.link)}
                  onClick={() => onDelete(g.key)}
                >
                  delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
