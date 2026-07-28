/**
 * Enterprise Car Rental Platform Architecture Specifications
 */

export const ARCHITECTURE_DIAGRAM_TEXT = `
========================================================================================
ENTERPRISE CAR RENTAL PLATFORM - ARCHITECTURE SPECIFICATION & LAYER BOUNDARIES
========================================================================================

  [ CLIENT / USER INTERFACE ]
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  Next.js 15 App Router / React 19 Frontend Components                             │
  │  ├── (public)     → Landing Page, Search, Vehicle Details Catalog               │
  │  ├── (auth)       → Login, Register, Password Reset                              │
  │  ├── (customer)   → Customer Dashboard, Bookings, Payments, Driver Profile       │
  │  └── (admin)      → Admin Portal, Fleet Management, Revenue Analytics, Audits   │
  └───────────────────────────────┬──────────────────────────────────────────────────┘
                                  │ (HTTPS REST API / JSON Payload)
                                  ▼
  [ SECURITY & EDGE MIDDLEWARE LAYER ]
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  Next.js Edge Middleware & RBAC Router Guard                                     │
  │  ├── Token Validation (Bearer JWT / Supabase Auth Cookie)                       │
  │  ├── RBAC Security Evaluator (Guest vs Customer vs Admin Role Boundaries)        │
  │  ├── Security Headers & CORS Enforcement                                         │
  │  └── Rate Limiting Guard                                                         │
  └───────────────────────────────┬──────────────────────────────────────────────────┘
                                  │ (Passed Authorized Context)
                                  ▼
  [ SERVER API / APPLICATION CONTROLLER LAYER ]
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  API Route Controllers (/src/app/api/v1/*)                                       │
  │  ├── /api/v1/auth        → Auth Session Management                              │
  │  ├── /api/v1/vehicles    → Vehicle Catalog, Search & Filtering                   │
  │  ├── /api/v1/bookings    → Reservation Workflow & Pricing Calculation Engine    │
  │  ├── /api/v1/payments    → Stripe Webhooks & Transaction Intents                │
  │  └── /api/v1/admin       → Fleet Administration & Audit Logging                 │
  └───────────────────────────────┬──────────────────────────────────────────────────┘
                                  │ (Zod Validated DTOs)
                                  ▼
  [ BUSINESS DOMAIN SERVICE LAYER ]
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  Services (/src/services/*)                                                       │
  │  ├── AuthService      → Authentication & Token Claims Processing                 │
  │  ├── VehicleService   → Fleet Catalog & Availability Rules                       │
  │  ├── BookingService   → Pricing Engine, Date Overlap Prevention, Taxes          │
  │  ├── PaymentService   → Stripe Integration & Payment Intents                    │
  │  └── AuditService     → Security & Action Audit Logger                           │
  └───────────────────────────────┬──────────────────────────────────────────────────┘
                                  │ (Decoupled Interface Abstraction)
                                  ▼
  [ REPOSITORY DATA ACCESS LAYER ]
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  Repositories (/src/repositories/* - Repository Pattern)                          │
  │  ├── BaseRepository<T> → Generic CRUD Abstraction                                │
  │  ├── UserRepository   → User & Driver Profile Database Queries                    │
  │  ├── VehicleRepository→ Vehicle Inventory & Availability Searches                │
  │  ├── BookingRepository→ Reservation Records & Collision Damage Waivers           │
  │  └── PaymentRepository→ Transaction Records & Receipts                           │
  └───────────────────────────────┬──────────────────────────────────────────────────┘
                                  │ (Type-Safe ORM Client)
                                  ▼
  [ DATA & STORAGE LAYER ]
  ┌──────────────────────────────────────────────┬───────────────────────────────────┐
  │ PostgreSQL Database (Prisma ORM)             │ Supabase Cloud Services           │
  │ ├── users & profiles                         │ ├── Supabase Auth (SSO / JWT)     │
  │ ├── vehicles & categories                    │ └── Supabase Storage              │
  │ ├── bookings & payments                      │     ├── vehicle-images bucket    │
  │ └── audit_logs                               │     └── customer-documents      │
  └──────────────────────────────────────────────┴───────────────────────────────────┘
========================================================================================
`;

