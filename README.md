# CloudVault AI

> Enterprise-grade AI-powered cloud storage platform built for scale, security, and intelligence.

CloudVault AI is a modern, full-stack SaaS platform that reimagines cloud storage with artificial intelligence, real-time collaboration, and enterprise security. It combines a robust Express.js API, a polished Next.js dashboard, and a production-ready infrastructure stack into one cohesive system.

## Features

### Core Storage
- **Drag-and-drop uploads** with progress tracking and resumable chunked transfers
- **Smart file management** with categories, tags, starred/favorite system, and soft-delete recovery
- **Folder hierarchy** with nested folders, color coding, and bulk operations
- **File preview** for images, videos, audio, PDFs, and documents
- **Version history** with restore and comparison capabilities
- **Share links** with password protection, expiration, and download limits
- **Smart search** across filenames, tags, OCR text, and AI-generated descriptions
- **Duplicate detection** and automated cleanup suggestions

### AI-Powered Intelligence
- **Auto-tagging** using rule-based and LLM-assisted classification
- **Image classification** and object detection via Google Cloud Vision
- **OCR text extraction** from images and PDFs
- **File categorization** with confidence scoring
- **Smart albums** auto-grouped by category, month, or tag
- **Natural language search** powered by OpenAI-compatible parsing
- **Storage insights** and predictive analytics

### Security & Compliance
- **JWT authentication** with HTTP-only refresh cookies and token rotation
- **Two-factor authentication** (TOTP) with recovery codes
- **Session management** with device fingerprinting and trusted devices
- **Login history** and anomaly detection
- **Brute-force protection** and rate limiting with Redis
- **IP allowlisting** for sensitive operations
- **GDPR compliance** with data export and account deletion
- **Encryption at rest** using AES-256-GCM for sensitive metadata
- **Audit logging** for administrative and file operations

### Analytics & Reporting
- **Storage overview** with category breakdown and health gauges
- **Upload statistics** by date, type, and user
- **File growth timelines** and trend analysis
- **Administrative dashboards** with system-wide metrics
- **CSV/JSON export** for offline analysis

### Enterprise Ready
- **Team organizations** with role-based access control
- **Webhook system** with signature verification and event filtering
- **API key authentication** for programmatic integrations
- **Admin API** for user management, quotas, and system health
- **Billing integration** with Stripe and subscription webhooks
- **Background job queues** using BullMQ for async processing
- **Activity feeds** and notification systems with real-time updates

## Tech Stack

### Backend
- **Runtime:** Node.js 18+ with TypeScript 5.3
- **Framework:** Express.js 4 with Zod validation and Helmet security
- **Database:** PostgreSQL 15 with Prisma ORM
- **Cache:** Redis 7 for sessions, rate limiting, and caching
- **Storage:** Supabase Storage with local fallback
- **AI:** OpenAI API, Google Cloud Vision, custom OCR pipeline
- **Email:** Resend API for transactional emails
- **Auth:** JWT + HTTP-only cookies, bcrypt, TOTP (speakeasy)
- **Testing:** Jest 29 for unit and integration tests
- **Documentation:** OpenAPI/Swagger generated at runtime

### Frontend
- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript 5.3
- **Styling:** Tailwind CSS 3.4 with custom animation system
- **State:** Zustand 5 for auth state, TanStack React Query 5 for server state
- **UI Primitives:** Radix UI with shadcn/ui patterns
- **Animations:** Framer Motion 11 with staggered transitions
- **Charts:** Recharts for storage analytics
- **Themes:** 9 built-in themes via next-themes (dark, light, amoled, cyberpunk, glass, ocean, forest, purple, minimal)
- **Notifications:** Sonner toast system
- **Forms:** React Hook Form 7 with Zod resolvers
- **Upload:** React Dropzone with progress indicators

### Infrastructure
- **Containerization:** Docker with multi-stage builds and production image
- **Orchestration:** Docker Compose for Postgres, Redis, backend, and frontend
- **CI/CD:** GitHub Actions with security scanning, linting, and build verification
- **Code Quality:** ESLint, Prettier, Husky hooks, lint-staged, commitlint
- **Dependency Management:** Renovate for automated updates, Dependabot for security patches
- **Monitoring:** Request ID tracing, structured logging, and health check endpoints

## Project Structure

