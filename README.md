# Flawless Remodeling

A single-page business management app for a remodeling contractor: leads, clients, projects, estimates, invoices, change orders, expenses, payroll, scheduling, dispatch, and reporting.

Runs entirely in the browser — data is persisted to `localStorage` and seeded on first visit.

## Tech stack

- **React 18** + **Vite 6**
- **React Router v7** with route-level code splitting (`React.lazy`)
- **TanStack Query** for data/cache orchestration
- **Tailwind CSS** + **shadcn/ui** (Radix primitives)
- **Recharts** for reports, **date-fns** for date math
- **localStorage** as the data store (see `src/api/localStorage.js`)

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint over the project |

## Project layout

```
src/
  api/          localStorage-backed data client (entities, auth, integrations)
  components/   shared UI
    ui/        shadcn primitives
    forms/     entity forms (Lead, Client, Project, Invoice, ...)
    dashboard/ KPI cards, action feed
    project/   budget tracking, milestones, stage workflow
    automation/ automation rule UI
  hooks/        reusable hooks
  lib/          utilities (cn, etc.)
  pages/        route components — one per screen
  utils/        page URL helpers
```

## Data layer

All reads and writes go through `src/api/client.js`, which exposes a `db` client
backed by `localStorage`. Entities live under `db.entities.<Name>` (e.g.
`db.entities.Project.list()`). On first visit, `src/api/seedData.js` populates
the store with sample data so the UI has something to render.

To reset: clear the origin's localStorage in your browser devtools.

## Routing

Pages are lazy-loaded. The route table lives in `src/pages/index.jsx`; adding a
page is a matter of creating the component, registering a `React.lazy` import,
and adding a `<Route>`.
