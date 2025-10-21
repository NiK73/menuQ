# QR Menu Platform - Frontend

Next.js Progressive Web App (PWA) for the multi-tenant QR menu system.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                  # Next.js app directory
│   │   ├── menu/            # Customer menu pages
│   │   ├── checkout/        # Checkout flow
│   │   ├── login/           # Authentication
│   │   └── admin/           # Admin dashboard
│   ├── components/          # Reusable React components
│   ├── services/            # API integration layer
│   ├── store/               # Zustand state management
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and libraries
│   └── utils/               # Helper functions
├── public/                  # Static assets
├── package.json
└── next.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend README)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

3. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000`

## 🎨 Features

### Customer View
- **QR Code Access** - Customers scan QR codes to access menus
- **Browse Menu** - View categories, items, prices, and tags
- **Search** - Search for menu items
- **Shopping Cart** - Add items, adjust quantities, add notes
- **Order Placement** - Place orders directly from table
- **Dynamic Theming** - Each restaurant has custom colors and branding

### Admin Dashboard (Coming Soon)
- Menu management
- Order tracking
- Table management
- Analytics
- Settings

## 🔧 Key Technologies

### Framework & Libraries
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS
- **Zustand** - State management
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

### PWA Support
- **next-pwa** - Progressive Web App functionality
- **Service Workers** - Offline support
- **Manifest** - Installable app
- **App Icons** - Custom branding

## 📱 Progressive Web App

The app is configured as a PWA and can be:
- Installed on mobile devices
- Used offline (cached data)
- Added to home screen
- Behaves like a native app

### PWA Features
- Offline menu browsing (cached)
- Fast loading with service workers
- Installable on iOS and Android
- Push notifications (future)

## 🎨 Theming System

Each tenant can customize:
- Primary color
- Secondary color
- Background color
- Text color
- Logo

Theme is applied dynamically using CSS custom properties.

### Example Theme
```javascript
{
  primaryColor: '#1e40af',
  secondaryColor: '#3b82f6',
  backgroundColor: '#ffffff',
  textColor: '#1f2937'
}
```

## 🛠️ Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Code Structure

#### Services
All API calls are centralized in service files:
- `authService.ts` - Authentication
- `menuService.ts` - Menu operations
- `orderService.ts` - Order management
- `tableService.ts` - Table operations
- `tenantService.ts` - Tenant management

#### State Management
Zustand stores for global state:
- `useCartStore` - Shopping cart
- `useAuthStore` - User authentication

#### Custom Hooks
Reusable React hooks:
- `useTenant` - Fetch tenant data
- `useMenu` - Fetch menu data

## 🌐 Routing

### Public Routes
- `/` - Landing page
- `/menu/[tenantId]/[tableId]` - Customer menu view
- `/checkout/[tenantId]/[tableId]` - Checkout page
- `/login` - Admin login

### Protected Routes (Coming Soon)
- `/admin/dashboard` - Dashboard
- `/admin/menu` - Menu management
- `/admin/orders` - Order management
- `/admin/tables` - Table management
- `/admin/settings` - Settings

## 📝 Environment Variables

Required variables:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=QR Menu Platform
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables
4. Deploy

```bash
# Or use Vercel CLI
npm install -g vercel
vercel
```

### Other Platforms

#### AWS S3 + CloudFront
```bash
npm run build
# Upload 'out' directory to S3
# Configure CloudFront distribution
```

#### Netlify
```bash
npm run build
netlify deploy --prod
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## 🔒 Security

- Environment variables for sensitive data
- API token management
- HTTPS enforcement in production
- CORS handling
- XSS protection

## 📱 Mobile Optimization

- Responsive design (mobile-first)
- Touch-friendly UI
- Fast loading on mobile networks
- Optimized images
- Service worker caching

## 🎯 Performance

- Server-side rendering (SSR)
- Static generation where possible
- Image optimization
- Code splitting
- Lazy loading
- Service worker caching

## 🐛 Troubleshooting

### Common Issues

**Build errors:**
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

**API connection issues:**
- Check NEXT_PUBLIC_API_URL in .env.local
- Verify backend is running
- Check CORS configuration

**PWA not working:**
- PWA is disabled in development
- Build and run production mode to test

## 📄 License

MIT

