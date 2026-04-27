# CODEBASE_INDEX

## Workspace Root
- `CODEBASE_INDEX.md` - high-level architecture and folder map
- `server/` - backend API service (Node/Express style structure)
- `web/` - frontend React/Vite application

## Backend (`server/`)

### Environment
- `.env` - runtime environment values (local only)
- `.env.example` - example environment template

### Runtime Entry And App Setup (`server/src/`)
- `index.js` - server bootstrap/entrypoint
- `app.js` - express app wiring and middleware registration

### Config (`server/src/config/`)
- `env.js` - environment variable parsing/access
- `db.js` - database connection setup

### API Layer
- `routes/auth.routes.js` - auth route definitions
- `controllers/auth.controller.js` - request handlers for auth endpoints
- `services/auth.service.js` - auth business logic

### Cross-Cutting Middleware
- `middlewares/auth.middleware.js` - auth guard/token checks
- `middlewares/rateLimit.middleware.js` - rate limiting rules
- `middlewares/validate.middleware.js` - request payload validation hook

### Domain/Validation/Utilities
- `validators/auth.validation.js` - auth request schemas/rules
- `models/User.model.js` - user data model
- `utils/jwt.js` - JWT signing/verification helpers
- `utils/asyncHandler.js` - async controller error wrapper
- `utils/ApiError.js` - normalized API error class

## Frontend (`web/`)

### Root And Tooling
- `package.json`, `package-lock.json` - app scripts and dependencies
- `index.html` - app shell mounting `src/main.tsx`
- `README.md` - frontend notes (currently scaffold-level)
- `vite.config.ts` - Vite + React SWC config and aliasing
- `eslint.config.js` - lint config for TypeScript/React
- `tailwind.config.ts`, `postcss.config.js` - styling pipeline
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` - TS project config
- `components.json` - shadcn/ui registry + path aliases

### Testing (`web/`)
- `vitest.config.ts` - unit/integration testing setup
- `playwright.config.ts` - e2e config wrapper
- `playwright-fixture.ts` - shared Playwright fixture export
- `src/test/setup.ts` - test bootstrap
- `src/test/example.test.ts` - sample test

### Static Assets
- `public/placeholder.svg`
- `public/robots.txt`

### Application Source (`web/src/`)
- Core bootstrap: `main.tsx`, `App.tsx`, `index.css`, `App.css`, `vite-env.d.ts`
- `components/ui/` - reusable shadcn/radix primitives
- `components/layout/` - app frame components (`AppLayout`, `AppHeader`, `AppSidebar`)
- `components/erp/` - ERP-specific reusable widgets
- `contexts/RoleContext.tsx` - role context provider
- `hooks/` - shared hooks (`use-mobile.tsx`, `use-toast.ts`)
- `lib/utils.ts` - shared utility helpers
- `pages/` - feature/page modules:
  - `auth/`, `admissions/`, `students/`, `staff/`, `academics/`
  - `attendance/`, `timetable/`, `fees/`, `exams/`, `transport/`
  - `communication/`, `modules/`, `reports/`, `settings/`
  - plus `Dashboard.tsx`, `Index.tsx`, `NotFound.tsx`

## Stack Snapshot
- Backend: Node.js + Express-style layered architecture (`routes/controllers/services`)
- Frontend: React 18 + TypeScript + Vite (SWC)
- UI: Tailwind CSS + Radix/shadcn component conventions
- Testing: Vitest + Playwright
