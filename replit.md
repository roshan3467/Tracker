# TaskFlow - Team Work Tracker

## Overview

TaskFlow is a production-ready, multi-user work tracking web application designed for teams. It enables teams to create, assign, monitor, update, delete, import, and export tasks in a shared system with real-time synchronization across devices. The application features a React frontend with a Node.js/Express backend, PostgreSQL database, and Replit Auth integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state with 2-second polling for real-time updates
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Charts**: Recharts for dashboard analytics
- **Animations**: Framer Motion for smooth transitions
- **Date Handling**: date-fns for formatting
- **CSV Operations**: PapaParse for import/export functionality

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful endpoints with Zod schema validation
- **Build Tool**: Vite for frontend bundling, custom esbuild script for server

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit with `db:push` command for schema updates
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### Authentication
- **Provider**: Replit Auth (OpenID Connect)
- **Session Management**: Express-session with PostgreSQL store
- **User Storage**: Users table with automatic upsert on login
- **Protected Routes**: Frontend route guards with authentication checks

### Key Design Patterns
- **Shared Types**: `shared/` directory contains schemas and route definitions used by both frontend and backend
- **Route Definitions**: Centralized API route definitions in `shared/routes.ts` with Zod schemas for type-safe requests/responses
- **Storage Interface**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Path Aliases**: TypeScript paths configured for `@/` (client), `@shared/` (shared code), `@assets/` (attached assets)

### Application Structure
```
client/           # React frontend application
  src/
    components/   # UI components (layout, tasks, shadcn/ui)
    hooks/        # Custom React hooks (auth, tasks, toast)
    pages/        # Page components (Dashboard, TaskList, Team, Settings)
    lib/          # Utilities (queryClient, utils)
server/           # Express backend
  replit_integrations/auth/  # Replit Auth implementation
shared/           # Shared code between frontend and backend
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions
  models/         # Data models (auth)
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect provider at `https://replit.com/oidc`
- **Required Environment Variables**: `REPL_ID`, `SESSION_SECRET`, `ISSUER_URL`

### Third-Party Libraries
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **PapaParse**: CSV parsing for task import/export functionality
- **Recharts**: Data visualization for dashboard analytics
- **Framer Motion**: Animation library for UI transitions

### Development Tools
- **Vite**: Frontend development server with HMR
- **Replit Plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`