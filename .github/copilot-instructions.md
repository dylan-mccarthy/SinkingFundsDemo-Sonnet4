# SvelteKit App – Copilot Instructions

Always reference these instructions first. Use search or bash commands only when you encounter unexpected information not covered here.

## Project Status & Overview

This repository is for a SvelteKit application featuring a [describe your app’s purpose here, e.g., “personal finance manager,” “dashboard,” etc.].  
**Stack:** SvelteKit • Skeleton UI • Prisma ORM • SQLite • TypeScript • Tailwind CSS

The project may be in the specification phase, with implementation not yet started. If applicable, the product specification should be in a file such as `spec.md`.

---

## Working Effectively

### Initial Project Setup

When starting implementation, follow these commands:

```bash
# Install Node.js (if not available)
# Download from https://nodejs.org/dist/v20.11.0/node-v20.11.0-linux-x64.tar.xz
# Or use system package manager

# Create a new SvelteKit project
npx sv create <project-name> --template=demo --typescript --add=prettier,eslint,vitest,playwright,tailwindcss

# Navigate to project directory
cd <project-name>

# Install dependencies - NEVER CANCEL: takes 1-2 minutes
npm install  # timeout: 180 seconds

# Add Skeleton UI and Prisma dependencies
npm install @skeletonlabs/skeleton @skeletonlabs/tw-plugin
npm install prisma @prisma/client sqlite3
npm install -D @types/node
```

---

### Database Setup with Prisma

```bash
# Initialize Prisma (creates prisma/ directory and schema)
npx prisma init --datasource-provider sqlite

# Copy schema from spec file to prisma/schema.prisma (if applicable)
# Generate Prisma client
npx prisma generate  # takes 10-20 seconds

# Create and run initial migration
npx prisma migrate dev --name init  # takes 5-15 seconds

# Seed database (if seeding script exists)
npx prisma db seed  # takes 5-10 seconds
```

---

### Build and Development Commands

```bash
# Development server - NEVER CANCEL: runs continuously
npm run dev  # timeout: unlimited, runs on http://localhost:5173

# Production build - NEVER CANCEL: takes 2-5 minutes
npm run build  # timeout: 600 seconds

# Preview production build
npm run preview  # runs on http://localhost:4173

# Type checking
npm run check  # takes 10-30 seconds

# Linting and formatting - ALWAYS run before committing
npm run lint     # takes 5-15 seconds  
npm run format   # takes 5-10 seconds
```

---

### Testing Commands

```bash
# Unit tests with Vitest - NEVER CANCEL: takes 30-120 seconds
npm run test      # timeout: 180 seconds
npm run test:ui   # opens Vitest UI

# End-to-end tests with Playwright - NEVER CANCEL: takes 2-5 minutes
npm run test:e2e  # timeout: 600 seconds
```

---

### Database Operations

```bash
# View database in browser
npx prisma studio  # opens on http://localhost:5555

# Reset database (WARNING: destroys all data)
npx prisma migrate reset

# Apply schema changes
npx prisma db push  # takes 5-15 seconds
```

---

## Validation & Testing Scenarios

**CRITICAL:** After making any changes, ALWAYS run through validation steps:

### Manual Testing Scenarios

1. **Core Feature Flow:**  
   - Create, edit, archive/delete main entities (e.g., funds, users, items)
2. **Transaction/Action Flow:**  
   - Add, edit, and verify transactions or actions
   - Confirm correct updates to balances or state
3. **Period/Session Management:**  
   - Start new periods or sessions
   - Close and reopen as needed
4. **Gamification/Feedback Features:**  
   - Check badges, counters, or progress indicators
5. **Basic UI Navigation:**  
   - Navigate between main sections/pages
   - Verify responsive design and theme switching

### Pre-commit Validation

```bash
# ALWAYS run before committing changes:
npm run lint
npm run format  
npm run check
npm run test
# For UI changes, also run:
npm run test:e2e
```

---

## Key Files & Directories

### Project Structure Example

```
<project-root>/
├── src/
│   ├── routes/          # SvelteKit pages and API routes
│   ├── lib/             # Shared components and utilities
│   ├── app.html         # Main HTML template  
│   └── hooks.server.ts  # Server-side hooks
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
├── static/              # Static assets
├── tests/               # Playwright e2e tests
└── src/lib/components/  # Svelte components
```

### Critical Files to Review

- `spec.md` – Product specification (if exists)
- `prisma/schema.prisma` – Database schema
- `src/routes/+layout.svelte` – Main layout
- `src/lib/components/` – UI components
- `package.json` – Dependencies and scripts

---

## Development Guidelines

### Database Schema Validation

- ALWAYS verify Prisma schema matches the specification
- Run `npx prisma validate` before migrations
- Test database operations in Prisma Studio before use in code

### Component Development

- Follow Skeleton UI patterns
- Use Tailwind CSS (e.g., `rounded-2xl`, soft shadows)
- Implement accessibility (ARIA labels, keyboard navigation)
- Add animations with Svelte transitions

### API Route Development

- Place endpoints in `src/routes/api/`
- Use correct HTTP status codes and error handling
- Validate all inputs before database actions
- Implement authentication/authorization as needed

---

## Common Issues & Solutions

### Build Failures

- **Prisma generate fails:** Run `npm install @prisma/client` first
- **TypeScript errors:** Run `npm run check`
- **Missing dependencies:** Check `package.json`

### Database Issues

- **Schema sync errors:** Run `npx prisma db push`
- **Migration conflicts:** Reset with `npx prisma migrate reset` (destroys data)
- **Connection errors:** Verify SQLite file permissions and path

### Development Server Issues

- **Port conflicts:** Change port with `npm run dev -- --port <new-port>`
- **Hot reload not working:** Restart dev server
- **Build performance:** Use `npm run dev -- --host` for network access

---

## Timeout Specifications

**CRITICAL – NEVER CANCEL these commands:**
- `npm install`: 180 seconds (3 minutes)
- `npm run build`: 600 seconds (10 minutes)
- `npm run test:e2e`: 600 seconds (10 minutes)
- `npm run dev`: Unlimited

**Standard timeouts:**
- `npm run test`: 180 seconds (3 minutes)
- `npm run lint`: 60 seconds (1 minute)
- `npx prisma generate`: 60 seconds (1 minute)
- `npx prisma migrate`: 60 seconds (1 minute)

---

## Quick Reference Commands

```bash
# Common outputs for reference
ls -la
.env
.env.example  
.gitignore
README.md
package.json
prisma/
src/
static/
svelte.config.js
tailwind.config.js
tsconfig.json
vite.config.ts

# Typical package.json scripts
"scripts": {
  "dev": "vite dev",
  "build": "vite build", 
  "preview": "vite preview",
  "test": "vitest",
  "test:e2e": "playwright test",
  "check": "svelte-kit sync && svelte-check",
  "lint": "prettier --check . && eslint .",
  "format": "prettier --write ."
}
```

---

## Current State Note

**IMPORTANT:**  
If this repository is in the specification phase, only the spec file may exist. When beginning development, follow the "Initial Project Setup" section to bootstrap the SvelteKit application with all required dependencies.
