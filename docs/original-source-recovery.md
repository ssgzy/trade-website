# Original Source Recovery

## Summary

The original source structure is recoverable from two local traces:

1. Google Drive Desktop metadata still has the original `Trade Website` tree, including source folders and Drive IDs.
2. Claude Code local file history still has actual text snapshots for many source files.

The recovered text snapshots are isolated here:

```text
recovered/original-source-claude/
```

This folder is a reference recovery tree. It has not been merged into the active `frontend/` or `backend/` directories.

## Recovered From Claude File History

Source:

```text
/Users/sam/.claude/file-history/0cb1cc74-fab9-42b5-b662-412c2b74cafa
```

Manifest:

```text
recovered/original-source-claude/MANIFEST.tsv
```

Recovered text files: 311.

Breakdown:

```text
components  124 files
backend      96 files
lib          36 files
app          33 files
data          9 files
i18n          3 files
```

Environment and local assistant settings were intentionally excluded:

```text
.env.local
.claude/settings.local.json
```

## Original Source Shape

The original project root was a Next.js app with the frontend directly at the root, plus a nested Spring Boot backend:

```text
Trade Website/
  app/
  components/
  lib/
  data/
  i18n/
  public/
  scripts/
  backend/
  package.json
  next.config.mjs
  tailwind.config.ts
  tsconfig.json
  Dockerfile
```

The current active repo uses a different wrapper shape:

```text
trade-website/
  frontend/
  backend/
```

So the original frontend files should be merged into `frontend/`, not copied blindly to the repository root.

## Current Gap

The active `frontend/` is a simplified reconstruction. It currently has a small set of aggregate components, while the original tree has page-specific component folders:

```text
components/about/
components/admin/
components/auth/
components/common/
components/dashboard/
components/discover/
components/events/
components/home/
components/join/
components/layout/
components/market/
components/match/
components/news/
components/providers/
components/trade/
components/ui/
components/workspace/
```

The original frontend also has a richer API layer:

```text
lib/api/
  adapters.ts
  admin.ts
  articles.ts
  auth.ts
  config.ts
  events.ts
  http.ts
  index.ts
  inquiries.ts
  notifications.ts
  orders.ts
  products.ts
  suppliers.ts
  token.ts
  types.ts
  videos.ts
```

The active backend is mostly reconstructed, but the Claude recovery has the original Java implementation snapshots. The active backend also contains some files not present in the Claude snapshot, especially generated/restored seed resources and tests, so backend merging should be done with file-by-file comparison rather than wholesale replacement.

## Missing Google Drive Docs

The downloaded `docs/google Drive recover/` folder contains the main PRD and component specs. Google Drive metadata shows two additional docs that should also be recovered:

```text
Docs/系统设计文档_阶段0_backend_design.md
Docs/系统设计文档_阶段4_管理端admin_spec.md
```

Their Drive IDs are recorded in `docs/google-drive-recovery-index.md`.

## Recommended Merge Path

1. Restore or download the whole `Trade Website` folder from Google Drive Trash if possible. This should recover binary assets such as logo images that Claude text history cannot restore.
2. Use `recovered/original-source-claude/` as the immediate text source for frontend recovery.
3. Merge original frontend folders into `frontend/` in a controlled pass:
   - `app/`
   - `components/`
   - `lib/`
   - `data/`
   - `i18n/`
   - `next.config.mjs`
   - `tailwind.config.ts`
   - `tsconfig.json`
   - `package.json`
4. Install the original frontend dependencies from the recovered `package.json`, including `next-intl`, `zustand`, `echarts`, `leaflet`, Radix UI packages, and Tailwind helpers.
5. Run `npm run typecheck` and `npm run build` inside `frontend/`, then fix compile drift.
6. Compare backend original vs active backend with `diff`, then cherry-pick only useful differences. Do not replace the active backend wholesale until tests pass.

## Useful Commands

```bash
diff -qr recovered/original-source-claude/app frontend/app
diff -qr recovered/original-source-claude/components frontend/components
diff -qr recovered/original-source-claude/lib frontend/lib
diff -qr recovered/original-source-claude/backend backend
```
