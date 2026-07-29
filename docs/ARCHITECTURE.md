# CloudVault AI Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (Next.js)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  Pages   │ │Compo-    │ │  Store   │ │  Services    │  │
│  │          │ │nents     │ │ (Zustand)│ │ (API Calls)  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                 API Gateway (Express.js)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ Middleware│ │ Routes   │ │Controllers│ │  Services    │  │
│  │ Auth/CORS │ │          │ │          │ │              │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  PostgreSQL  │ │   Redis  │ │   Supabase   │
│  (Supabase)  │ │ (Cache)  │ │   Storage    │
│  ─ Metadata  │ │ ─ Sessions│ │  ─ Files     │
│  ─ Users     │ │ ─ Rate   │ │  ─ Images    │
│  ─ Folders   │ │   Limiting│ │  ─ Videos    │
└──────────────┘ └──────────┘ └──────────────┘
```

## Project Structure

```
cloudvault-ai/
├── frontend/          # Next.js application
│   ├── src/
│   │   ├── app/      # Pages & Layouts
│   │   ├── components/ # Reusable components
│   │   ├── features/  # Feature modules
│   │   ├── services/  # API services
│   │   ├── store/     # State management
│   │   ├── hooks/     # Custom hooks
│   │   ├── lib/       # Utilities
│   │   └── types/     # TypeScript types
│   └── public/        # Static assets
├── backend/           # Express.js API
│   ├── src/
│   │   ├── controllers/  # Route handlers
│   │   ├── routes/       # Route definitions
│   │   ├── middleware/   # Express middleware
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Helper functions
│   │   └── types/        # Type definitions
│   └── prisma/           # Database schema
├── shared/            # Shared types
│   └── types/         # TypeScript interfaces
├── docs/              # Documentation
├── assets/            # Design assets
└── scripts/           # Development scripts
```

## Data Flow

1. User interacts with Next.js frontend
2. Frontend calls API through service layer
3. API Gateway authenticates and routes request
4. Controller processes request through service layer
5. Service interacts with database/storage
6. Response flows back through the chain

## Security Architecture

- JWT-based authentication with refresh tokens
- HTTP-only cookies for refresh tokens
- Rate limiting on all API endpoints
- Helmet.js for security headers
- CORS configuration for allowed origins
- Input validation with Zod
- File upload restrictions
- Row-Level Security (RLS) via Supabase

