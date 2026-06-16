import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { transformAsync } from '@babel/core'
import stylexBabel from '@stylexjs/babel-plugin'

const stylexOpts = {
  dev: true,
  // Inject styles at runtime in dev — avoids the PostCSS extraction step
  // (which can't parse TS syntax in 0.18). Production build swaps to extraction.
  runtimeInjection: true,
  treeshakeCompensation: true,
  unstable_moduleResolution: {
    type: 'commonJS' as const,
    rootDir: import.meta.dirname,
  },
}

/**
 * `@vitejs/plugin-react` only runs its Babel pass on files containing JSX, so
 * StyleX theme files (`*.stylex.tsx` → only `defineVars`) and any other
 * StyleX call site that the JSX heuristic misses throw at runtime. This pre-pass
 * runs the StyleX compiler on every source file that imports StyleX, stripping
 * types but leaving JSX for plugin-react to handle.
 */
function stylexCompile(): Plugin {
  return {
    name: 'stylex-compile',
    enforce: 'pre',
    async transform(code, id) {
      const file = id.split('?')[0]
      if (!file.includes('/src/') || !/\.(t|j)sx?$/.test(file)) return
      if (!code.includes('@stylexjs/stylex')) return // not a StyleX file
      const result = await transformAsync(code, {
        filename: id,
        babelrc: false,
        configFile: false,
        presets: ['@babel/preset-typescript'],
        plugins: [[stylexBabel, stylexOpts]],
      })
      return result?.code ? { code: result.code, map: result.map } : undefined
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [stylexCompile(), react()],
})
