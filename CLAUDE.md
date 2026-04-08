# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## IMPORTANT: Consult `/docs` Before Writing Any Code

**Before generating any code**, you MUST first check the `/docs` directory for relevant documentation. If a docs file exists that covers the feature, library, API, or pattern you are about to implement, read it first and follow its guidance exactly. Do not rely on training data when project-specific docs are available — they take precedence.

- /docs/ui.md
- /docs/data-fetching.md

## Commands

```bash
npm run dev      # Start dev server (Turbopack, localhost:3000)
npm run build    # Production build (Turbopack)
npm run start    # Start production server
npm run lint     # Run ESLint
```

There are no tests configured.

## Architecture

This is a **Next.js 16** App Router project with TypeScript, Tailwind CSS v4, and React Compiler enabled.

- `src/app/` — App Router root: `layout.tsx` (root layout with Geist fonts), `page.tsx` (home route), `globals.css` (Tailwind globals)
- `public/` — Static assets
- Path alias: `@/*` → `./src/*`
- `next.config.ts` — React Compiler enabled (`reactCompiler: true`)

## Next.js 16 Breaking Changes

Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Key v16 changes from v15:

**Async Request APIs (fully breaking)** — synchronous access removed. Must `await` these:
- `cookies()`, `headers()`, `draftMode()`
- `params` in layouts, pages, routes, image files
- `searchParams` in pages

```tsx
// Correct in v16
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
}
```

Run `npx next typegen` to generate `PageProps`, `LayoutProps`, `RouteContext` helpers.

**`middleware` → `proxy`** — rename `middleware.ts` to `proxy.ts`, rename export from `middleware` to `proxy`. Config flag `skipMiddlewareUrlNormalize` → `skipProxyUrlNormalize`. Note: `edge` runtime is NOT supported in `proxy` (nodejs only).

**Turbopack by default** — `next dev` and `next build` use Turbopack. Custom `webpack` config will break the build. Use `--webpack` flag to opt out.

**PPR** — `experimental.ppr` removed; use `cacheComponents: true` in `next.config`.

**Caching APIs** — `unstable_cacheLife`/`unstable_cacheTag` → `cacheLife`/`cacheTag` (stable). New APIs: `updateTag` (read-your-writes), `refresh` (refresh client router from Server Action).

**`next/image` changes**:
- Local images with query strings require `images.localPatterns.search` config
- `minimumCacheTTL` default: 60s → 14400s (4h)
- `imageSizes` default no longer includes `16`
- `qualities` default changed to `[75]` only
- Local IP optimization blocked by default

**React 19.2 features**: View Transitions, `useEffectEvent`, `Activity` component.
