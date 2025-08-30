import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create a sample restaurant owner
  const hashedPassword = await bcrypt.hash('password123', 12)
  
  const owner = await prisma.user.upsert({
    where: { email: 'owner@restaurant.com' },
    update: {},
    create: {
      email: 'owner@restaurant.com',
      name: 'Restaurant Owner',
      passwordHash: hashedPassword,
      role: 'RESTAURANT_OWNER',
    },
  })

  console.log('👤 Created restaurant owner:', owner.name)

  // Create a sample restaurant
  const restaurant = await prisma.restaurant.upsert({
    where: { ownerId: owner.id },
    update: {},
    create: {
      name: 'Sample Restaurant',
      description: 'A delicious dining experience',
      address: '123 Main Street, City, State 12345',
      phone: '+1-555-0123',
      email: 'contact@restaurant.com',
      website: 'https://restaurant.com',
      ownerId: owner.id,
    },
  })

  console.log('🏢 Created restaurant:', restaurant.name)

  // Update the owner to link with restaurant
  await prisma.user.update({
    where: { id: owner.id },
    data: { restaurantId: restaurant.id },
  })

  // Create restaurant settings
  const settings = await prisma.restaurantSettings.upsert({
    where: { restaurantId: restaurant.id },
    update: {},
    create: {
      restaurantId: restaurant.id,
      currency: 'USD',
      taxRate: 0.08,
      serviceChargeRate: 0.15,
      acceptsOnlinePayments: true,
      requiresTableService: false,
      autoAcceptOrders: true,
    },
  })

  // Create operating hours
  const operatingHours = [
    { dayOfWeek: 1, openTime: '09:00', closeTime: '22:00', isOpen: true }, // Monday
    { dayOfWeek: 2, openTime: '09:00', closeTime: '22:00', isOpen: true }, // Tuesday
    { dayOfWeek: 3, openTime: '09:00', closeTime: '22:00', isOpen: true }, // Wednesday
    { dayOfWeek: 4, openTime: '09:00', closeTime: '22:00', isOpen: true }, // Thursday
    { dayOfWeek: 5, openTime: '09:00', closeTime: '23:00', isOpen: true }, // Friday
    { dayOfWeek: 6, openTime: '10:00', closeTime: '23:00', isOpen: true }, // Saturday
    { dayOfWeek: 0, openTime: '10:00', closeTime: '21:00', isOpen: true }, // Sunday
  ]

  for (const hours of operatingHours) {
    await prisma.operatingHours.upsert({
      where: {
        restaurantSettingsId_dayOfWeek: {
          restaurantSettingsId: settings.id,
          dayOfWeek: hours.dayOfWeek,
        },
      },
      update: {},
      create: {
        ...hours,
        restaurantSettingsId: settings.id,
      },
    })
  }

  console.log('⏰ Created operating hours')

  // Create sample tables
  const tables = [
    { number: '1', capacity: 2 },
    { number: '2', capacity: 4 },
    { number: '3', capacity: 6 },
    { number: '4', capacity: 2 },
    { number: '5', capacity: 8 },
  ]

  for (const tableData of tables) {
    await prisma.table.upsert({
      where: {
        restaurantId_number: {
          restaurantId: restaurant.id,
          number: tableData.number,
        },
      },
      update: {},
      create: {
        ...tableData,
        restaurantId: restaurant.id,
        qrCode: `QR_${restaurant.id}_table_${tableData.number}`,
        status: 'AVAILABLE',
      },
    })
  }

  console.log('🪑 Created sample tables')

  // Create menu categories
  const appetizersCategory = await prisma.menuCategory.upsert({
    where: {
      restaurantId_name: {
        restaurantId: restaurant.id,
        name: 'Appetizers',
      },
    },
    update: {},
    create: {
      restaurantId: restaurant.id,
      name: 'Appetizers',
      description: 'Start your meal with our delicious appetizers',
      sortOrder: 1,
      isActive: true,
    },
  })

  const mainCoursesCategory = await prisma.menuCategory.upsert({
    where: {
      restaurantId_name: {
        restaurantId: restaurant.id,
        name: 'Main Courses',
      },
    },
    update: {},
    create: {
      restaurantId: restaurant.id,
      name: 'Main Courses',
      description: 'Our signature dishes and hearty meals',
      sortOrder: 2,
      isActive: true,
    },
  })

  const dessertsCategory = await prisma.menuCategory.upsert({
    where: {
      restaurantId_name: {
        restaurantId: restaurant.id,
        name: 'Desserts',
      },
    },
    update: {},
    create: {
      restaurantId: restaurant.id,
      name: 'Desserts',
      description: 'Sweet endings to your perfect meal',
      sortOrder: 3,
      isActive: true,
    },
  })

  console.log('📋 Created menu categories')

  // Create sample menu items
  const menuItems = [
    {
      categoryId: appetizersCategory.id,
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce with parmesan cheese and croutons',
      price: 12.99,
      allergens: ['Gluten', 'Dairy'],
      dietaryInfo: ['VEGETARIAN'],
      preparationTime: 8,
      sortOrder: 1,
    },
    {
      categoryId: appetizersCategory.id,
      name: 'Buffalo Wings',
      description: 'Spicy chicken wings served with ranch dressing',
      price: 14.99,
      allergens: ['Dairy'],
      dietaryInfo: [],
      preparationTime: 15,
      sortOrder: 2,
    },
    {
      categoryId: mainCoursesCategory.id,
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon with herbs and lemon',
      price: 24.99,
      allergens: ['Fish'],
      dietaryInfo: ['GLUTEN_FREE', 'KETO'],
      preparationTime: 20,
      sortOrder: 1,
    },
    {
      categoryId: mainCoursesCategory.id,
      name: 'Ribeye Steak',
      description: 'Premium cut ribeye steak cooked to perfection',
      price: 32.99,
      allergens: [],
      dietaryInfo: ['GLUTEN_FREE', 'KETO'],
      preparationTime: 25,
      sortOrder: 2,
    },
    {
      categoryId: dessertsCategory.id,
      name: 'Chocolate Cake',
      description: 'Rich chocolate cake with vanilla ice cream',
      price: 8.99,
      allergens: ['Gluten', 'Dairy', 'Eggs'],
      dietaryInfo: ['VEGETARIAN'],
      preparationTime: 5,
      sortOrder: 1,
    },
  ]

  for (const itemData of menuItems) {
    await prisma.menuItem.create({
      data: {
        ...itemData,
        isAvailable: true,
      },
    })
  }

  console.log('🍽️ Created sample menu items')

  // Create a staff member
  const staff = await prisma.user.create({
    data: {
      email: 'staff@restaurant.com',
      name: 'Restaurant Staff',
      passwordHash: await bcrypt.hash('staff123', 12),
      role: 'STAFF',
      restaurantId: restaurant.id,
    },
  })

  console.log('👨‍💼 Created staff member:', staff.name)

  console.log('✅ Database seeding completed!')
  console.log('')
  console.log('🔑 Login credentials:')
  console.log('   Owner: owner@restaurant.com / password123')
  console.log('   Staff: staff@restaurant.com / staff123')
  console.log('')
  console.log('🏪 Restaurant created:', restaurant.name)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })