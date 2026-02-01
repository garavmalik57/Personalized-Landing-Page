// Quick test script to check if server is working
// Run with: node test-server.js

const baseUrl = 'http://localhost:3001/api';

async function testServer() {
  console.log('🔍 Testing server...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing /api/health...');
    const healthRes = await fetch(`${baseUrl}/health`);
    if (!healthRes.ok) {
      throw new Error(`Health check failed: ${healthRes.status}`);
    }
    const healthData = await healthRes.json();
    console.log('   ✅ Health check:', healthData);
    
    if (healthData.mobilesLoaded === 0) {
      console.log('   ⚠️  WARNING: No mobiles loaded!');
    }
    
    // Test mobiles endpoint
    console.log('\n2. Testing /api/mobiles...');
    const mobilesRes = await fetch(`${baseUrl}/mobiles?page=1&limit=5`);
    if (!mobilesRes.ok) {
      throw new Error(`Mobiles API failed: ${mobilesRes.status}`);
    }
    const mobilesData = await mobilesRes.json();
    console.log('   ✅ Mobiles response:');
    console.log(`      - Total mobiles: ${mobilesData.pagination?.total || 0}`);
    console.log(`      - Returned: ${mobilesData.data?.length || 0} mobiles`);
    if (mobilesData.data && mobilesData.data.length > 0) {
      console.log(`      - First mobile: ${mobilesData.data[0].brand} ${mobilesData.data[0].model}`);
    } else {
      console.log('   ⚠️  WARNING: No mobiles returned!');
    }
    
    // Test stats endpoint
    console.log('\n3. Testing /api/stats...');
    const statsRes = await fetch(`${baseUrl}/stats`);
    if (!statsRes.ok) {
      throw new Error(`Stats API failed: ${statsRes.status}`);
    }
    const statsData = await statsRes.json();
    console.log('   ✅ Stats:', statsData);
    
    console.log('\n✅ All tests passed!');
    if (healthData.mobilesLoaded === 0) {
      console.log('\n⚠️  ISSUE: Server is running but no mobiles are loaded.');
      console.log('   Check the server console for CSV loading errors.');
    }
  } catch (error) {
    console.error('\n❌ Error testing server:', error.message);
    if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
      console.error('\n   The server is not running!');
      console.error('   Start it with: npm run server');
      console.error('   Or: node server/index.js');
    }
  }
}

testServer();
