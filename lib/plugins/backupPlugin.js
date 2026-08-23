const backup = require('../backup');

// Throttle mechanism to avoid firing multiple backups within a short time (e.g., seeding or batch updates)
let backupTimeout = null;

function triggerBackup() {
  if (backupTimeout) {
    clearTimeout(backupTimeout);
  }
  
  // Wait 1 second after the last database change before running backup
  backupTimeout = setTimeout(() => {
    backup().catch(console.error);
    backupTimeout = null;
  }, 1000);
}

module.exports = function backupPlugin(schema) {
  // Document middleware
  schema.post('save', triggerBackup);
  schema.post('remove', triggerBackup);

  // Query middleware
  schema.post('updateOne', triggerBackup);
  schema.post('updateMany', triggerBackup);
  schema.post('findOneAndUpdate', triggerBackup);
  schema.post('deleteOne', triggerBackup);
  schema.post('deleteMany', triggerBackup);
  schema.post('findOneAndDelete', triggerBackup);
  
  // Model middleware
  schema.post('insertMany', triggerBackup);
};
