const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function testManagerLogin() {
  try {
    console.log('🧪 Testing Manager Login Process...');
    
    // Get all branch managers
    const managers = await prisma.user.findMany({
      where: { role: 'BRANCH_MANAGER' },
      include: { branch: true }
    });
    
    console.log(`📊 Found ${managers.length} branch managers:\n`);
    
    for (const manager of managers) {
      console.log('👤 Manager Details:');
      console.log(`   Email: ${manager.email}`);
      console.log(`   Name: ${manager.name}`);
      console.log(`   Branch: ${manager.branch?.name}`);
      console.log(`   Role: ${manager.role}`);
      console.log(`   Branch ID: ${manager.branchId}`);
      console.log(`   Has Password: ${!!manager.password}`);
      console.log(`   Password Hash Length: ${manager.password?.length}`);
      console.log(`   Created: ${manager.createdAt}`);
      console.log('');
      
      // Test if this manager can login with a common password
      const testPasswords = ['manager123', 'password', 'admin123', '123456', 'branch123'];
      
      for (const testPwd of testPasswords) {
        try {
          const isValid = await bcrypt.compare(testPwd, manager.password);
          if (isValid) {
            console.log(`✅ SUCCESS! Manager can login with password: "${testPwd}"`);
            console.log(`🔗 Try logging in with: ${manager.email} / ${testPwd}`);
            console.log('');
            break;
          }
        } catch (error) {
          // Skip this password test
        }
      }
    }
    
    console.log('💡 If none of the common passwords worked, you need to:');
    console.log('   1. Check what password you actually set in the admin panel');
    console.log('   2. Or update the manager password through the admin panel');
    console.log('   3. Or create a new manager with a known password');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testManagerLogin();
