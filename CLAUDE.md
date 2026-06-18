# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server (next dev --webpack)
npm run build    # prisma generate && next build
npm run start    # start production server
npm run lint     # eslint
```

There is no test suite configured in this repo.

Prisma (schema lives in `prisma/schema.prisma`, seed in `prisma/seed.ts`):

```bash
npx prisma generate          # regenerate client after schema changes
npx prisma migrate dev       # create/apply a migration in dev
npx prisma db seed           # run prisma/seed.ts
npx prisma studio            # inspect the DB
```

`DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`/`AUTH_SECRET` must be set (see `.env.example`). DB is PostgreSQL.

## Architecture

Next.js App Router app (`src/app`) with NextAuth v5 (credentials/JWT) and Prisma/Postgres.

- **Route groups**: `(auth)` holds `/login` and `/register` (public); `(dashboard)` holds the authenticated app shell (`layout.tsx` renders `Sidebar` + `TopBar`) with businesses, clients, quotations, invoices, and the home dashboard. `/share/[shareId]` and `/api/documents/[id]/pdf` are public, unauthenticated routes.
- **Auth/route protection**: `src/proxy.ts` is the Next.js middleware (exported as default, matches all paths except static assets) — it wraps `auth()` from `src/lib/auth.ts` to redirect unauthenticated users to `/login?callbackUrl=...`, and explicitly allowlists `/api/auth`, `/share/*`, and `/api/documents/*/pdf` as public. When adding new public routes, update the allowlist here.
- **Server actions** (`src/actions/*.ts`, all `"use server"`): the only way the UI talks to the DB — no separate REST API for app data. Every action calls `auth()` to get the session, then scopes Prisma queries with `business.userId` (or `business: { userId }` through a relation) to enforce per-user isolation; there is no other authorization layer. Mutating actions revalidate the relevant paths (`/quotations`, `/invoices`, `/`) after writing.
- **Multi-tenancy model**: `User` → many `Business` → many `Client` and `Document`. The active business is tracked client-side in `src/lib/store.ts` (zustand, persisted to localStorage as `active-business-storage`), not in the session — actions still re-verify business ownership server-side on every call regardless of what the client sends.
- **Document domain** (`Document` model in `prisma/schema.prisma`): a single model represents both quotations and invoices, distinguished by `type` (`QUOTATION`/`INVOICE`) and `status` enum. Quotations convert to invoices via `convertQuotationToInvoice` in `src/actions/documents.ts`, which copies items/taxes/totals into a new `Document`, links `convertedFromId`/`convertedToId`, and marks the source `ACCEPTED`. Documents have a public `shareId` + `shareEnabled` flag used by the `/share/[shareId]` page and the PDF route, independent of the owner's auth session.
- **Totals are computed server-side and persisted**, not derived on read. `src/lib/calculations.ts` (`calcTotals`) computes subtotal → discount → multi-tax (each tax line applies to the post-discount base, see `DocumentTax`) → + shipping → total; `src/actions/documents.ts` calls this on create/update and stores the results on `Document` (`subtotal`, `taxAmount`, `discountAmount`, `total`) and on each `DocumentItem`/`DocumentTax` row. If you change calculation logic, update both the action and any place totals are recomputed client-side for live preview (`DocumentBuilder`/`DocumentPreview`).
- **Document numbering**: `src/lib/numbering.ts` (`generateDocumentNumber`) atomically increments `nextInvoiceNum`/`nextQuotationNum` on `Business` and formats `{prefix}-{year}-{padded number}`. Always go through this function rather than constructing numbers manually, to avoid races/duplicates.
- **Validation**: all input schemas live centrally in `src/lib/validations.ts` (zod), with inferred `*Input` types reused by both server actions and forms (`react-hook-form` + `@hookform/resolvers`).
- **PDF generation**: `src/components/pdf/DocumentPDF.tsx` (`@react-pdf/renderer`) is rendered by the API route `src/app/api/documents/[id]/pdf/route.ts`, which is publicly accessible (no auth) by design since shared documents need PDF access without login.
- **UI**: Tailwind v4 + shadcn-style primitives in `src/components/ui` (Radix UI underneath). Feature components are grouped by domain under `src/components/{business,client,document,layout,share,pdf}`.
