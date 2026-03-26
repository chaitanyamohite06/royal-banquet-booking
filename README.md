# Royal Banquet Halls - Pune 🏰

Complete banquet booking system for Royal Banquet Halls with 10 branches across Pune.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL (running locally)
- Redis (cloud instance configured)

### Installation

1. **Backend Setup**
```bash
cd backend
npm install
npm run prisma:migrate
npm run prisma:generate
npm run seed
npm run dev
```

2. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

### Access URLs
- **Frontend**: http://localhost:3002
- **Backend API**: http://localhost:4000
- **Database**: Prisma Studio (`npm run prisma:studio`)

## 🔐 Login Credentials

### Admin Access
- **Email**: admin@royalbanquet.com
- **Password**: admin123

### Customer Registration
- Register any email/password for customer access

## 🏛️ Branch Locations

1. Royal Koregaon Park (Capacity: 500)
2. Royal Kalyani Nagar (Capacity: 300)
3. Royal Viman Nagar (Capacity: 400)
4. Royal Magarpatta (Capacity: 350)
5. Royal Wakad (Capacity: 250)
6. Royal Hinjewadi (Capacity: 600)
7. Royal Pimpri (Capacity: 200)
8. Royal Chinchwad (Capacity: 280)
9. Royal Kothrud (Capacity: 150)
10. Royal Camp (Capacity: 180)

## 🎯 Features

### Customer Features
- ✅ Browse 10 banquet hall locations
- ✅ Check availability calendar
- ✅ Online booking with instant confirmation
- ✅ Multiple payment options (Stripe, UPI, Offline)
- ✅ Event type selection (Wedding, Birthday, Corporate)

### Branch Manager Features
- ✅ Login to manage branch
- ✅ Update branch information
- ✅ Upload photos
- ✅ Add offline bookings
- ✅ View booking statistics
- ✅ Manage hall availability

### Admin Features
- ✅ Super admin dashboard
- ✅ Analytics for all branches
- ✅ Revenue tracking
- ✅ User management

## 💳 Payment Integration

- **Stripe**: Test mode configured
- **UPI QR**: Branch-specific QR codes
- **Offline**: Pay at branch option

## 📧 Email Service

- **Gmail SMTP**: Configured for notifications
- **Booking confirmations**
- **Payment receipts**

## 🗄️ Database Schema

- **Users**: Customer, Branch Manager, Super Admin roles
- **Branches**: 10 Pune locations with halls
- **Events**: Wedding, Birthday, Corporate, Other
- **Bookings**: Online and offline booking management

## 🎨 Tech Stack

### Backend
- **Node.js + Express**
- **Prisma ORM + PostgreSQL**
- **JWT Authentication**
- **Nodemailer (Gmail)**
- **Cloudinary (Images)**
- **Stripe (Payments)**

### Frontend
- **Next.js 14 + TypeScript**
- **Tailwind CSS**
- **Lucide React (Icons)**
- **React Hook Form**

## 🌟 Project Highlights

- **Multi-branch management** system
- **Role-based access control**
- **Real-time availability** checking
- **Modern responsive design**
- **Production-ready** configuration

## 📱 Responsive Design

- Mobile-first approach
- Tablet and desktop optimized
- Beautiful gradient UI theme
- Smooth animations and transitions

## 🔧 Development Commands

```bash
# Backend
npm run dev          # Start development server
npm run prisma:migrate  # Run database migrations
npm run prisma:studio   # Open database studio
npm run seed         # Seed sample data

# Frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
```

## 🚀 Deployment

- **Frontend**: Vercel, Netlify
- **Backend**: Render, Heroku, DigitalOcean
- **Database**: PostgreSQL cloud service
- **Redis**: Cloud Redis instance

---

🎉 **Royal Banquet Halls - Your Premium Event Destination in Pune!**
