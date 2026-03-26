const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'royal-banquet-halls',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [
      { width: 1200, height: 800, crop: 'limit', quality: 'auto' }
    ]
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Upload single image
router.post('/single', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { category } = req.body;
    
    // Add category tag to the uploaded image
    if (category) {
      try {
        await cloudinary.uploader.add_tag(category, req.file.filename);
        console.log(`✅ Added tag "${category}" to image ${req.file.filename}`);
      } catch (tagError) {
        console.error('❌ Failed to add tag:', tagError.message);
        // Continue anyway - the image is uploaded, just not tagged
      }
    }

    res.json({
      message: 'Image uploaded successfully',
      url: req.file.path,
      public_id: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Upload multiple images
router.post('/multiple', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const { category } = req.body;
    const uploadedFiles = req.files.map(file => ({
      url: file.path,
      public_id: file.filename,
      originalname: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));

    // Add category tag to all uploaded images
    if (category) {
      for (const file of req.files) {
        try {
          await cloudinary.uploader.add_tag(category, file.filename);
          console.log(`✅ Added tag "${category}" to image ${file.filename}`);
        } catch (tagError) {
          console.error(`❌ Failed to add tag to ${file.filename}:`, tagError.message);
          // Continue anyway
        }
      }
    }

    res.json({
      message: 'Images uploaded successfully',
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload images' });
  }
});

// Get images by category from Cloudinary
router.get('/images/:category', async (req, res) => {
  try {
    const { category } = req.params;
    console.log(`🔍 Searching for images in category: ${category}`);
    
    // Try multiple search strategies
    let images = [];
    
    // Strategy 1: Search by folder and tag
    try {
      const result = await cloudinary.search
        .expression(`folder:"royal-banquet-halls" AND tags:${category}`)
        .sort_by('created_at', 'desc')
        .max_results(50)
        .execute();
      
      images = result.resources.map(resource => ({
        id: resource.public_id,
        url: resource.secure_url,
        title: resource.display_name || `${category.charAt(0).toUpperCase() + category.slice(1)} Event`,
        category: category,
        uploadedAt: resource.created_at,
        public_id: resource.public_id
      }));
      
      console.log(`✅ Strategy 1 found ${images.length} images`);
    } catch (searchError) {
      console.error('❌ Strategy 1 failed:', searchError.message);
    }
    
    // Strategy 2: If no results, try searching all images in folder
    if (images.length === 0) {
      try {
        const result = await cloudinary.search
          .expression('folder:"royal-banquet-halls"')
          .sort_by('created_at', 'desc')
          .max_results(50)
          .execute();
        
        // Filter by category tag manually
        const allImages = result.resources.filter(resource => 
          resource.tags && resource.tags.includes(category)
        );
        
        images = allImages.map(resource => ({
          id: resource.public_id,
          url: resource.secure_url,
          title: resource.display_name || `${category.charAt(0).toUpperCase() + category.slice(1)} Event`,
          category: category,
          uploadedAt: resource.created_at,
          public_id: resource.public_id
        }));
        
        console.log(`✅ Strategy 2 found ${images.length} images`);
      } catch (searchError2) {
        console.error('❌ Strategy 2 failed:', searchError2.message);
      }
    }
    
    // Strategy 3: If still no results, try without folder restriction
    if (images.length === 0) {
      try {
        const result = await cloudinary.search
          .expression(`tags:${category}`)
          .sort_by('created_at', 'desc')
          .max_results(50)
          .execute();
        
        images = result.resources.map(resource => ({
          id: resource.public_id,
          url: resource.secure_url,
          title: resource.display_name || `${category.charAt(0).toUpperCase() + category.slice(1)} Event`,
          category: category,
          uploadedAt: resource.created_at,
          public_id: resource.public_id
        }));
        
        console.log(`✅ Strategy 3 found ${images.length} images`);
      } catch (searchError3) {
        console.error('❌ Strategy 3 failed:', searchError3.message);
      }
    }
    
    console.log(`📊 Final result: ${images.length} images for category ${category}`);
    res.json(images);
    
  } catch (error) {
    console.error('❌ Fetch images error:', error.message);
    res.status(500).json({ error: 'Failed to fetch images' });
  }
});

// Delete image from Cloudinary
router.delete('/:publicId', async (req, res) => {
  try {
    const { publicId } = req.params;
    
    await cloudinary.uploader.destroy(publicId);
    
    res.json({
      message: 'Image deleted successfully',
      publicId
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

module.exports = router;
