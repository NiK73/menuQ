/**
 * Create Super Admin User
 * This script creates a super admin who can manage all tenants
 * 
 * Usage: node src/utils/create-super-admin.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function createSuperAdmin() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🔐 CREATE SUPER ADMIN USER 🔐          ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  try {
    // Get super admin details
    const name = await question('Super Admin Name: ');
    const email = await question('Super Admin Email: ');
    const password = await question('Super Admin Password (min 8 chars): ');

    // Validate inputs
    if (!name || !email || !password) {
      console.error('❌ All fields are required!');
      process.exit(1);
    }

    if (password.length < 8) {
      console.error('❌ Password must be at least 8 characters!');
      process.exit(1);
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      console.error('❌ User with this email already exists!');
      process.exit(1);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create super admin user
    const superAdmin = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        tenantId: null // Super admins don't belong to any tenant
      }
    });

    console.log('\n✅ Super Admin created successfully!\n');
    console.log('📋 Details:');
    console.log('  ID:', superAdmin.id);
    console.log('  Name:', superAdmin.name);
    console.log('  Email:', superAdmin.email);
    console.log('  Role:', superAdmin.role);
    console.log('\n🔑 Next Steps:');
    console.log('  1. Login to get your token:');
    console.log('     POST http://localhost:5000/api/auth/login');
    console.log('     Body: { "email": "' + email + '", "password": "YOUR_PASSWORD" }');
    console.log('\n  2. Use the token to create tenants:');
    console.log('     POST http://localhost:5000/api/tenants');
    console.log('     Header: Authorization: Bearer YOUR_TOKEN');
    console.log('\n  3. Or use the automated onboarding script:');
    console.log('     node onboard-new-cafe.js');
    console.log('');

  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    rl.close();
  }
}

createSuperAdmin();

