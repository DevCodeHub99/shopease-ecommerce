<div align="center">

# 🛒 ShopEase

### *The E-Commerce Platform You'd Actually Want to Use*

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-CDN-3448C5?style=for-the-badge&logo=cloudinary)](https://cloudinary.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

**[Live Demo](https://shopease-ecommerce-mu.vercel.app/) · [Report Bug](../../issues) · [Request Feature](../../issues)**

</div>

---

## 🎬 TL;DR

> A **production-ready** e-commerce platform with everything you need:
> - 🛍️ Full shopping experience (cart, checkout, orders, wishlist)
> - 👨‍💼 Complete admin dashboard (analytics, inventory, users)
> - 🔐 Enterprise-grade security (JWT, 2FA, separate admin auth)
> - ☁️ Cloudinary CDN for blazing-fast images
> - � Mobile-first, responsive design

**Clone → Configure → Deploy → Profit** 💰

---

## 🤔 Why Does This Exist?

Most e-commerce templates are either **too basic** (no user accounts, no admin), **too complex** (10 config files, abstract factories), or **not production-ready** (security? what's that?).

**ShopEase hits the sweet spot.** Real features. Clean code. Actually deployable.

---

## ✨ Features

| 🛍️ Customer Side | �‍💼 Admin Side |
|------------------|----------------|
| ✅ Product catalog with filters | ✅ Revenue analytics dashboard |
| ✅ Real-time search | ✅ Product management (CRUD) |
| ✅ Persistent shopping cart | ✅ Order management |
| ✅ Multi-step checkout | ✅ User management |
| ✅ Order tracking | ✅ Banner/hero management |
| ✅ Wishlist | ✅ Category management |
| ✅ Product reviews & ratings | ✅ Coupon system |
| ✅ Recently viewed products | ✅ Low stock alerts |
| ✅ Coupon/discount codes | ✅ Image uploads (Cloudinary) |
| ✅ Multiple addresses | |

### 🔐 Security Features
- JWT in HTTP-only cookies (not localStorage!)
- Email verification with OTP
- Optional 2FA via email
- Secure password reset flow
- Login activity tracking with device/location
- Separate admin authentication system

---

## 🏗️ Architecture


### System Overview

```
                                    ┌─────────────────┐
                                    │   👤 Customer   │
                                    │   👨‍💼 Admin      │
                                    └────────┬────────┘
                                             │
                                             ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                              🌐 BROWSER                                     │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                         Next.js App Router                          │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │   │
│  │  │  Pages   │  │Components│  │  Hooks   │  │ Context Providers │   │   │
│  │  │ /products│  │ProductCard│ │ useCart  │  │ AuthContext      │   │   │
│  │  │ /cart    │  │Header    │  │ useAuth  │  │ CartContext      │   │   │
│  │  │ /admin/* │  │Footer    │  │          │  │ WishlistContext  │   │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘   │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘
                                             │
                                             ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                          ⚡ API LAYER (Next.js Routes)                      │
│                                                                             │
│   📁 /api/auth/*           📁 /api/products/*      📁 /api/admin/*         │
│   ├── login, register      ├── [slug]              ├── stats               │
│   ├── verify-email         ├── search              ├── products, orders    │
│   ├── forgot-password      └── reviews             ├── users, banners      │
│   ├── two-factor                                   └── coupons             │
│   └── profile-picture      📁 /api/orders/*                                │
│                            └── create, [id]        📁 /api/upload/*        │
│   📁 /api/wishlist/*                               └── cloudinary          │
│   └── toggle               📁 /api/coupons/*                               │
│                            └── validate                                    │
└────────────────────────────────────────────────────────────────────────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    ▼                        ▼                        ▼
          ┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
          │   🗄️ MongoDB    │      │  ☁️ Cloudinary  │      │  📧 SMTP Email  │
          │                 │      │                 │      │                 │
          │ • users         │      │ • products      │      │ • Welcome       │
          │ • products      │      │ • banners       │      │ • OTP verify    │
          │ • orders        │      │ • categories    │      │ • Password reset│
          │ • reviews       │      │ • profiles      │      │ • Order confirm │
          │ • coupons       │      │                 │      │                 │
          │ • banners       │      │ Auto-optimized: │      │                 │
          │ • categories    │      │ WebP/AVIF, CDN  │      │                 │
          └─────────────────┘      └─────────────────┘      └─────────────────┘
```

---

### 📸 Media Flow (Cloudinary)

No more base64 blobs in your database! 🎉

```
┌─────────────────────────────────────────────────────────────────────────────┐
│   📤 UPLOAD                                                                  │
│                                                                              │
│   User selects ──▶ Browser Base64 ──▶ API /upload ──▶ Cloudinary            │
│      image           (temporary)                        │                    │
│                                                         ▼                    │
│                                              • Compress & optimize           │
│                                              • Convert to WebP/AVIF          │
│                                              • Distribute to global CDN      │
│                                                         │                    │
│                                                         ▼                    │
│                                              MongoDB stores ONLY the URL     │
│                                              (not the image data!)           │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│   📥 DISPLAY                                                                 │
│                                                                              │
│   Next.js <Image> ──▶ Cloudinary CDN ──▶ Nearest edge server ──▶ 🚀 Fast!   │
│                                                                              │
│   Mumbai user → Mumbai CDN    NYC user → NYC CDN    London → London CDN     │
└─────────────────────────────────────────────────────────────────────────────┘
```

| Before (Base64 in DB) | After (Cloudinary) |
|----------------------|-------------------|
| 🐌 3-5 sec page load | ⚡ < 1 sec |
| 💾 Bloated database | 🪶 Tiny (URLs only) |
| 📷 Original format | 📷 Auto WebP/AVIF |
| 🌍 Single server | 🌍 Global CDN |

---

### 🔐 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│   👤 USER AUTH                                                               │
│                                                                              │
│   Registration: [Sign Up] ──▶ [Email OTP] ──▶ [Verify] ──▶ [Active!]        │
│                                                                              │
│   Login:        [Email + Pass] ──▶ [Validate] ──▶ [JWT Cookie] ──▶ [Done!]  │
│                                                                              │
│   Login + 2FA:  [Email + Pass] ──▶ [OTP Sent] ──▶ [Enter OTP] ──▶ [JWT]     │
│                                                                              │
│   Reset:        [Forgot] ──▶ [OTP Email] ──▶ [Verify] ──▶ [New Password]    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│   👨‍💼 ADMIN AUTH (Completely Separate!)                                      │
│                                                                              │
│   • Different route:     /admin/login (not /login)                          │
│   • Different API:       /api/admin/auth/* (not /api/auth/*)                │
│   • Different cookie:    admin-token (not auth-token)                       │
│                                                                              │
│   🛡️ Admin on /login? → "Invalid credentials" (no info leakage)             │
│   🛡️ User on /admin/login? → "Invalid credentials"                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
shopease/
├── 📂 app/
│   ├── page.tsx                    # Homepage
│   ├── products/                   # Catalog & product detail
│   ├── cart/                       # Shopping cart
│   ├── checkout/                   # Checkout flow
│   ├── account/                    # User dashboard (orders, addresses, 2FA, etc.)
│   ├── admin/                      # Admin dashboard (analytics, CRUD, users)
│   ├── login/, register/           # Auth pages
│   └── api/                        # 40+ API endpoints
│       ├── auth/                   # 17 auth routes
│       ├── admin/                  # Admin endpoints
│       ├── products/, orders/      # Core endpoints
│       └── upload/                 # Cloudinary
├── 📂 components/                  # React components + shadcn/ui
├── 📂 lib/                         # Utilities (mongodb, cloudinary, auth, email)
└── 📂 scripts/                     # Database seeder
```

---

## 🛠️ Tech Stack

| Frontend | Backend |
|----------|---------|
| Next.js 16 (App Router) | Next.js API Routes |
| React 19 | MongoDB 7 |
| TypeScript 5 | Cloudinary CDN |
| Tailwind CSS 4 | Jose (JWT) |
| Radix UI + shadcn/ui | Bcrypt.js |
| SWR, React Hook Form, Zod | Nodemailer |
| Recharts (admin charts) | |

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/shopease.git
cd shopease && npm install
```

### 2. Configure `.env.local`
```env
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/
MONGODB_DB_NAME=shopease

# Auth
JWT_SECRET=your-super-secret-key-minimum-32-characters

# Cloudinary (from cloudinary.com/console)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (SMTP)
EMAIL_PROVIDER=smtp
EMAIL_FROM_NAME=ShopEase
EMAIL_FROM=noreply@yourdomain.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Seed & Run
```bash
npm run seed    # Optional: sample data
npm run dev     # Start server
```

### 4. Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopease.com | Admin@123 |
| User | test@example.com | Test@123 |

**URLs:** `localhost:3000` (store) · `localhost:3000/admin/login` (admin)

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run seed` | Seed sample data |
| `npm run lint` | ESLint |

---

## 🔒 Security

✅ JWT in HTTP-only cookies · ✅ Bcrypt password hashing · ✅ Separate admin auth  
✅ Input validation (Zod) · ✅ Generic error messages · ✅ Soft delete + audit trails

---

## 🗺️ Roadmap

- [ ] Payment gateway (Stripe/Razorpay)
- [ ] Order email notifications
- [ ] Product variants (size, color)
- [ ] Multi-vendor marketplace
- [ ] PWA support

---

## 🤝 Contributing

Fork → Branch → Commit → Push → PR

---

## 📄 License

MIT License - see [LICENSE](LICENSE)

---

<p align="center">
  Built with Kiro, ❤️ and dedication in India 🇮🇳
  <br><br>
  <b>If this helped you, drop a ⭐</b>
</p>