```
├── backend/                 # Express.js API server
│   ├── prisma/             # Database schema, migrations, config
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # Route definitions
│   │   ├── middleware/     # Auth, upload, validation
│   │   ├── services/       # Business logic layer
│   │   ├── utils/          # Validation schemas, helpers
│   │   ├── types/          # TypeScript interfaces
│   │   └── index.ts        # App entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # Next.js dashboard
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # Reusable UI components
│   │   ├── services/       # API client services
│   │   ├── store/          # Zustand auth store
│   │   ├── types/          # TypeScript interfaces
│   │   └── lib/            # Utilities and API client
│   ├── package.json
│   └── tailwind.config.ts
├── shared/                 # Monorepo shared types and utilities
│   └── types/
├── docs/                   # Documentation
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── CONTRIBUTING.md
│   └── DEPLOYMENT.md
├── scripts/                # Utility scripts
│   ├── setup.sh
│   └── backup.sh
├── Dockerfile              # Multi-stage production build
├── docker-compose.yml      # Local development environment
├── package.json            # Root workspace scripts
├── .prettierrc             # Code formatting rules
├── .gitignore              # Git ignore rules
└── CHANGELOG.md            # Version history
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Supabase account (for storage)

### Installation

```bash
# Clone the repository
git clone https://github.com/Alaashamel/CloudVault-AI.git
cd CloudVault-AI

# Install dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local

# Set up the database
cd backend
npx prisma generate
npx prisma migrate dev
cd ..

# Start development servers
npm run dev
```

### Environment Variables

See `backend/.env.example` and `frontend/.env.local.example` for all required configuration values.

Key variables include:
- `DATABASE_URL` - PostgreSQL connection string
- `DIRECT_URL` - Direct database connection for migrations
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service key for storage
- `JWT_SECRET` / `JWT_REFRESH_SECRET` - Authentication secrets
- `REDIS_URL` - Redis connection string
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `GOOGLE_CLOUD_VISION_API_KEY` - Google Vision for image classification

### Database Seeding

```bash
cd backend
npm run seed
```

## Development

### Running Locally

```bash
# Start all services with Docker Compose
docker-compose up -d

# Or run services individually
cd backend && npm run dev    # http://localhost:4000
cd frontend && npm run dev   # http://localhost:3000
```

### Code Style

This project follows strict code quality standards:

- **TypeScript:** Strict mode enabled, no `any` types
- **Formatting:** Prettier with semicolons, single quotes, 2-space indentation
- **Linting:** ESLint with custom rules
- **Testing:** Minimum 80% coverage for new code
- **Commits:** Conventional Commits specification

### Branch Strategy

- `master` - Production-ready releases
- `feature/*` - New features and enhancements
- `fix/*` - Bug fixes
- `test/*` - Test additions and improvements
- `docs/*` - Documentation updates
- `ci/*` - CI/CD and DevOps improvements
- `chore/*` - Maintenance and tooling

### Pull Request Process

1. Create a feature branch from `master`
2. Make small, focused commits using Conventional Commits
3. Ensure all tests pass and coverage thresholds are met
4. Update documentation if needed
5. Submit a PR with a clear description and linked issue
6. Address review comments promptly
7. Squash and merge when approved

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

## Deployment

### Docker

```bash
# Build production image
docker build -t cloudvault-ai .

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment instructions for AWS, GCP, Azure, and VPS environments.

## Documentation

- [API Reference](docs/API.md) - REST API endpoints and request/response schemas
- [Architecture](docs/ARCHITECTURE.md) - System design and data flow
- [Contributing](docs/CONTRIBUTING.md) - Development workflow and standards
- [Deployment](docs/DEPLOYMENT.md) - Production deployment guides

## Roadmap

### Q4 2026
- [x] Project foundation and architecture
- [x] Core file and folder management
- [x] Authentication and user management
- [x] AI-assisted tagging and search
- [ ] Real-time collaboration with WebSockets
- [ ] Mobile applications (React Native)

### Q1 2027
- [ ] Team workspaces and role-based access
- [ ] Advanced analytics and reporting
- [ ] Third-party integrations (Google Drive, Dropbox)
- [ ] End-to-end encryption for sensitive files
- [ ] Offline mode with conflict resolution

### Q2 2027
- [ ] Plugin system for extensibility
- [ ] Multi-region deployment support
- [ ] Advanced AI models for content understanding
- [ ] Enterprise SSO (SAML, OIDC)

## Contributing

We welcome contributions! Please read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines on setup, coding standards, and the review process.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Support

- **Issues:** [GitHub Issues](https://github.com/Alaashamel/CloudVault-AI/issues)
- **Discussions:** [GitHub Discussions](https://github.com/Alaashamel/CloudVault-AI/discussions)
- **Email:** support@cloudvault.ai

---

Built with precision by the CloudVault AI team.
