# 🛒 ShopEase - Modern E-Commerce Platform

**A production-ready, full-stack e-commerce solution built with Next.js 16, MongoDB, and React 19.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?logo=mongodb)](https://www.mongodb.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

**🛍️ Complete Shopping Experience** · **👨‍💼 Powerful Admin Dashboard** · **🔐 Enterprise-Grade Security** · **📱 Fully Responsive**

---

## 🎯 Why This Project Exists

Most e-commerce templates are either:
- **Too basic** — Missing essential features like user accounts, order tracking, or admin controls
- **Too bloated** — Packed with unnecessary dependencies and over-engineered abstractions
- **Not production-ready** — Lacking proper security, validation, or scalability considerations

**ShopEase** bridges this gap. It's a complete, real-world e-commerce platform that's:
- Ready to deploy and customize for client projects
- Built with modern best practices and clean architecture
- Secure enough for handling real payments (integration-ready)
- Maintainable and well-documented

---

## ✨ Key Features

### 🛍️ Customer Experience
| Feature | Why It Matters |
|---------|----------------|
| **Product Catalog** | Filterable by category, price, and popularity with instant search |
| **Shopping Cart** | Persistent cart with real-time stock validation |
| **Secure Checkout** | Multi-step checkout with address management and coupon support |
| **Order Tracking** | Complete order history with status updates |
| **Wishlist** | Save products for later with one-click add to cart |
| **Product Reviews** | Verified purchase badges, helpful votes, and photo uploads |
| **Recently Viewed** | Smart product recommendations based on browsing history |

### 👨‍💼 Admin Dashboard
| Feature | Why It Matters |
|---------|----------------|
| **Revenue Analytics** | Daily/weekly/monthly/quarterly/yearly breakdowns with growth indicators |
| **Order Management** | Update statuses, track shipments, handle cancellations |
| **Product CRUD** | Full product management with image uploads and inventory tracking |
| **User Management** | View, suspend, block, or restore user accounts |
| **Banner Management** | Dynamic hero banners with drag-and-drop ordering |
| **Coupon System** | Create percentage or fixed discounts with usage limits and expiry |
| **Low Stock Alerts** | Automatic notifications for inventory running low |

### 🔐 Security & Authentication
| Feature | Why It Matters |
|---------|----------------|
| **JWT Authentication** | Secure, stateless auth with HTTP-only cookies |
| **Email Verification** | OTP-based email confirmation for new accounts |
| **Two-Factor Auth** | Optional 2FA via email for enhanced security |
| **Password Recovery** | Secure reset flow with time-limited tokens |
| **Login Activity** | Track devices and sessions with location detection |
| **Account Protection** | Soft delete, blocked emails, and admin account controls |
| **Separate Admin Auth** | Isolated admin authentication system |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | App Router, Server Components, API Routes |
| **React 19** | Latest React with concurrent features |
| **TypeScript 5** | Type safety and better DX |
| **Tailwind CSS 4** | Utility-first styling with custom design system |
| **Radix UI** | Accessible, unstyled component primitives |
| **Lucide Icons** | Beautiful, consistent iconography |
| **React Hook Form + Zod** | Type-safe form handling with validation |
| **Recharts** | Admin dashboard analytics visualizations |

### Backend
| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | Serverless API endpoints |
| **MongoDB 7** | Flexible document database |
| **Jose** | JWT token generation and verification |
| **Bcrypt.js** | Secure password hashing |
| **Nodemailer** | Transactional email delivery |

### Why These Choices?
- **Next.js 16** — Server components reduce client bundle, API routes eliminate separate backend
- **MongoDB** — Schema flexibility perfect for e-commerce (products, variants, dynamic attributes)
- **Tailwind + Radix** — Rapid UI development without sacrificing accessibility
- **JWT in HTTP-only cookies** — Secure auth without localStorage vulnerabilities

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Next.js   │  │   React     │  │   Context Providers     │ │
│  │   Pages     │  │ Components  │  │ (Auth, Cart, Wishlist)  │ │
│  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘ │
└─────────┼────────────────┼─────────────────────┼───────────────┘
          │                │                     │
          ▼                ▼                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS API ROUTES                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
│  │  /auth   │  │/products │  │ /orders  │  │     /admin       ││
│  │  routes  │  │  routes  │  │  routes  │  │     routes       ││
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────┬─────────┘│
└───────┼─────────────┼────────────┼──────────────────┼──────────┘
        │             │            │                  │
        ▼             ▼            ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MONGODB                                 │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐│
│  │ users  │ │products│ │ orders │ │reviews │ │ banners/coupons││
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────────────┘│
└─────────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                            │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐│
│  │   SMTP Server    │  │   IP Geolocation API (login tracking)││
│  │   (Nodemailer)   │  │                                      ││
│  └──────────────────┘  └──────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
shopease/
├── app/                      # Next.js App Router
│   ├── (pages)/              # Public pages
│   │   ├── page.tsx          # Homepage
│   │   ├── products/         # Product listing & details
│   │   ├── cart/             # Shopping cart
│   │   ├── checkout/         # Checkout flow
│   │   ├── account/          # User account management
│   │   └── contact/          # Contact form
│   ├── admin/                # Admin dashboard (separate layout)
│   │   ├── page.tsx          # Dashboard overview
│   │   ├── products/         # Product management
│   │   ├── orders/           # Order management
│   │   ├── users/            # User management
│   │   ├── banners/          # Banner management
│   │   └── coupons/          # Coupon management
│   ├── api/                  # API Routes
│   │   ├── auth/             # Authentication endpoints
│   │   ├── products/         # Product CRUD
│   │   ├── orders/           # Order management
│   │   ├── admin/            # Admin-only endpoints
│   │   └── ...               # Other API routes
│   ├── layout.tsx            # Root layout with providers
│   └── globals.css           # Global styles
├── components/               # Reusable UI components
│   ├── ui/                   # Base UI components (shadcn/ui)
│   ├── header.tsx            # Site header with search
│   ├── footer.tsx            # Site footer
│   ├── product-card.tsx      # Product display card
│   └── ...                   # Other components
├── lib/                      # Utilities and configurations
│   ├── auth.ts               # Auth verification helpers
│   ├── auth-context.tsx      # Auth state management
│   ├── cart-context.tsx      # Cart state management
│   ├── mongodb.ts            # Database connection
│   ├── email.ts              # Email sending utilities
│   └── email-templates.ts    # Email HTML templates
├── hooks/                    # Custom React hooks
├── scripts/                  # Utility scripts
│   └── seed-database.ts      # Database seeding
└── public/                   # Static assets
```

---

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database (Required)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=shopease

# Authentication (Required)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# Email Configuration (Required for auth features)
EMAIL_PROVIDER=smtp
EMAIL_FROM_NAME=ShopEase
EMAIL_FROM=noreply@yourdomain.com

# SMTP Settings
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=465
SMTP_SECURE=true
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-app-password
```

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | ✅ |
| `MONGODB_DB_NAME` | Database name | ✅ |
| `JWT_SECRET` | Secret for signing JWT tokens (min 32 chars) | ✅ |
| `EMAIL_*` | Email configuration for OTP and notifications | ✅ |
| `SMTP_*` | SMTP server settings | ✅ |

> ⚠️ **Security Note**: Never commit `.env.local` to version control. The file is already in `.gitignore`.

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm
- MongoDB Atlas account (or local MongoDB)
- SMTP email service (Gmail, Hostinger, SendGrid, etc.)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/shopease.git
cd shopease

# 2. Install dependencies
npm install
# or
pnpm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# 4. Seed the database (optional but recommended)
npm run seed

# 5. Start development server
npm run dev
```

### First-Run Checklist
- [ ] MongoDB connection successful (check console)
- [ ] Visit `http://localhost:3000` — homepage loads
- [ ] Visit `http://localhost:3000/admin/login` — admin login page
- [ ] Test login with seeded credentials (see below)

### Seeded Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@shopease.com` | `Admin@123` |
| User | `test@example.com` | `Test@123` |
| User (2FA) | `john@example.com` | `John@123` |

---

## 📜 Scripts & Commands

```bash
# Development
npm run dev          # Start dev server on localhost:3000

# Production
npm run build        # Create production build
npm run start        # Start production server

# Database
npm run seed         # Seed database with sample data

# Code Quality
npm run lint         # Run ESLint
```

---

## 🔒 Security & Best Practices

### Authentication
- **JWT tokens** stored in HTTP-only, secure, SameSite cookies
- **Password hashing** with bcrypt (10 rounds)
- **Separate admin authentication** — admin tokens isolated from user tokens
- **Session invalidation** on password change or account deletion

### Data Protection
- **Input validation** on all API endpoints with Zod schemas
- **SQL/NoSQL injection prevention** — parameterized queries, regex escaping
- **XSS protection** — React's built-in escaping + sanitized user content
- **Rate limiting ready** — structure supports adding rate limiters

### API Security
- **Authentication middleware** — `verifyAuth()` and `verifyAdmin()` helpers
- **Authorization checks** — users can only access their own data
- **Soft delete** — user data preserved for audit trails
- **Blocked email list** — prevents re-registration of deleted accounts

### Deployment Safety
- Environment variables for all secrets
- No sensitive data in client bundles
- HTTPS enforced in production
- Secure cookie flags enabled

---

## ⚡ Performance & Scalability

### Current Optimizations
- **Server Components** — Reduced client-side JavaScript
- **Image optimization** — Next.js Image component with lazy loading
- **Database indexes** — Created on frequently queried fields
- **Connection pooling** — MongoDB connection reuse

### Caching Strategy
- **Static generation** — Category pages, product listings
- **Client-side caching** — SWR for data fetching with stale-while-revalidate
- **LocalStorage** — Cart persistence without server round-trips

### Future Scalability
- **CDN integration** — Move product images to Cloudinary/S3
- **Redis caching** — Session storage and API response caching
- **Database sharding** — Horizontal scaling for high traffic
- **Edge functions** — Deploy API routes closer to users

---

## 📸 Screenshots

> Add screenshots of your deployed application here:
> - Homepage with hero slider
> - Product listing page
> - Product detail with reviews
> - Shopping cart
> - Checkout flow
> - Admin dashboard
> - Order management

---

## 🗺️ Roadmap

### In Progress
- [ ] Payment gateway integration (Stripe/Razorpay)
- [ ] Order email notifications
- [ ] Inventory management alerts

### Planned
- [ ] Multi-vendor marketplace support
- [ ] Product variants (size, color)
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Internationalization (i18n)
- [ ] PWA support

### Considering
- [ ] AI-powered product recommendations
- [ ] Live chat support
- [ ] Subscription/recurring orders

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards
- TypeScript strict mode enabled
- ESLint for code quality
- Consistent naming conventions (camelCase for variables, PascalCase for components)
- Meaningful commit messages

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Built with Kiro, ❤️ and dedication in India 🇮🇳.

**Questions? Issues? Feature requests?**  
Open an issue or reach out — happy to help!

---

<p align="center">
  <b>If this project helped you, consider giving it a ⭐</b>
</p>