export const FOLDER_EXPLANATIONS = {
  'prisma/': 'Database ORM layer containing schema.prisma, DDL migration SQL scripts, and database seed scripts.',
  'src/app/': 'Next.js App Router structure defining isolated public, customer, admin, and API v1 route groups.',
  'src/components/ui/': 'Shared primitive UI design system components (Button, Input, Card, Modal, Table, Skeleton).',
  'src/components/common/': 'Common page components including Header, Footer, Sidebar, PageHeader, StatsCard, and ErrorBoundary.',
  'src/components/layouts/': 'Layout wrappers providing role-isolated boundaries for Public, Auth, Customer, and Admin routes.',
  'src/config/': 'System configurations for environment variables, database connections, site metadata, and security CSP headers.',
  'src/constants/': 'Centralized system constants for roles (GUEST, CUSTOMER, ADMIN), permissions, route paths, and booking status tags.',
  'src/database/': 'Prisma database client singleton with connection pooling and seed utilities.',
  'src/hooks/': 'Custom React hooks including useAuth, useRBAC, useDebounce, and usePagination.',
  'src/lib/': 'Core utility libraries, Stripe stubs, and HTTP helper instances.',
  'src/middleware/': 'Server authentication, RBAC route guarding, rate limiting, and global error handling middleware.',
  'src/rbac/': 'Role-Based Access Control matrix, permission lists, assertion guards, and route evaluators.',
  'src/repositories/': 'Repository Pattern implementations for Users, Vehicles, Bookings, and Payments.',
  'src/services/': 'Domain service logic handling booking calculations, payment intents, and audit logs.',
  'src/supabase/': 'Supabase browser/server clients and Supabase Storage manager for document uploads.',
  'src/types/': 'Strict TypeScript interfaces for User, Vehicle, Booking, Payment, RBAC, and API contracts.',
  'src/utils/': 'Utilities for standardized API responses, custom error classes, currency formatting, and logging.',
  'src/validation/': 'Zod schema definitions for Auth, Vehicle creation, Booking validation, and User profiles.',
};

export const NAMING_CONVENTIONS = [
  'Folders & Files: kebab-case (e.g. vehicle.repository.ts, booking-status.ts)',
  'React Component Files: PascalCase (e.g. StatsCard.tsx, Button.tsx)',
  'Interfaces & Types: PascalCase (e.g. User, VehicleFilterParams, CreateBookingDTO)',
  'Enums: PascalCase enum with UPPER_CASE keys (e.g. USER_ROLES.ADMIN, BookingStatus.PENDING)',
  'Functions & Variables: camelCase (e.g. calculateRentalDays, isAvailable)',
  'Constants: UPPER_SNAKE_CASE (e.g. DEFAULT_PAGINATION_LIMIT, TAX_RATE_PERCENTAGE)',
];

export const CODING_STANDARDS = [
  'SOLID Principles: Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.',
  'Clean Architecture: Strict separation between UI, Middleware, Services, Repositories, and Data layers.',
  'No Duplicate Code (DRY): Centralize all types, schemas, pricing calculations, and formatting functions.',
  'Strict TypeScript: Explicit return types, no implicit any, no unsafe object casts.',
  'Repository Pattern: All database access MUST pass through strongly-typed repository classes.',
  'Zero Trust Security: Validate all incoming payloads with Zod schemas and enforce server-side RBAC guards.',
];

export const GIT_WORKFLOW = [
  'Main Branch: main (production-ready deployment target)',
  'Development Branch: develop (integration branch)',
  'Feature Branches: feature/feature-name (e.g., feature/vehicle-search-filters)',
  'Bugfix Branches: fix/issue-description (e.g., fix/date-overlap-pricing-bug)',
  'Commit Convention: Conventional Commits (feat:, fix:, docs:, refactor:, chore:)',
];
