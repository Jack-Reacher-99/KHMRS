const mongoose = require("mongoose");
const logger = require('./logger');

const connectDB = async (uri) => {
  if (!uri) throw new Error("MongoDB URI is missing!");
  
  const maskedUri = uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:****@');
  console.log(`|=> Connecting to: ${maskedUri}`);
  console.log(' ============================================');

  
  try {
    await mongoose.connect(uri);
    console.log(" MongoDB connected successfully!");
    console.log(` Database: ${mongoose.connection.db.databaseName}`);
    console.log(` Host: ${mongoose.connection.host}\n`);
    
    logger.info('MongoDB connected successfully');
  } catch (err) {
    console.error(`\n MongoDB connection error: ${err.message}`);
    console.error('\n Possible causes:');
    console.error('   - IP not whitelisted in MongoDB Atlas');
    console.error('   - Invalid credentials');
    console.error('   - Network connectivity issues\n');
    
    logger.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
