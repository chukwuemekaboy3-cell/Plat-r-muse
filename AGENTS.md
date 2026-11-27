<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## One Next.js process per `.next` folder

**Never run `next build` or `next start` while a dev server (or any other Next server) is using
this project's `.next` folder.** A build rewrites `.next` underneath a running server: the server
keeps serving pages that point at chunk files the build has replaced, and the browser shows
“This page couldn’t load” (`ChunkLoadError`, chunks returning 404/500). This happened on
2026-11-27 and broke /stations and /order.

Never start a second dev server in the same folder either: it takes over `.next/dev` (lock and logs).

Before a production build or a Lighthouse run:

1. Stop every running Next server for this project (check: `node` processes whose command line
   contains `next`).
2. Then build and start, or build into a separate copy of the project.
3. When done, stop that server before starting `next dev` again. If pages still fail to load,
   stop everything, delete `.next` and start one dev server.
