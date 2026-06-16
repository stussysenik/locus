import * as stylex from '@stylexjs/stylex'

/**
 * Locus palette — "proofread manuscript meets precision instrument".
 * OKLCH throughout; neutrals tinted warm (~80°), one saturated accent: proof-red.
 */
export const color = stylex.defineVars({
  // warm paper surfaces
  paper: 'oklch(0.987 0.006 80)',
  paperSunk: 'oklch(0.963 0.008 78)', // inset surfaces: code apparatus
  paperRaise: 'oklch(0.998 0.004 90)', // lifted cards
  edge: 'oklch(0.9 0.008 76)', // hairline rules
  edgeStrong: 'oklch(0.82 0.01 76)',
  grid: 'oklch(0.93 0.006 80)', // drafting-paper background lines

  // cool printed ink
  ink: 'oklch(0.26 0.018 264)',
  inkSoft: 'oklch(0.46 0.014 264)', // secondary text
  inkFaint: 'oklch(0.62 0.011 264)', // labels, tertiary

  // the single accent — a printer's proof mark
  proof: 'oklch(0.555 0.193 31)',
  proofInk: 'oklch(0.46 0.17 31)', // proof text on paper (AA)
  proofWash: 'oklch(0.95 0.035 38)', // faint annotation fill
})

export const font = stylex.defineVars({
  serif: '"Spectral", Georgia, "Times New Roman", serif',
  sans: '"Schibsted Grotesk", system-ui, -apple-system, sans-serif',
  mono: '"Spline Sans Mono", ui-monospace, "SF Mono", monospace',
})

/** 4pt scale with semantic names. */
export const space = stylex.defineVars({
  xs: '4px',
  sm: '8px',
  smd: '12px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
  xxxl: '64px',
  huge: '96px',
})

export const radius = stylex.defineVars({
  sm: '2px',
  md: '4px',
  lg: '8px',
})
