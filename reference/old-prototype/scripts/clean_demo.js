const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db.json');

function cleanDemoData() {
  console.log('--- Cleaning MediVerse Demo Data ---');
  if (!fs.existsSync(DB_PATH)) {
    console.log('db.json not found.');
    return { success: true };
  }

  let db = {};
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch (e) {
    console.error('Error reading db.json:', e);
    return { success: false, error: e.message };
  }

  const collections = [
    'users', 'hospitals', 'doctors', 'appointments', 'queueTokens',
    'medicalRecords', 'hospitalPatientMappings', 'consentRequests',
    'consentAudits', 'labOrders', 'labUploads'
  ];

  let totalRemoved = 0;
  collections.forEach(c => {
    if (Array.isArray(db[c])) {
      const before = db[c].length;
      db[c] = db[c].filter(item => {
        // Keep non-demo items
        if (!item) return false;
        if (item.isDemo === true) return false;
        if (item.id && typeof item.id === 'string' && item.id.includes('_demo_')) return false;
        if (item.patientId && typeof item.patientId === 'string' && item.patientId.startsWith('MV-DEMO-')) return false;
        return true;
      });
      const removed = before - db[c].length;
      totalRemoved += removed;
      if (removed > 0) {
        console.log(`  Removed ${removed} demo records from ${c}`);
      }
    }
  });

  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  console.log(`Cleanup complete. Total ${totalRemoved} demo records removed. Real data preserved.`);
  return { success: true, removed: totalRemoved };
}

if (require.main === module) {
  cleanDemoData();
}

module.exports = { cleanDemoData };
