/**
 * Automated Cafe Onboarding Script
 * 
 * Usage:
 * node onboard-new-cafe.js
 * 
 * This script will:
 * 1. Create a new tenant (cafe)
 * 2. Create an admin user
 * 3. Add sample categories and menu items
 * 4. Create tables with QR codes
 */

const axios = require('axios');
const readline = require('readline');

const API_BASE = 'http://localhost:5000/api';
let token = '';
let tenantId = '';

// Readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function getCafeDetails() {
  log('\n🏪 CAFE ONBOARDING - Step 1: Basic Details\n', 'cyan');
  
  const name = await question('Cafe Name (e.g., "Blue Cafe"): ');
  const subdomain = await question('Subdomain (e.g., "bluecafe" - must be unique): ');
  const email = await question('Contact Email: ');
  const phone = await question('Phone Number: ');
  const address = await question('Address: ');
  const primaryColor = await question('Primary Color (hex, e.g., "#2563eb" or press Enter for default orange): ') || '#f97316';

  return {
    name,
    subdomain: subdomain.toLowerCase().replace(/[^a-z0-9]/g, ''),
    email,
    phone,
    address,
    theme: { primaryColor }
  };
}

async function getAdminDetails() {
  log('\n👤 Step 2: Admin User Details\n', 'cyan');
  
  const username = await question('Admin Username: ');
  const email = await question('Admin Email: ');
  const password = await question('Admin Password: ');

  return { username, email, password };
}

async function createTenant(cafeData) {
  try {
    log('\n📝 Creating tenant...', 'yellow');
    const response = await axios.post(`${API_BASE}/tenants`, cafeData);
    tenantId = response.data.id;
    log(`✓ Tenant created successfully!`, 'green');
    log(`  ID: ${tenantId}`, 'blue');
    return response.data;
  } catch (error) {
    log(`✗ Error creating tenant: ${error.response?.data?.error || error.message}`, 'red');
    throw error;
  }
}

async function createAdmin(adminData) {
  try {
    log('\n👤 Creating admin user...', 'yellow');
    const response = await axios.post(`${API_BASE}/auth/register`, {
      ...adminData,
      tenantId
    });
    token = response.data.token;
    log(`✓ Admin user created successfully!`, 'green');
    log(`  Username: ${adminData.username}`, 'blue');
    return response.data;
  } catch (error) {
    log(`✗ Error creating admin: ${error.response?.data?.error || error.message}`, 'red');
    throw error;
  }
}

