# QR Menu Platform - Backend

Node.js + Express backend for the multi-tenant QR menu system.

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Database and AWS configuration
│   ├── controllers/     # HTTP request handlers
│   ├── services/        # Business logic layer
│   ├── routes/          # API route definitions
│   ├── models/          # Prisma schema
│   ├── middlewares/     # Authentication, validation, error handling
│   ├── utils/           # Helper functions
│   └── app.js           # Express app initialization
├── prisma/
│   └── schema.prisma    # Database schema
├── package.json
└── .env.example
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- AWS account (for S3 storage)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start PostgreSQL (with Docker):
```bash
docker-compose up -d
```

4. Run database migrations:
```bash
npx prisma migrate dev
npx prisma generate
```

5. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication

Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Multi-Tenant Context

Tenant context can be provided via:
- Header: `x-tenant-id` or `x-tenant-subdomain`
- Subdomain: `restaurant1.yourdomain.com`

### Endpoints

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/profile` - Get user profile (protected)
- `PUT /auth/password` - Update password (protected)

#### Tenants
- `POST /tenants` - Create tenant (super admin)
- `GET /tenants/all` - List all tenants (super admin)
- `GET /tenants/current` - Get current tenant info
- `PUT /tenants/current` - Update tenant (admin)

#### Menu
- `GET /menu/full` - Get full menu (public)
- `GET /menu/search?q=query` - Search menu items
- `POST /menu/categories` - Create category (admin)
- `GET /menu/categories` - List categories
- `POST /menu/categories/:categoryId/items` - Create menu item
- `PUT /menu/items/:itemId` - Update menu item
- `DELETE /menu/items/:itemId` - Delete menu item

#### Tables
- `POST /tables` - Create table
- `POST /tables/bulk` - Bulk create tables
- `GET /tables` - List tables
- `GET /tables/:tableId` - Get table details
- `POST /tables/:tableId/regenerate-qr` - Regenerate QR code

#### Orders
- `POST /orders` - Create order (public)
- `GET /orders` - List orders (admin)
- `GET /orders/:orderId` - Get order details
- `PUT /orders/:orderId/status` - Update order status
- `PUT /orders/:orderId/payment` - Update payment status
- `GET /orders/stats/overview` - Get order statistics

## 🔧 Development

### Database Commands

```bash
# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### Running Tests

```bash
npm test
```

## 🏗️ Architecture

### Service Layer Pattern

The backend follows a layered architecture:

1. **Routes** - Define API endpoints
2. **Controllers** - Handle HTTP requests/responses
3. **Services** - Contain business logic
4. **Database** - Prisma ORM for data access

### Multi-Tenant Implementation

- All database tables include `tenant_id`
- Middleware extracts tenant context from requests
- Services automatically filter queries by tenant
- Complete data isolation between tenants

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Request validation with Joi
- Rate limiting
- Helmet security headers
- CORS configuration

## 📝 Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT signing
- `AWS_*` - AWS credentials for S3
- `CORS_ORIGIN` - Allowed origins for CORS

## 🚢 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Configure AWS RDS for database
- [ ] Set up S3 bucket for assets
- [ ] Configure proper CORS origins
- [ ] Enable HTTPS
- [ ] Set up logging (CloudWatch)
- [ ] Configure rate limits
- [ ] Set up monitoring

### Deploy to AWS

1. Create RDS PostgreSQL instance
2. Create S3 bucket for assets
3. Deploy to EC2/ECS/Elastic Beanstalk
4. Set environment variables
5. Run migrations

## 📄 License

MIT

