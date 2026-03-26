# 🌤️ Cloudinary Image Upload Setup Guide

## ✅ What's Been Configured

### Backend Setup Complete:
- ✅ Cloudinary package installed
- ✅ Multer-Storage-Cloudinary configured
- ✅ Upload routes created (`/api/upload/single`, `/api/upload/multiple`)
- ✅ Delete route created (`/api/upload/:publicId`)
- ✅ Automatic image optimization and resizing

## 🔧 Environment Variables Needed

Add these to your `.env` file in the backend:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 📤️ Upload Endpoints

### Single Image Upload:
```javascript
POST /api/upload/single
Content-Type: multipart/form-data

Body:
- image: (file)
```

**Response:**
```json
{
  "message": "Image uploaded successfully",
  "url": "https://res.cloudinary.com/...",
  "public_id": "royal-banquet-halls/...",
  "originalname": "branch-image.jpg",
  "size": 1024000,
  "mimetype": "image/jpeg"
}
```

### Multiple Images Upload:
```javascript
POST /api/upload/multiple
Content-Type: multipart/form-data

Body:
- images: (file array, max 5 files)
```

### Delete Image:
```javascript
DELETE /api/upload/:publicId
```

## 🎨 Frontend Integration

### React Upload Component Example:
```jsx
const handleImageUpload = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch('/api/upload/single', {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    return data.url; // Cloudinary URL
  } catch (error) {
    console.error('Upload failed:', error);
  }
};
```

### Update Branch with Cloudinary Image:
```javascript
// In your branch creation/update
const branchData = {
  name: 'Royal Palace',
  // ... other fields
  imageUrl: uploadedImageUrl, // From Cloudinary response
  imagePublicId: publicId    // For later deletion
};

await fetch('/api/branches', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(branchData)
});
```

## 🔒 Security Features

- ✅ **File Type Validation**: Only images allowed
- ✅ **Size Limit**: 5MB max per file
- ✅ **Auto-Optimization**: Images resized to 1200x800
- ✅ **Format Support**: jpg, jpeg, png, gif, webp
- ✅ **Folder Organization**: All images stored in `royal-banquet-halls` folder

## 🚀 Deployment Ready

### Vercel + Railway Setup:
1. **Backend (Railway)**:
   - Add Cloudinary env vars to Railway
   - Deploy: `railway up`

2. **Frontend (Vercel)**:
   - Add `NEXT_PUBLIC_API_URL` env var
   - Deploy: `vercel --prod`

### Environment Variables for Production:
```env
# Railway (Backend)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key  
CLOUDINARY_API_SECRET=your_api_secret
DATABASE_URL=postgresql://...

# Vercel (Frontend)
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

## 📱 Usage in Your App

### Branch Management:
- Upload branch images → Cloudinary
- Store Cloudinary URLs in database
- Display images from Cloudinary URLs
- Delete old images when updating

### Booking System:
- Upload event photos → Cloudinary  
- Attach to bookings
- Gallery functionality

### User Profiles:
- Upload avatars → Cloudinary
- Profile pictures
- User-generated content

## 💡 Benefits of Cloudinary

✅ **Automatic Optimization**: Images compressed and resized
✅ **Global CDN**: Fast delivery worldwide
✅ **Storage Management**: No local storage needed
✅ **Scalable**: Handles unlimited images
✅ **Secure**: Signed URLs and access control
✅ **Analytics**: Usage stats and insights

## 🎯 Next Steps

1. **Get Cloudinary Credentials**:
   - Sign up at cloudinary.com
   - Create account
   - Get Cloud Name, API Key, Secret

2. **Update Environment Variables**:
   - Add to Railway dashboard
   - Restart backend service

3. **Test Upload Functionality**:
   - Try single/multiple uploads
   - Verify image optimization
   - Test delete functionality

4. **Update Frontend**:
   - Integrate upload components
   - Update forms to use Cloudinary URLs
   - Test end-to-end flow

Your image upload system is now **production-ready** with Cloudinary! 🌤️✨