async function addSampleData() {
  const addSample = await question('\n📋 Add sample menu data? (yes/no): ');
  
  if (addSample.toLowerCase() !== 'yes' && addSample.toLowerCase() !== 'y') {
    log('Skipping sample data...', 'yellow');
    return { categories: [], items: [], tables: [] };
  }

  const categories = [];
  const items = [];
  const tables = [];

  try {
    log('\n📋 Adding sample categories...', 'yellow');

    // Add Categories
    const sampleCategories = [
      { name: 'Hot Beverages', description: 'Coffee, Tea, and Hot Drinks', displayOrder: 1 },
      { name: 'Cold Beverages', description: 'Iced drinks and smoothies', displayOrder: 2 },
      { name: 'Snacks', description: 'Light bites and appetizers', displayOrder: 3 },
      { name: 'Desserts', description: 'Sweet treats', displayOrder: 4 }
    ];

    for (const cat of sampleCategories) {
      const response = await axios.post(
        `${API_BASE}/tenants/${tenantId}/menu/categories`,
        cat,
        { headers: { Authorization: `Bearer ${token}` }}
      );
      categories.push(response.data);
      log(`  ✓ ${cat.name}`, 'green');
    }

    // Add Menu Items
    log('\n🍽️ Adding sample menu items...', 'yellow');

    const hotBevId = categories[0].id;
    const coldBevId = categories[1].id;
    const snacksId = categories[2].id;

    const sampleItems = [
      // Hot Beverages
      {
        categoryId: hotBevId,
        name: 'Cappuccino',
        description: 'Rich espresso with steamed milk and foam',
        price: 4.50,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400'
      },
      {
        categoryId: hotBevId,
        name: 'Latte',
        description: 'Smooth espresso with steamed milk',
        price: 4.00,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1561047029-3000c68339ca?w=400'
      },
      {
        categoryId: hotBevId,
        name: 'Green Tea',
        description: 'Organic green tea leaves',
        price: 2.50,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'
      },
      // Cold Beverages
      {
        categoryId: coldBevId,
        name: 'Iced Coffee',
        description: 'Cold brew coffee with ice',
        price: 4.00,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400'
      },
      {
        categoryId: coldBevId,
        name: 'Mango Smoothie',
        description: 'Fresh mango blended with yogurt',
        price: 5.50,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400'
      },
      // Snacks
      {
        categoryId: snacksId,
        name: 'Club Sandwich',
        description: 'Triple-decker sandwich with chicken, bacon, and veggies',
        price: 8.50,
        isVegetarian: false,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400'
      },
      {
        categoryId: snacksId,
        name: 'French Fries',
        description: 'Crispy golden fries with ketchup',
        price: 3.50,
        isVegetarian: true,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400'
      }
    ];

    for (const item of sampleItems) {
      const response = await axios.post(
        `${API_BASE}/tenants/${tenantId}/menu/items`,
        item,
        { headers: { Authorization: `Bearer ${token}` }}
      );
      items.push(response.data);
      log(`  ✓ ${item.name} - $${item.price}`, 'green');
    }

    // Create Tables
    log('\n🪑 Creating sample tables...', 'yellow');

    const tableCount = parseInt(await question('How many tables? (1-20): ')) || 5;

    for (let i = 1; i <= tableCount; i++) {
      const response = await axios.post(
        `${API_BASE}/tenants/${tenantId}/tables`,
        {
          name: `Table ${i}`,
          capacity: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
          location: i <= tableCount / 2 ? 'Ground Floor' : 'First Floor'
        },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      tables.push(response.data);
      log(`  ✓ Table ${i}`, 'green');
    }

    return { categories, items, tables };

  } catch (error) {
    log(`✗ Error adding sample data: ${error.response?.data?.error || error.message}`, 'red');
    return { categories, items, tables };
  }
}

async function displaySummary(cafe, admin, sampleData) {
  log('\n' + '='.repeat(60), 'cyan');
  log('🎉 ONBOARDING COMPLETE!', 'green');
  log('='.repeat(60), 'cyan');

  log('\n📋 Cafe Details:', 'cyan');
  log(`  Name: ${cafe.name}`, 'blue');
  log(`  Subdomain: ${cafe.subdomain}`, 'blue');
  log(`  Tenant ID: ${tenantId}`, 'blue');

  log('\n👤 Admin Credentials:', 'cyan');
  log(`  Username: ${admin.username}`, 'blue');
  log(`  Email: ${admin.email}`, 'blue');
  log(`  (Remember to save the password!)`, 'yellow');

  log('\n🔑 Authentication:', 'cyan');
  log(`  Token: ${token.substring(0, 30)}...`, 'blue');
  log(`  (Token saved for this session)`, 'yellow');

  if (sampleData.categories.length > 0) {
    log('\n📊 Menu Summary:', 'cyan');
    log(`  Categories: ${sampleData.categories.length}`, 'blue');
    log(`  Menu Items: ${sampleData.items.length}`, 'blue');
    log(`  Tables: ${sampleData.tables.length}`, 'blue');
  }

  if (sampleData.tables.length > 0) {
    log('\n📱 Customer URLs:', 'cyan');
    sampleData.tables.slice(0, 3).forEach(table => {
      log(`  ${table.name}: http://localhost:3000/restaurant/${tenantId}/${table.id}`, 'blue');
    });
    if (sampleData.tables.length > 3) {
      log(`  ... and ${sampleData.tables.length - 3} more tables`, 'blue');
    }
  }

  log('\n🔗 Important URLs:', 'cyan');
  log(`  Admin Login: http://localhost:3000/login`, 'blue');
  log(`  Admin Dashboard: http://localhost:3000/admin/dashboard`, 'blue');
  log(`  Customer Landing: http://localhost:3000/restaurant/${tenantId}/{tableId}`, 'blue');

  log('\n📝 Next Steps:', 'cyan');
  log('  1. Login at http://localhost:3000/login', 'yellow');
  log('  2. Customize menu items and categories', 'yellow');
  log('  3. Print QR codes for tables', 'yellow');
  log('  4. Test the customer experience', 'yellow');

  log('\n' + '='.repeat(60) + '\n', 'cyan');

  // Save to file
  const summary = {
    cafe: {
      name: cafe.name,
      subdomain: cafe.subdomain,
      tenantId,
      email: cafe.email,
      phone: cafe.phone,
      address: cafe.address
    },
    admin: {
      username: admin.username,
      email: admin.email
    },
    token,
    stats: {
      categories: sampleData.categories.length,
      items: sampleData.items.length,
      tables: sampleData.tables.length
    },
    urls: {
      adminLogin: 'http://localhost:3000/login',
      adminDashboard: 'http://localhost:3000/admin/dashboard',
      firstTable: sampleData.tables[0] ? `http://localhost:3000/restaurant/${tenantId}/${sampleData.tables[0].id}` : null
    }
  };

  const fs = require('fs');
  const filename = `onboarding-${cafe.subdomain}-${Date.now()}.json`;
  fs.writeFileSync(filename, JSON.stringify(summary, null, 2));
  log(`💾 Summary saved to: ${filename}`, 'green');
}

async function main() {
  try {
    log('\n╔═══════════════════════════════════════════════╗', 'cyan');
    log('║   🏪 QR MENU SYSTEM - CAFE ONBOARDING  🏪   ║', 'cyan');
    log('╚═══════════════════════════════════════════════╝\n', 'cyan');

    // Get cafe details
    const cafeData = await getCafeDetails();

    // Get admin details
    const adminData = await getAdminDetails();

    // Create tenant
    const cafe = await createTenant(cafeData);

    // Create admin user
    const admin = await createAdmin(adminData);

    // Add sample data
    const sampleData = await addSampleData();

    // Display summary
    await displaySummary(cafe, adminData, sampleData);

  } catch (error) {
    log('\n✗ Onboarding failed!', 'red');
    console.error(error);
  } finally {
    rl.close();
  }
}

// Run the script
main();

