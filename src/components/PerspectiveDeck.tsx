import * as stylex from '@stylexjs/stylex'
import { space } from '../tokens.stylex'
import { PerspectiveCard } from './PerspectiveCard'
import type { Level, Perspective } from '../data/localization'

const s = stylex.create({
  deck: {
    display: 'grid',
    gap: space.lg,
    // content-sized cards: a shorter card ends on the grid instead of
    // stretching into a white void next to a taller sibling
    alignItems: 'start',
    gridTemplateColumns: {
      default: '1fr',
      '@media (min-width: 681px)': 'repeat(2, 1fr)',
    },
  },
})

interface Props {
  perspectives: Perspective[]
  level: Level
  runId: number
}

export function PerspectiveDeck({ perspectives, level, runId }: Props) {
  return (
    // key on runId so a new query replays the staggered reveal
    <div key={runId} {...stylex.props(s.deck)}>
      {perspectives.map((p, i) => (
        <PerspectiveCard
          key={p.id}
          perspective={p}
          level={level}
          index={i}
          total={perspectives.length}
        />
      ))}
    </div>
  )
}
