require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function debugTags() {
  try {
    console.log('🔍 Debugging Cloudinary Tags...');
    console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
    
    // 1. Get all images in the folder
    console.log('\n📁 All images in royal-banquet-halls folder:');
    const allImages = await cloudinary.search
      .expression('folder:"royal-banquet-halls"')
      .sort_by('created_at', 'desc')
      .max_results(50)
      .execute();
    
    console.log(`Found ${allImages.resources.length} total images:`);
    allImages.resources.forEach((resource, index) => {
      console.log(`${index + 1}. ${resource.public_id}`);
      console.log(`   Tags: ${resource.tags ? resource.tags.join(', ') : 'No tags'}`);
      console.log(`   Created: ${resource.created_at}`);
      console.log(`   URL: ${resource.secure_url}`);
      console.log('');
    });
    
    // 2. Test search for each category
    const categories = ['weddings', 'birthdays', 'corporate', 'anniversary'];
    
    for (const category of categories) {
      console.log(`\n🎯 Testing search for "${category}":`);
      
      // Test the exact search expression used in API
      const result = await cloudinary.search
        .expression(`folder:"royal-banquet-halls" AND tags:${category}`)
        .sort_by('created_at', 'desc')
        .max_results(50)
        .execute();
      
      console.log(`Found ${result.resources.length} images:`);
      result.resources.forEach((resource, index) => {
        console.log(`${index + 1}. ${resource.public_id}`);
        console.log(`   Tags: ${resource.tags ? resource.tags.join(', ') : 'No tags'}`);
        console.log(`   URL: ${resource.secure_url}`);
      });
      
      // Also test manual filtering
      const manualFiltered = allImages.resources.filter(resource => 
        resource.tags && resource.tags.includes(category)
      );
      console.log(`Manual filtering found ${manualFiltered.length} images`);
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error.message);
  }
}

debugTags();
