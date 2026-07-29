# CloudVault AI Deployment Guide

## Docker Deployment

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Supabase account

### Environment Setup

1. Clone the repository:
```bash
git clone https://github.com/Alaashamel/CloudVault-AI.git
cd CloudVault-AI
```

2. Configure environment variables:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

3. Start with Docker:
```bash
docker-compose up -d
```

### Manual Deployment

#### Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run build
npm start
```

#### Frontend
```bash
cd frontend
npm install
npm run build
npm start
```

## Environment Variables

### Backend (.env)
```env
PORT=4000
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-service-key
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Production Checklist
- [ ] Enable HTTPS
- [ ] Set up CDN for file delivery
- [ ] Configure database backups
- [ ] Set up monitoring (Sentry, Datadog)
- [ ] Configure rate limiting
- [ ] Enable 2FA for admin accounts
- [ ] Set up automated backups
- [ ] Configure CI/CD pipeline

