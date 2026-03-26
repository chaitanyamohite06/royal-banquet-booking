const { PrismaClient } = require('@prisma/client');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function debugCloudinary() {
  try {
    console.log('🔍 Debugging Cloudinary Images...');
    console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
    
    // 1. Check all images in the folder
    console.log('\n📁 All images in royal-banquet-halls folder:');
    const allImages = await cloudinary.search
      .expression('folder:"royal-banquet-halls"')
      .sort_by('created_at', 'desc')
      .max_results(50)
      .execute();
    
    console.log(`Found ${allImages.resources.length} total images:`);
    allImages.resources.forEach((resource, index) => {
      console.log(`${index + 1}. ${resource.public_id}`);
      console.log(`   Tags: ${resource.tags.join(', ') || 'No tags'}`);
      console.log(`   Created: ${resource.created_at}`);
      console.log(`   URL: ${resource.secure_url}`);
      console.log('');
    });
    
    // 2. Check images by category
    const categories = ['weddings', 'birthdays', 'corporate', 'anniversary'];
    
    for (const category of categories) {
      console.log(`\n🎯 Checking ${category} images:`);
      
      const categoryImages = await cloudinary.search
        .expression(`folder:"royal-banquet-halls" AND tags:${category}`)
        .sort_by('created_at', 'desc')
        .max_results(50)
        .execute();
      
      console.log(`Found ${categoryImages.resources.length} ${category} images:`);
      categoryImages.resources.forEach((resource, index) => {
        console.log(`${index + 1}. ${resource.public_id}`);
        console.log(`   Tags: ${resource.tags.join(', ')}`);
        console.log(`   URL: ${resource.secure_url}`);
      });
    }
    
    // 3. Test API endpoint directly
    console.log('\n🌐 Testing API endpoint...');
    const response = await fetch(`http://localhost:4000/api/upload/images/weddings`);
    console.log('API Response Status:', response.status);
    const apiImages = await response.json();
    console.log('API returned:', apiImages.length, 'images');
    
  } catch (error) {
    console.error('❌ Debug error:', error.message);
  }
}

debugCloudinary();
