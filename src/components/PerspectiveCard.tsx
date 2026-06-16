import { useEffect, useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { color, font, space, radius } from '../tokens.stylex'
import { CodeExcerpt } from './CodeExcerpt'
import { generateNarration, narrationKey } from '../engine/narrate'
import type { PinnedNarration } from '../engine/narrate'
import type { Level, Perspective } from '../data/localization'

/**
 * Resolve narration through the pin cache. The key is computed synchronously so
 * the content-address badge is correct on first paint; the effect then resolves
 * the (possibly cached) text. Swapping in a NIM provider changes nothing here.
 */
function useNarration(perspective: Perspective, level: Level): PinnedNarration {
  const [state, setState] = useState<PinnedNarration>(() => ({
    text: perspective.narration[level],
    key: narrationKey(perspective.role, level, perspective.excerpt),
    cached: false,
  }))

  useEffect(() => {
    let alive = true
    generateNarration(perspective, level).then((r) => {
      if (alive) setState(r)
    })
    return () => {
      alive = false
    }
  }, [perspective, level])

  return state
}

const reveal = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(12px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const fadeIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const s = stylex.create({
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    minWidth: 0,
    padding: space.lg,
    backgroundColor: color.paperRaise,
    border: `1px solid ${color.edge}`,
    borderRadius: radius.lg,
    animationName: reveal,
    animationDuration: '620ms',
    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    animationFillMode: 'both',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
    },
  },
  hero: {
    borderColor: color.edgeStrong,
  },
  delay: (ms: number) => ({ animationDelay: `${ms}ms` }),

  head: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
  },
  eyebrow: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  role: {
    margin: 0,
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.16em',
    color: color.proofInk,
  },
  ordinal: {
    fontFamily: font.mono,
    fontSize: '0.7rem',
    color: color.inkFaint,
    fontVariantNumeric: 'tabular-nums',
  },
  title: {
    margin: 0,
    fontFamily: font.serif,
    fontWeight: 500,
    fontSize: '1.32rem',
    lineHeight: 1.18,
    letterSpacing: '-0.01em',
    color: color.ink,
  },

  block: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.62rem',
    textTransform: 'uppercase',
    letterSpacing: '0.14em',
    color: color.inkFaint,
  },
  labelRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  pin: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: font.mono,
    fontSize: '0.62rem',
    fontWeight: 500,
    letterSpacing: '0.02em',
    color: color.proofInk,
    backgroundColor: color.proofWash,
    paddingBlock: '2px',
    paddingInline: '6px',
    borderRadius: radius.sm,
  },
  pinState: {
    color: color.inkFaint,
    fontWeight: 400,
  },
  penMark: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    border: `1.5px solid ${color.inkFaint}`,
  },
  narration: {
    margin: 0,
    maxWidth: '62ch',
    fontFamily: font.serif,
    fontSize: '1.04rem',
    lineHeight: 1.62,
    color: color.inkSoft,
    animationName: fadeIn,
    animationDuration: '320ms',
    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    '@media (prefers-reduced-motion: reduce)': {
      animationName: 'none',
    },
  },

  rule: {
    height: '1px',
    border: 0,
    margin: 0,
    backgroundColor: color.edge,
  },

  facts: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.sm,
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  fact: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    paddingBlock: '3px',
    paddingInline: '7px',
    backgroundColor: color.paperSunk,
    border: `1px solid ${color.edge}`,
    borderRadius: radius.sm,
  },
  factKind: {
    fontFamily: font.mono,
    fontSize: '0.62rem',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: color.proofInk,
  },
  factLabel: {
    fontFamily: font.sans,
    fontSize: '0.78rem',
    color: color.inkSoft,
  },
})

interface Props {
  perspective: Perspective
  level: Level
  index: number
  total: number
}

export function PerspectiveCard({ perspective, level, index, total }: Props) {
  const isHero = perspective.span === 'wide'
  const ord = (n: number) => String(n).padStart(2, '0')
  const narration = useNarration(perspective, level)

  return (
    <article
      {...stylex.props(s.card, isHero && s.hero, s.delay(index * 90))}
    >
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.eyebrow)}>
          <p {...stylex.props(s.role)}>{perspective.role}</p>
          <span {...stylex.props(s.ordinal)}>
            {ord(index + 1)} / {ord(total)}
          </span>
        </div>
        <h2 {...stylex.props(s.title)}>{perspective.title}</h2>
      </header>

      <section {...stylex.props(s.block)}>
        <div {...stylex.props(s.labelRow)}>
          <div {...stylex.props(s.label)}>
            <span {...stylex.props(s.penMark)} aria-hidden />
            narration · generated
          </div>
          {/* content address: same inputs → same pin → identical bytes */}
          <span
            {...stylex.props(s.pin)}
            title="Pinned by content hash of (excerpt + role + level + model + prompt). Deterministic across runs."
          >
            pin · {narration.key}
            <span {...stylex.props(s.pinState)}>
              {narration.cached ? 'cached' : 'fresh'}
            </span>
          </span>
        </div>
        {/* key on level so the re-level cross-fades */}
        <p key={level} {...stylex.props(s.narration)}>
          {narration.text}
        </p>
      </section>

      <hr {...stylex.props(s.rule)} />

      <CodeExcerpt excerpt={perspective.excerpt} />

      <ul {...stylex.props(s.facts)}>
        {perspective.facts.map((f, i) => (
          <li key={i} {...stylex.props(s.fact)}>
            <span {...stylex.props(s.factKind)}>{f.kind}</span>
            <span {...stylex.props(s.factLabel)}>{f.label}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
