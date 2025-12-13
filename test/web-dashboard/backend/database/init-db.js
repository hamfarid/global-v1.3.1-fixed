// 🗄️ Initialize Database
// Version: 1.0
// Date: 2025-11-20

const db = require('./db');

async function main() {
  console.log('🗄️  Initializing database...');
  
  try {
    await db.initDatabase();
    console.log('✅ Database initialized successfully!');
    console.log('\n📊 Database ready for use.');
    console.log('\nTables created:');
    console.log('  - test_runs');
    console.log('  - test_results');
    console.log('  - analysis_runs');
    console.log('  - playwright_tests');
    console.log('  - test_statistics');
    console.log('  - issues_found');
    console.log('\nViews created:');
    console.log('  - recent_test_runs');
    console.log('  - test_summary');
    console.log('  - open_issues');
    
    await db.closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

main();

