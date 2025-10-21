# QR Menu Platform - Multi-Tenant Restaurant Menu System

A comprehensive multi-tenant QR menu system that allows restaurants to create digital menus accessible via QR codes.

## 🚀 Features

- **Multi-Tenant Architecture**: Support multiple restaurants with isolated data
- **Dynamic Theming**: Each tenant can customize colors, logos, and branding
- **QR Code Generation**: Auto-generate QR codes for each table
- **Menu Management**: Categories, subcategories, items with tags (Veg/Non-Veg/Spicy/Chef's Special)
- **Order Management**: Track orders from placement to completion
- **PWA Support**: Works offline and installable on mobile devices
- **Responsive Design**: Optimized for mobile devices

## 📁 Project Structure

```
qr-menu-platform/
├── backend/          # Node.js Express API
├── frontend/         # Next.js PWA
├── docker-compose.yml
└── README.md
```

## 🛠️ Tech Stack

### Backend
- Node.js + Express
- PostgreSQL + Prisma ORM
- JWT Authentication
- AWS S3 (for QR codes & logos)

### Frontend
- Next.js 14
- React 18
- TailwindCSS
- PWA Support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Docker & Docker Compose
- AWS account (for S3 storage)

### 1. Clone and Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` in both backend and frontend directories and configure:

**Backend (.env)**:
- Database credentials
- JWT secret
- AWS S3 credentials

**Frontend (.env.local)**:
- Backend API URL

### 3. Start Database

```bash
# Start PostgreSQL with Docker
docker-compose up -d
```

### 4. Run Migrations

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 5. Start Development Servers

```bash
# Terminal 1 - Backend (runs on port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (runs on port 3000)
cd frontend
npm run dev
```

Visit `http://localhost:3000` for the frontend and `http://localhost:5000` for the API.

## 📚 API Documentation

API endpoints are versioned under `/api/v1/`

- **Auth**: `/api/v1/auth/*`
- **Tenants**: `/api/v1/tenants/*`
- **Menu**: `/api/v1/menu/*`
- **Orders**: `/api/v1/orders/*`
- **Tables**: `/api/v1/tables/*`

## 🏗️ Architecture

### Multi-Tenant Strategy
- All database tables include `tenant_id` for data isolation
- Middleware injects tenant context into all requests
- Each tenant has isolated themes, menus, and orders

### Service Layer Pattern
- Controllers handle HTTP requests
- Services contain business logic
- Repositories abstract database operations

## 🚢 Deployment

### Backend
- Deploy to AWS EC2/ECS or any Node.js hosting
- Use AWS RDS for PostgreSQL
- Configure S3 bucket for assets

### Frontend
- Deploy to Vercel (recommended for Next.js)
- Or use AWS S3 + CloudFront for static hosting

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please read contributing guidelines first.

