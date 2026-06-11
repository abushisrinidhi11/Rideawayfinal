const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function clearCache() {
  try {
    // Import cache service
    const { deletePattern } = require('../services/cacheService');
    
    console.log('Clearing Redis cache...');
    await deletePattern('car:*');
    await deletePattern('cars:*');
    await deletePattern('owner-dashboard:*');
    await deletePattern('admin-dashboard');
    await deletePattern('trending:*');
    await deletePattern('recommendations:*');
    
    console.log('✅ Cache cleared successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing cache:', error.message);
    process.exit(1);
  }
}

clearCache();
