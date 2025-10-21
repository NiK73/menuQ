/**
 * Quick Setup: Create Default Super Admin
 * 
 * Usage: node src/utils/setup-super-admin.js
 * 
 * Creates a default super admin with credentials:
 * Email: admin@menuqr.com
 * Password: SuperAdmin123!
 * 
 * IMPORTANT: Change the password after first login!
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function setupSuperAdmin() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🔐 SETTING UP SUPER ADMIN 🔐          ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  const defaultEmail = 'admin@menuqr.com';
  const defaultPassword = 'SuperAdmin123!';
  const defaultName = 'Super Admin';

  try {
    // Check if super admin already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: defaultEmail }
    });

    if (existingUser) {
      console.log('✅ Super admin already exists!');
      console.log('📋 Details:');
      console.log('  Email:', defaultEmail);
      console.log('  Role:', existingUser.role);
      console.log('\n🔑 Use these credentials to login:');
      console.log('  Email: admin@menuqr.com');
      console.log('  Password: SuperAdmin123!');
      console.log('\n💡 If you forgot your password, delete this user from the database and run this script again.');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // Create super admin user
    const superAdmin = await prisma.user.create({
      data: {
        name: defaultName,
        email: defaultEmail,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        tenantId: null // Super admins don't belong to any tenant
      }
    });

    console.log('✅ Super Admin created successfully!\n');
    console.log('📋 Details:');
    console.log('  ID:', superAdmin.id);
    console.log('  Name:', superAdmin.name);
    console.log('  Email:', superAdmin.email);
    console.log('  Password: SuperAdmin123!');
    console.log('  Role:', superAdmin.role);
    console.log('\n⚠️  IMPORTANT: Change the password after first login!');
    console.log('\n🔑 Next Steps:');
    console.log('\n1️⃣  Login to get your token:');
    console.log('   curl -X POST http://localhost:5000/api/auth/login \\');
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{"email": "admin@menuqr.com", "password": "SuperAdmin123!"}\'');
    console.log('\n2️⃣  Use the token to create cafes:');
    console.log('   curl -X POST http://localhost:5000/api/tenants \\');
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -H "Authorization: Bearer YOUR_TOKEN" \\');
    console.log('     -d \'{"name": "Blue Cafe", "subdomain": "bluecafe", ...}\'');
    console.log('\n3️⃣  Or use the automated onboarding:');
    console.log('   See AUTHENTICATION_GUIDE.md for complete instructions');
    console.log('');

  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

setupSuperAdmin();

