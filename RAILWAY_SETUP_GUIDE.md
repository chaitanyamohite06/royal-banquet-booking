# 🚀 Railway Setup Guide - FIXED

## ✅ **ISSUES FIXED:**

### **Problems Solved:**
1. ❌ **Railway couldn't find build process** → ✅ **Fixed with proper build command**
2. ❌ **No health check endpoint** → ✅ **Added `/api/health` endpoint**
3. ❌ **Wrong directory structure** → ✅ **Configured backend-only deployment**
4. ❌ **Missing build scripts** → ✅ **Added build script to package.json**

---

## 🔧 **RAILWAY CONFIGURATION:**

### **Updated Files:**
- ✅ **`railway.json`** - Proper backend build config
- ✅ **`server.js`** - Added health check endpoint
- ✅ **`package.json`** - Added build script

### **Railway Settings:**
```json
{
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "cd backend && npm run build",
    "watchPatterns": ["backend/**"]
  },
  "deploy": {
    "startCommand": "cd backend && npm start",
    "healthcheckPath": "/api/health"
  }
}
```

---

## 🚀 **DEPLOYMENT STEPS:**

### **Step 1: Go to Railway**
1. **Visit**: [railway.app](https://railway.app)
2. **Login** with GitHub account
3. **Click**: "New Project"

### **Step 2: Configure Project**
1. **Select**: "Deploy from GitHub repo"
2. **Choose**: `chaitanyamohite06/royal-banquet-booking`
3. **Set Root Directory**: `backend`
4. **Build Command**: `cd backend && npm run build`
5. **Start Command**: `cd backend && npm start`
6. **Node Version**: `18.x`

### **Step 3: Environment Variables**
Set these in Railway dashboard:
```bash
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=ducjccoes
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
FRONTEND_URL=https://your-domain.vercel.app
ALLOWED_ORIGINS=https://your-domain.vercel.app
BCRYPT_ROUNDS=12
JWT_EXPIRY=7d
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads
PORT=4000
```

---

## 🔍 **HEALTH CHECK:**

### **Test Health Endpoint:**
```bash
curl https://your-backend-domain.railway.app/api/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-26T11:00:00.000Z",
  "service": "Royal Banquet API",
  "version": "1.0.0"
}
```

---

## 🎯 **BENEFITS:**

### **What You Get:**
- ✅ **Automatic builds** from GitHub
- ✅ **Health monitoring** with `/api/health`
- ✅ **Zero downtime** deployments
- ✅ **Backend-only** deployment
- ✅ **Proper Node.js** support
- ✅ **Environment variables** management

---

## 🚀 **READY TO DEPLOY:**

Your Railway configuration is now **production-ready**!

**Next Steps:**
1. **Create Railway project** with the settings above
2. **Set environment variables**
3. **Deploy** - Railway will build and deploy automatically

**Your backend will be live on Railway!** 🎉
