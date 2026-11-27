# nlpcli-code-direct

A code-localization surface that shows verified excerpts beside generated narration.

**Reviewed 2026-11-27** · 2026-06-17 → 2026-06-17 · 1 commit

- **What it is** — React 19 and Vite prototype with a CodeMirror scratchpad and pluggable narration seam
- **Focus** — AI answers that blend guesses with real source and force readers to guess which is which
- **Learning outcome** — Ask a *where* or *why* question, read the def → mut → read → render chain, re-level the prose
- **Innovation** — Content-addressed pins key narration by excerpt, role, level, model and prompt version; the same primitive freezes scratchpad gists
- **Build** — one-day build, 1 commit

## Screenshots / evidence

No captured visual surface — engine output is mocked; only a hero asset is committed

## Run

```bash
pnpm install
pnpm dev        # → http://localhost:5173
```

## Details

Structure comes from a program graph; narration is badged as generated. FNV-1a pins live in `localStorage`; swapping the mock for NVIDIA NIM is one function.
