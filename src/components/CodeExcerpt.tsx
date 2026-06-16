import * as stylex from '@stylexjs/stylex'
import { color, font, space, radius } from '../tokens.stylex'
import { MARK_LABEL } from '../data/localization'
import type { Excerpt, Mark } from '../data/localization'

const MARK_GLYPH: Record<Mark, string> = {
  def: 'def',
  mut: 'mut',
  ref: 'ref',
  call: 'call',
}

const s = stylex.create({
  figure: {
    margin: 0,
    backgroundColor: color.paperSunk,
    border: `1px solid ${color.edge}`,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  caption: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingBlock: space.xs,
    paddingInline: space.smd,
    borderBottom: `1px solid ${color.edge}`,
    fontFamily: font.mono,
    fontSize: '0.72rem',
    color: color.inkFaint,
    letterSpacing: '0.01em',
  },
  file: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  verified: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    flexShrink: 0,
    color: color.proofInk,
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.66rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  check: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: color.proof,
  },
  pre: {
    margin: 0,
    paddingBlock: space.sm,
    fontFamily: font.mono,
    fontSize: '0.8rem',
    lineHeight: 1.7,
    overflowX: 'auto',
  },
  line: {
    display: 'grid',
    gridTemplateColumns: '2.4ch 1fr',
    columnGap: space.smd,
    paddingInline: space.smd,
    whiteSpace: 'pre',
  },
  lineAnchor: {
    backgroundColor: color.proofWash,
  },
  gutter: {
    color: color.inkFaint,
    textAlign: 'right',
    userSelect: 'none',
    fontVariantNumeric: 'tabular-nums',
  },
  gutterAnchor: {
    color: color.proof,
    fontWeight: 500,
  },
  code: {
    color: color.ink,
  },
  mark: {
    position: 'relative',
    color: color.proofInk,
    fontWeight: 500,
    textDecoration: 'underline',
    textDecorationColor: color.proof,
    textDecorationThickness: '1.5px',
    textUnderlineOffset: '3px',
  },
  tag: {
    position: 'absolute',
    top: '-0.85em',
    right: '-0.1em',
    fontSize: '0.58em',
    fontWeight: 600,
    letterSpacing: '0.02em',
    color: color.proof,
    userSelect: 'none',
  },
})

export function CodeExcerpt({ excerpt }: { excerpt: Excerpt }) {
  return (
    <figure {...stylex.props(s.figure)}>
      <figcaption {...stylex.props(s.caption)}>
        <span {...stylex.props(s.file)}>{excerpt.file}</span>
        <span {...stylex.props(s.verified)}>
          <span {...stylex.props(s.check)} aria-hidden />
          verified
        </span>
      </figcaption>
      <pre {...stylex.props(s.pre)}>
        {excerpt.lines.map((line) => {
          const isAnchor = line.n === excerpt.anchor
          return (
            <div
              key={line.n}
              {...stylex.props(s.line, isAnchor && s.lineAnchor)}
            >
              <span {...stylex.props(s.gutter, isAnchor && s.gutterAnchor)}>
                {line.n}
              </span>
              <code {...stylex.props(s.code)}>
                {line.segs.map((seg, i) =>
                  seg.mark ? (
                    <span
                      key={i}
                      {...stylex.props(s.mark)}
                      title={MARK_LABEL[seg.mark]}
                    >
                      {seg.t}
                      <span {...stylex.props(s.tag)} aria-hidden>
                        {MARK_GLYPH[seg.mark]}
                      </span>
                    </span>
                  ) : (
                    <span key={i}>{seg.t}</span>
                  ),
                )}
              </code>
            </div>
          )
        })}
      </pre>
    </figure>
  )
}
