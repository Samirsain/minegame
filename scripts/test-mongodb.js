/**
 * Quick MongoDB connection test
 * Run: node scripts/test-mongodb.js
 */

const mongoose = require('mongoose')

const MONGODB_URI =
  'mongodb+srv://paisawin:vToN0ClgCgKBQCLR@cluster0.yqixexw.mongodb.net/paisawin?retryWrites=true&w=majority&appName=Cluster0'

async function testConnection() {
  console.log('\n🔍 Testing MongoDB connection...\n')

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: 'paisawin',
      serverSelectionTimeoutMS: 10000,
    })

    console.log('✅ Connected to MongoDB Atlas successfully!')
    console.log('📦 Database: paisawin')
    console.log('🌐 Cluster:  cluster0.yqixexw.mongodb.net\n')

    // Test write
    const TestSchema = new mongoose.Schema({ ping: String, ts: Date })
    const Test = mongoose.models.Test || mongoose.model('Test', TestSchema)

    const doc = await Test.create({ ping: 'pong', ts: new Date() })
    console.log('✅ Write test passed — inserted doc id:', doc._id)

    // Test read
    const found = await Test.findById(doc._id)
    console.log('✅ Read test passed  — ping:', found.ping)

    // Clean up
    await Test.deleteOne({ _id: doc._id })
    console.log('✅ Delete test passed\n')

    console.log('🎉 MongoDB is fully operational! Your app is ready.\n')
  } catch (err) {
    console.error('❌ Connection FAILED:', err.message)
    console.error('\n💡 Common fixes:')
    console.error('   1. Check Atlas → Network Access → IP whitelist (add 0.0.0.0/0)')
    console.error('   2. Verify username/password in Atlas → Database Access')
    console.error('   3. Make sure the cluster is not paused\n')
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('🔌 Disconnected.\n')
  }
}

testConnection()
