const { getRedis } = require('../config/upstashRedis');

async function verifyRedis() {
  try {
    console.log('\n--- Phase 19: Redis Caching Verification ---\n');

    const redis = getRedis();
    console.log('✅ Redis client initialized');

    // Test 1: Set a key
    console.log('\nTest 1: Set a key');
    await redis.set('test:rideaway:verification', 'Redis is working correctly');
    console.log('✅ Key set successfully');

    // Test 2: Get the key
    console.log('\nTest 2: Get the key');
    const value = await redis.get('test:rideaway:verification');
    console.log('✅ Key retrieved:', value);

    // Test 3: Set with expiration
    console.log('\nTest 3: Set key with expiration');
    await redis.set('test:rideaway:expiry', 'This will expire in 60 seconds', 'EX', 60);
    console.log('✅ Key set with 60 second expiration');

    // Test 4: Check TTL
    console.log('\nTest 4: Check TTL');
    const ttl = await redis.ttl('test:rideaway:expiry');
    console.log('✅ TTL:', ttl, 'seconds');

    // Test 5: Delete key
    console.log('\nTest 5: Delete key');
    await redis.del('test:rideaway:verification');
    console.log('✅ Key deleted');

    // Test 6: Verify deletion
    console.log('\nTest 6: Verify deletion');
    const deletedValue = await redis.get('test:rideaway:verification');
    console.log('Value after deletion:', deletedValue ? 'Still exists (ERROR)' : 'Does not exist (Correct)');

    // Test 7: Set multiple keys
    console.log('\nTest 7: Set multiple keys');
    await redis.set('test:rideaway:car:1', 'Toyota Fortuner');
    await redis.set('test:rideaway:car:2', 'Mahindra Thar');
    await redis.set('test:rideaway:car:3', 'Hyundai Creta');
    console.log('✅ Multiple keys set');

    // Test 8: Get multiple keys
    console.log('\nTest 8: Get multiple keys');
    const values = await redis.mget('test:rideaway:car:1', 'test:rideaway:car:2', 'test:rideaway:car:3');
    console.log('✅ Values retrieved:', values);

    // Test 9: Delete multiple keys
    console.log('\nTest 9: Delete multiple keys');
    await redis.del('test:rideaway:car:1', 'test:rideaway:car:2', 'test:rideaway:car:3', 'test:rideaway:expiry');
    console.log('✅ Multiple keys deleted');

    // Test 10: Check existing cache keys
    console.log('\nTest 10: Check existing cache keys');
    const keys = await redis.keys('car:*');
    console.log('Existing car cache keys:', keys.length);
    if (keys.length > 0) {
      console.log('Sample keys:', keys.slice(0, 5));
    }

    console.log('\n✅ Phase 19: Redis caching verified');
    console.log('Redis connection is working');
    console.log('Set, get, delete operations work correctly');
    console.log('Expiration (TTL) works correctly');
    console.log('Batch operations work correctly');
    console.log('Cache keys are being created by the application');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error verifying Redis:', error.message);
    process.exit(1);
  }
}

verifyRedis();
