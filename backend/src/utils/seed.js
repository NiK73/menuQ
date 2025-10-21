/**
 * Seed script to create sample data for testing
 * Run with: node src/utils/seed.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Create a sample tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: 'Demo Restaurant',
        subdomain: 'demo',
        theme: {
          primaryColor: '#dc2626',
          secondaryColor: '#ef4444',
          backgroundColor: '#ffffff',
          textColor: '#1f2937',
        },
      },
    });
    console.log('✅ Created tenant:', tenant.name);

    // Create an admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
      data: {
        email: 'admin@demo.com',
        password: hashedPassword,
        name: 'Admin User',
        tenantId: tenant.id,
        role: 'ADMIN',
      },
    });
    console.log('✅ Created admin user:', admin.email);

    // Create menu categories
    const starters = await prisma.menuCategory.create({
      data: {
        tenantId: tenant.id,
        name: 'Starters',
        description: 'Appetizers to start your meal',
        position: 1,
      },
    });

    const mainCourse = await prisma.menuCategory.create({
      data: {
        tenantId: tenant.id,
        name: 'Main Course',
        description: 'Our signature main dishes',
        position: 2,
      },
    });

    const desserts = await prisma.menuCategory.create({
      data: {
        tenantId: tenant.id,
        name: 'Desserts',
        description: 'Sweet treats to end your meal',
        position: 3,
      },
    });

    const beverages = await prisma.menuCategory.create({
      data: {
        tenantId: tenant.id,
        name: 'Beverages',
        description: 'Refreshing drinks',
        position: 4,
      },
    });

    console.log('✅ Created categories');

    // Create menu items
    const items = [
      // Starters
      {
        categoryId: starters.id,
        name: 'Vegetable Spring Rolls',
        description: 'Crispy rolls filled with fresh vegetables',
        price: 120,
        tags: ['VEG', 'BESTSELLER'],
        position: 1,
      },
      {
        categoryId: starters.id,
        name: 'Chicken Wings',
        description: 'Spicy chicken wings with special sauce',
        price: 180,
        tags: ['NON-VEG', 'SPICY'],
        position: 2,
      },
      {
        categoryId: starters.id,
        name: 'Paneer Tikka',
        description: 'Grilled cottage cheese with Indian spices',
        price: 150,
        tags: ['VEG', 'CHEF_SPECIAL'],
        position: 3,
      },

      // Main Course
      {
        categoryId: mainCourse.id,
        name: 'Butter Chicken',
        description: 'Creamy tomato-based curry with tender chicken',
        price: 280,
        tags: ['NON-VEG', 'BESTSELLER'],
        position: 1,
      },
      {
        categoryId: mainCourse.id,
        name: 'Paneer Butter Masala',
        description: 'Rich and creamy cottage cheese curry',
        price: 220,
        tags: ['VEG', 'BESTSELLER'],
        position: 2,
      },
      {
        categoryId: mainCourse.id,
        name: 'Biryani',
        description: 'Fragrant rice with aromatic spices',
        price: 250,
        tags: ['NON-VEG', 'CHEF_SPECIAL', 'SPICY'],
        position: 3,
      },
      {
        categoryId: mainCourse.id,
        name: 'Dal Makhani',
        description: 'Slow-cooked black lentils with butter',
        price: 180,
        tags: ['VEG'],
        position: 4,
      },

      // Desserts
      {
        categoryId: desserts.id,
        name: 'Gulab Jamun',
        description: 'Sweet dumplings in sugar syrup',
        price: 80,
        tags: ['VEG', 'BESTSELLER'],
        position: 1,
      },
      {
        categoryId: desserts.id,
        name: 'Ice Cream',
        description: 'Assorted flavors',
        price: 100,
        tags: ['VEG'],
        position: 2,
      },

      // Beverages
      {
        categoryId: beverages.id,
        name: 'Mango Lassi',
        description: 'Refreshing yogurt-based mango drink',
        price: 80,
        tags: ['VEG', 'BESTSELLER'],
        position: 1,
      },
      {
        categoryId: beverages.id,
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea',
        price: 40,
        tags: ['VEG'],
        position: 2,
      },
      {
        categoryId: beverages.id,
        name: 'Fresh Lime Soda',
        description: 'Fizzy lime drink',
        price: 60,
        tags: ['VEG'],
        position: 3,
      },
    ];

    for (const item of items) {
      await prisma.menuItem.create({ data: item });
    }
    console.log('✅ Created menu items');

    // Create some tables
    const tables = [];
    for (let i = 1; i <= 10; i++) {
      const table = await prisma.table.create({
        data: {
          tenantId: tenant.id,
          tableNumber: i.toString(),
        },
      });
      tables.push(table);
    }
    console.log('✅ Created 10 tables');

    console.log('\n🎉 Seeding completed successfully!\n');
    console.log('📝 Login credentials:');
    console.log('   Email: admin@demo.com');
    console.log('   Password: admin123');
    console.log('\n🔗 Access URLs:');
    console.log(`   Menu: http://localhost:3000/menu/${tenant.id}/${tables[0].id}`);
    console.log('   Admin: http://localhost:3000/login');
    console.log(`\n🆔 Tenant ID: ${tenant.id}`);
    console.log(`🔑 Table IDs: ${tables[0].id} through ${tables[9].id}\n`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();

