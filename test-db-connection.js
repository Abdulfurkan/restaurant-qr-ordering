const { PrismaClient } = require('@prisma/client')

async function testConnection() {
  const prisma = new PrismaClient()
  
  try {
    console.log('🔍 Testing database connection...')
    
    // Test basic connection
    await prisma.$connect()
    console.log('✅ Database connection successful!')
    
    // Test a simple query
    const result = await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Database query test successful!')
    
    console.log('🎉 Your database is ready to use!')
    
  } catch (error) {
    console.error('❌ Database connection failed:')
    console.error('Error:', error.message)
    console.log('')
    console.log('🔧 Please check:')
    console.log('1. Your DATABASE_URL in .env file')
    console.log('2. Your internet connection')
    console.log('3. Supabase project status')
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()