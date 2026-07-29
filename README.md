<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License">
  <img src="https://img.shields.io/badge/Node.js-18%2B-green.svg" alt="Node.js">
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue.svg" alt="TypeScript">
  <img src="https://img.shields.io/badge/Docker-Compose-blue.svg" alt="Docker">
  <img src="https://img.shields.io/badge/Next.js-14-black.svg" alt="Next.js">
  <img src="https://img.shields.io/badge/Express.js-Green.svg" alt="Express">
</p>

<h1 align="center">CloudVault AI</h1>

<p align="center">
  <strong>A modern AI-powered cloud storage platform</strong><br>
  Upload, organize, search, and protect your files with intelligent automation and bank-grade security.
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#docker">Docker</a> •
  <a href="#contributing">Contributing</a> •
  <a href="#license">License</a>
</p>

---

## Features

### Storage & File Management
- **Drag & Drop Upload** — upload any file type with intelligent progress tracking
- **Nested Folders** — organize files in hierarchical folder structures
- **File Preview** — preview images, videos, PDFs, documents, and more
- **Smart Categorization** — files auto-categorized by type (image, video, audio, document, etc.)
- **File Versioning** — track and restore previous file versions
- **File Locking** — lock files to prevent accidental edits
- **Bulk Operations** — select and manage multiple files at once

### AI-Powered Capabilities
- **AI Search** — find files using natural language queries
- **Auto-Tagging** — automatically assign relevant tags to uploaded files
- **Image Classification & OCR** — extract text and classify image contents
- **Smart Albums** — AI-generated collections based on categories, tags, or dates
- **Cleanup Suggestions** — identify large, old, or duplicate files for optimization
- **Storage Analytics** — visual insights into usage patterns and growth trends

### Security & Privacy
- **Bank-Grade Encryption** — end-to-end encryption for all stored files
- **Two-Factor Authentication (2FA)** — TOTP and recovery codes support
- **Device Sessions** — manage active sessions with fingerprinting
- **Login History** — track all login attempts with IP and device info
- **IP Allowlist** — restrict access to trusted IP ranges
- **Share Links with Passwords** — secure sharing with optional password protection
- **Share Link Expiration** — set expiry dates on shared links
- **Brute-Force Protection** — rate limiting on authentication endpoints

### Collaboration & Team
- **Team Plans** — shared storage and workspace management
- **Share Links** — generate shareable links with access controls
- **Public Share** — share files with anyone via public links
- **Multi-User Support** — per-user storage quotas and preferences

### UI & Experience
- **12 Themes** — Dark, Light, AMOLED, Cyberpunk, Glass, Ocean, Forest, Purple, Minimal and more
- **Responsive Design** — optimized for Desktop, Tablet, and Mobile
- **Keyboard Shortcuts** — power-user navigation shortcuts
- **Command Palette** — quick-search and quick-action overlay
- **Real-Time Notifications** — live updates for file changes and system events

---

## Architecture

```
CloudVault-AI/
├── frontend/          # Next.js 14 + React 18 + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── app/       # App Router pages (auth, dashboard, settings)
│   │   ├── components/    # UI components (layout, upload, providers)
│   │   ├── lib/         # API clients and utilities
│   │   ├── services/    # Auth & file service layers
│   │   ├── store/       # Zustand state management
│   │   └── types/       # TypeScript type definitions
│   └── package.json
├── backend/           # Express.js API server + Prisma ORM
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, security
│   │   ├── routes/         # API route definitions
│   │   └── utils/          # Helpers & utilities
│   └── package.json
├── shared/            # Shared types and utilities
│   └── types/
│       └── index.ts
├── docs/              # Documentation and guides
├── scripts/           # Setup and maintenance scripts
├── .github/           # GitHub Actions workflows
├── docker-compose.yml # Multi-container Docker setup
├── Dockerfile         # Production Docker build
└── package.json       # Root workspace configuration
```

### Design Decisions
- **Monorepo**: Frontend, backend, and shared types live in a single repository for streamlined development
- **Service Layer**: Storage adapters (S3, Supabase) are abstracted behind a service interface for provider flexibility
- **Feature-Based Organization**: Each domain (auth, files, folders, billing, etc.) is isolated for maintainability
- **Zod Validation**: All API inputs are validated with Zod schemas on both client and server sides
- **JWT + Refresh Tokens**: Stateless authentication with rotating refresh tokens for security

---

## Tech Stack

### Frontend

| Technology      | Purpose                              |
|-----------------|--------------------------------------|
| Next.js 14      | React framework with App Router      |
| React 18        | UI library                           |
| TypeScript      | Type safety                          |
| Tailwind CSS 3  | Utility-first styling                |
| Radix UI        | Accessible component primitives      |
| TanStack Query  | Server state management              |
| Zustand         | Client state management              |
| Framer Motion   | Animations                           |
| React Hook Form | Form validation with Zod             |
| React Dropzone  | File drag & drop                     |
| Recharts        | Analytics charts                     |
| Lucide React    | Icons                                |

### Backend

| Technology      | Purpose                              |
|-----------------|--------------------------------------|
| Express.js      | HTTP server                          |
| TypeScript      | Type safety                          |
| Prisma ORM      | Database client & migrations         |
| JWT + Bcrypt    | Authentication                       |
| Zod             | Input validation                     |
| Multer          | File uploads                         |
| Sharp           | Image processing                     |
| ioredis         | Caching & rate limiting              |
| Supabase        | Object storage adapter               |

### DevOps

| Technology      | Purpose                              |
|-----------------|--------------------------------------|
| Docker          | Containerization                     |
| Docker Compose  | Multi-service orchestration          |
| GitHub Actions  | CI/CD pipelines                      |
| Husky           | Pre-commit hooks                     |
| ESLint + Prettier | Code quality & formatting           |

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** or **yarn** or **pnpm**
- **Docker** (optional, for containerized development)
- **PostgreSQL** (for local backend development)

### Installation

```bash
# Clone the repository
git clone https://github.com/Alaashamel/CloudVault-AI.git
cd CloudVault-AI

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && npm install

# Setup database (Prisma)
cd ../backend && npx prisma migrate deploy

# Seed the database (optional)
npx prisma db seed
```

### Development

```bash
# Start both frontend and backend (from root)
npm run dev

# Or run individually
cd frontend && npm run dev    # http://localhost:3000
cd backend && npm run dev      # http://localhost:3001
```

### Environment Variables

```bash
# Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

---

## Docker

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up -d --build
```

---

## Project Status

| Metric         | Value           |
|----------------|-----------------|
| Version        | 1.0.0           |
| License        | MIT             |
| Language       | TypeScript      |
| Framework      | Next.js + Express |
| Database       | PostgreSQL (Prisma) |
| Storage        | S3 / Supabase   |
| Caching        | Redis           |

---

## Contributing

Contributions are welcome! Please see the [Contributing Guide](docs/CONTRIBUTING.md) for details.

### Development Workflow

1. Create a feature branch from `master`
2. Make your changes
3. Write tests and lint your code
4. Submit a pull request with a clear description

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Powered by [Prisma](https://www.prisma.io/)
- Icons by [Lucide](https://lucide.dev/)
- Built with ❤️ by the CloudVault team
