// backend/scripts/initDatabase.js
const { database } = require('../config/database');

const init = async () => {
 try {
   console.log('🔧 Initializing database...');
   await database.initialize();
   console.log('✅ Database initialization completed successfully');
   
   // Close the database connection
   await database.close();
   process.exit(0);
 } catch (error) {
   console.error('❌ Database initialization failed:', error);
   process.exit(1);
 }
};

init();