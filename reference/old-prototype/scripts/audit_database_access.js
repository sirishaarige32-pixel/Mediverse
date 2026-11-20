const fs = require('fs');
const path = require('path');

const serverCode = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

// Find all app.get, app.post, app.put, app.delete routes
const routeRegex = /app\.(get|post|put|delete|patch)\s*\(\s*['"]([^'"]+)['"]/g;
const routes = [];
let m;
while ((m = routeRegex.exec(serverCode)) !== null) {
  routes.push({ method: m[1].toUpperCase(), path: m[2], index: m.index });
}

console.log('Total routes defined in server.js:', routes.length);

const routesUsingDbAdapter = [];
const routesUsingDirectDb = [];
const routesReadDirectDb = [];

for (let i = 0; i < routes.length; i++) {
  const r = routes[i];
  const nextIdx = i < routes.length - 1 ? routes[i + 1].index : routes[i].index + 1200;
  const block = serverCode.substring(r.index, nextIdx);

  const hasAdapter = block.includes('dbAdapter');
  const hasWriteDb = block.includes('writeDB');
  const hasDbRead = /db\.[a-zA-Z0-9_]+/.test(block);

  if (hasAdapter) {
    routesUsingDbAdapter.push(`${r.method} ${r.path}`);
  }
  if (hasWriteDb) {
    routesUsingDirectDb.push(`${r.method} ${r.path}`);
  } else if (hasDbRead) {
    routesReadDirectDb.push(`${r.method} ${r.path}`);
  }
}

console.log(`\n1. Routes migrated to dbAdapter (${routesUsingDbAdapter.length}):`);
console.log(routesUsingDbAdapter);

console.log(`\n2. Routes performing direct writeDB(db) mutations (${routesUsingDirectDb.length}):`);
console.log(routesUsingDirectDb);

console.log(`\n3. Routes performing direct db.<collection> reads (${routesReadDirectDb.length}):`);
console.log(routesReadDirectDb);
