# TrackServe — Starter repository

TrackServe is a multi-tenant repair/service management platform with dedicated desktop (Windows/macOS) and mobile (Android/iOS) apps.

## Architecture

- `apps/desktop`: Electron + React + Vite desktop client
- `apps/mobile`: React Native + Expo mobile client
- `apps/api`: NestJS cloud API
- `packages/shared-types`: shared TypeScript contracts
- `packages/database`: Prisma schema and database scripts
- PostgreSQL is the system of record. Prisma will manage the schema and migrations.

The clients must never connect directly to PostgreSQL. All access goes through the authenticated API. Tenant identity must be derived from the authenticated session on the server, never trusted from a client-supplied `tenantId`.

## Prerequisites

- Node.js LTS
- pnpm
- Git
- Docker Desktop
- Android Studio for Android emulator testing
- Xcode on a Mac for iOS simulator and iOS builds

## Development setup

1. Install dependencies: `pnpm install`
2. Copy `.env.example` to `apps/api/.env` and adjust credentials if needed.
3. Start PostgreSQL: `docker compose up -d postgres`
4. From `packages/database`, run `pnpm db:generate` and `pnpm db:migrate` after configuring `DATABASE_URL`.
4. Start the API: `pnpm dev:api`
5. Start desktop: `pnpm dev:desktop`
6. Start mobile: `pnpm dev:mobile`

The app folders are intentionally starter shells. Run the official generators noted below before installing dependencies if you want fully generated platform configuration:

- Desktop: create a Vite React + TypeScript app in `apps/desktop`, then add Electron and its builder tooling.
- Mobile: run `pnpm create expo-app apps/mobile --template blank-typescript` (or the current Expo TypeScript template).
- API: generate a NestJS application in `apps/api` using the Nest CLI.

Generator commands can vary by release; use the current official CLI instructions if a generator reports a template change.

## Product rules to preserve

- A repair ticket gets its own barcode; do not use a customer's personal data in the barcode payload.
- External repair centres are not TrackServe users or integrated systems. Staff only record shop-confirmed dispatch and return events.
- Each employee receives individually configured permissions and branch access; do not hard-code a fixed employee role hierarchy.
- Record status changes as an append-only history with actor and timestamp.
- Customer notifications are sent only for events confirmed by the shop, subject to customer communication preferences and consent.

## Security status

This is a development scaffold, not a production-ready application. Authentication, authorization, tenant isolation, audit logging, validation, rate limiting, backups, and privacy controls must be implemented and tested before real customer data is entered.

## Desktop packaging

- On Windows: `pnpm --filter @trackserve/desktop dist:win`
- On macOS: `pnpm --filter @trackserve/desktop dist:mac`

For signed/notarized distribution, configure the appropriate Apple Developer and Windows signing credentials in a secure build environment. Do not commit signing certificates or secrets.

## First milestone

The initial UI shells and API health endpoint are placeholders. The first implementation milestone is a working local development environment, then authentication and tenant isolation before adding customer or repair records.
