# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ResConnect is a university housing management platform for Resident Advisors. It's a monorepo with a React SPA frontend and an Express + SQLite backend.

## Common Commands

```bash
# Install all dependencies (root + client + server)
npm run install-all

# Run both client and server concurrently (primary dev command)
npm run dev
# Client: http://localhost:5173 | Server: http://localhost:5001

# Seed the database with demo data
npm run seed

# Run only the server (with live reload via node --watch)
npm run server

# Run only the client (Vite dev server)
npm run client

# Build client for production
npm run build

# Lint client code
cd client && npm run lint
```

There is no test suite configured.

Demo credentials: `jjahn/password123`, `smorris/password123`, `admin/password123`

## Architecture

**Monorepo layout**: `client/` (React + Vite) and `server/` (Express + better-sqlite3). The Vite dev server proxies all `/api` requests to `http://localhost:5001`.

**Auth flow**: JWT-based, stateless. Tokens stored in localStorage. `AuthContext` (`client/src/context/AuthContext.jsx`) verifies the token on mount via `GET /api/auth/me` and auto-logouts on 401. All server routes except `/api/auth` require the `authMiddleware` (`server/middleware/auth.js`).

**API client**: All fetch logic is centralized in `client/src/services/api.js`, organized into namespaced objects (`authAPI`, `programsAPI`, `residentsAPI`, etc.) that auto-inject Bearer tokens.

**Database**: SQLite with WAL mode and foreign keys enabled. Schema + initialization in `server/db/database.js`. 9 tables: `users`, `residents`, `programs`, `roommate_agreements`, `evaluations`, `bookings`, `surveys`, `notifications`, `halls`.

**Frontend state**: React Context (`AuthContext`) for auth only; all other state is local `useState` per page. Pages handle their own data fetching directly from the API services.

**Styling**: CSS Modules (`*.module.css`) per component + `Shared.module.css` for reusable table/button/form styles. No CSS framework, no preprocessor.

**Data hierarchy**: University org structure is Neighborhood > Community > Hall; this is reflected in the DB schema and UI filters.

## Key File Locations

- Server entry: `server/index.js`
- Route modules: `server/routes/` (one file per resource)
- DB schema: `server/db/database.js`
- Auth middleware: `server/middleware/auth.js`
- Client entry: `client/src/main.jsx`
- Route config: `client/src/App.jsx`
- API services: `client/src/services/api.js`
- Auth context: `client/src/context/AuthContext.jsx`
- Layout/nav: `client/src/components/`
- Pages: `client/src/pages/`
