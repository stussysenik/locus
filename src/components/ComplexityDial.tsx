import * as stylex from '@stylexjs/stylex'
import { color, font, space, radius } from '../tokens.stylex'
import type { Level } from '../data/localization'

const LEVELS: { id: Level; label: string }[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'mid', label: 'Mid-level' },
  { id: 'senior', label: 'Senior' },
]

const s = stylex.create({
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    alignItems: 'flex-end',
  },
  label: {
    fontFamily: font.sans,
    fontWeight: 600,
    fontSize: '0.62rem',
    textTransform: 'uppercase',
    letterSpacing: '0.16em',
    color: color.inkFaint,
  },
  track: {
    display: 'inline-flex',
    padding: '3px',
    gap: '2px',
    backgroundColor: color.paperSunk,
    border: `1px solid ${color.edge}`,
    borderRadius: radius.md,
  },
  seg: {
    position: 'relative',
    appearance: 'none',
    border: 0,
    cursor: 'pointer',
    paddingBlock: '7px',
    paddingInline: space.smd,
    borderRadius: radius.sm,
    fontFamily: font.sans,
    fontSize: '0.82rem',
    fontWeight: { default: 500, ':is([aria-pressed="true"])': 600 },
    letterSpacing: '0.01em',
    color: {
      default: color.inkFaint,
      ':hover': color.ink,
      ':is([aria-pressed="true"])': color.ink,
    },
    backgroundColor: {
      default: 'transparent',
      ':is([aria-pressed="true"])': color.paperRaise,
    },
    boxShadow: {
      default: 'none',
      ':is([aria-pressed="true"])': `0 1px 0 ${color.edge}`,
    },
    transitionProperty: 'color, background-color',
    transitionDuration: '160ms',
  },
  tick: {
    position: 'absolute',
    left: '50%',
    bottom: '3px',
    width: '14px',
    height: '2px',
    transform: 'translateX(-50%)',
    backgroundColor: color.proof,
    borderRadius: '2px',
  },
})

interface Props {
  level: Level
  onChange: (level: Level) => void
}

export function ComplexityDial({ level, onChange }: Props) {
  return (
    <div {...stylex.props(s.wrap)}>
      <span {...stylex.props(s.label)}>Reading level</span>
      <div {...stylex.props(s.track)} role="group" aria-label="Reading level">
        {LEVELS.map(({ id, label }) => {
          const active = id === level
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(id)}
              {...stylex.props(s.seg)}
            >
              {label}
              {active && <span {...stylex.props(s.tick)} aria-hidden />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
