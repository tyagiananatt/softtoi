require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const connectDB = require('./db');

// Pre-register all models
require('./models/Admin');
require('./models/Category');
require('./models/Order');
require('./models/Product');
require('./models/Review');
require('./models/User');
require('./models/Ad');
require('./models/Slide');
require('./models/StagedProduct');

async function backup() {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
    const data = {};
    
    // Sort keys so the file is consistent across backups
    const models = Object.keys(mongoose.models).sort();
    
    for (const modelName of models) {
      data[modelName] = await mongoose.models[modelName].find().lean();
    }
    
    const backupPath = path.join(__dirname, '..', 'database_backup.json');
    fs.writeFileSync(backupPath, JSON.stringify(data, null, 2));
    console.log(`✅ Database successfully backed up to ${backupPath}`);
  } catch (err) {
    console.error('Backup failed:', err);
  }
}

// If run directly from terminal
if (require.main === module) {
  backup().then(() => {
    // Only exit if we explicitly connected it for this script
    process.exit(0);
  });
}

module.exports = backup;
