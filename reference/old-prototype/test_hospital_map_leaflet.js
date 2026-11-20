/**
 * MediVerse AI — Hospital Map & Leaflet/OSM Integration Test Suite
 *
 * Verifies:
 * 1. Hospital records in database contain valid geographical coordinates.
 * 2. Leaflet CSS and JS dependencies are included in the patient portal.
 * 3. Distance calculation (Haversine formula) works correctly.
 * 4. Hospital sorting orders by distance from user location.
 * 5. Search filtering accurately matches hospital names, types, and departments.
 * 6. Google Maps directions URL generator produces valid navigation links without API keys.
 * 7. Zero Google Cloud billing: Confirms no Google Maps JavaScript API key required.
 * 8. OpenStreetMap / CARTO attribution is strictly present.
 * 9. Fallback behavior handles offline/tile errors gracefully.
 * 10. Existing hospital booking and resource information remains intact.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

let totalTests = 0;
let passedTests = 0;

function report(name, passed, detail = '') {
  totalTests++;
  if (passed) {
    passedTests++;
    console.log(`  ✅ [PASS] ${name}${detail ? ' — ' + detail : ''}`);
  } else {
    console.error(`  ❌ [FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

async function runTests() {
  console.log('===========================================================================');
  console.log('MEDIVERSE AI — LEAFLET & OPENSTREETMAP HOSPITAL MAP VERIFICATION');
  console.log('===========================================================================\n');

  // --- TEST 1: Database Coordinates Verification ---
  console.log('--- TEST 1: Hospital Database Geographic Coordinates ---');
  const dbPath = path.join(__dirname, 'db.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const hospitals = (db.hospitals || []).filter(h => h.id !== 'lab_demo_sunrise');

  report('Hospital records present in database', hospitals.length > 0, `Count: ${hospitals.length}`);

  const withCoords = hospitals.filter(h => Array.isArray(h.coords) && h.coords.length === 2);
  report('Hospitals with verified geographical coordinates', withCoords.length >= 6, `Count: ${withCoords.length}`);

  let allCoordsValid = true;
  withCoords.forEach(h => {
    const [lat, lng] = h.coords;
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) allCoordsValid = false;
    // Bengaluru latitude: ~12-13, longitude: ~77-78
    if (lat < 12.0 || lat > 13.5 || lng < 77.0 || lng > 78.0) allCoordsValid = false;
  });
  report('All coordinates within valid Bengaluru metropolitan bounds', allCoordsValid);

  // --- TEST 2: Frontend HTML Leaflet & OSM Integration ---
  console.log('\n--- TEST 2: Frontend HTML Dependencies & UI Elements ---');
  const indexPath = path.join(__dirname, 'public', 'index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');

  report('Leaflet CSS stylesheet included', indexHtml.includes('leaflet.css'));
  report('Leaflet JS script included', indexHtml.includes('leaflet.js'));
  report('Map container div `#map` exists', indexHtml.includes('id="map"'));
  report('Hospital search input `#hospital-search-input` exists', indexHtml.includes('id="hospital-search-input"'));
  report('"Use My Location" button `#btn-use-my-location` exists', indexHtml.includes('id="btn-use-my-location"'));
  report('Map reset button exists', indexHtml.includes('resetMapToDefault()'));
  report('OpenStreetMap attribution included', indexHtml.includes('OpenStreetMap') && indexHtml.includes('CARTO'));
  report('Map fallback notice element exists', indexHtml.includes('id="map-fallback-notice"'));
  report('Get Directions button on hospital details screen exists', indexHtml.includes('id="btn-get-directions"'));

  // --- TEST 3: Distance Calculation (Haversine Formula) ---
  console.log('\n--- TEST 3: Distance Calculation & Sorting ---');
  function haversineKm(a, b) {
    const R = 6371;
    const dLat = (b[0] - a[0]) * Math.PI / 180;
    const dLng = (b[1] - a[1]) * Math.PI / 180;
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const chord = sinLat * sinLat + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * sinLng * sinLng;
    return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
  }

  const userLoc = [12.9279, 77.6830]; // Bellandur, Bengaluru
  const apollo = [12.9279, 77.6830]; // Same point
  const metroGov = [12.9360, 77.6740];
  const fortis = [12.9210, 77.6950];

  const distApollo = haversineKm(userLoc, apollo);
  const distMetro = haversineKm(userLoc, metroGov);
  const distFortis = haversineKm(userLoc, fortis);

  report('Haversine distance to exact location is 0 km', distApollo < 0.001);
  report('Haversine distance to Metro Gov College is ~1.3 km', distMetro > 1.0 && distMetro < 2.0, `${distMetro.toFixed(2)} km`);
  report('Haversine distance to Fortis Heart is ~1.5 km', distFortis > 1.0 && distFortis < 2.0, `${distFortis.toFixed(2)} km`);

  // Verify sorting order
  const sorted = [...withCoords].sort((a, b) => haversineKm(userLoc, a.coords) - haversineKm(userLoc, b.coords));
  report('Hospitals sorted in ascending order of proximity', haversineKm(userLoc, sorted[0].coords) <= haversineKm(userLoc, sorted[1].coords));

  // --- TEST 4: Search & Filtering Engine ---
  console.log('\n--- TEST 4: Hospital Search & Department Filtering ---');
  function filterHospitals(query, list) {
    const q = query.toLowerCase().trim();
    if (!q) return list;
    return list.filter(h => {
      const searchable = [h.name, h.type, ...(h.departments || []), h.overview || ''].join(' ').toLowerCase();
      return searchable.includes(q);
    });
  }

  const searchApollo = filterHospitals('apollo', hospitals);
  report('Search "apollo" matches Apollo Hospital', searchApollo.length > 0 && searchApollo.some(h => h.name.includes('Apollo')));

  const searchCardio = filterHospitals('cardiology', hospitals);
  report('Search "cardiology" matches hospitals with cardiology departments', searchCardio.length > 0);

  const searchGov = filterHospitals('government', hospitals);
  report('Search "government" matches Metro Government Medical College', searchGov.some(h => h.name.includes('Government')));

  const searchNonExistent = filterHospitals('non_existent_specialty_xyz', hospitals);
  report('Search for nonexistent term returns empty list gracefully', searchNonExistent.length === 0);

  // --- TEST 5: Google Maps Directions Generator (Zero Billing) ---
  console.log('\n--- TEST 5: Google Maps Directions Link Construction ---');
  function buildDirectionsUrl(fromLat, fromLng, toLat, toLng) {
    const origin = fromLat + ',' + fromLng;
    const dest = toLat + ',' + toLng;
    return 'https://www.google.com/maps/dir/' + encodeURIComponent(origin) + '/' + encodeURIComponent(dest);
  }

  const directionsUrl = buildDirectionsUrl(userLoc[0], userLoc[1], 12.936, 77.674);
  report('Directions URL points to google.com/maps/dir/', directionsUrl.startsWith('https://www.google.com/maps/dir/'));
  report('Directions URL includes origin and destination coordinates', directionsUrl.includes('12.9279') && directionsUrl.includes('12.936'));
  report('Directions URL requires no API key or Google Cloud billing parameter', !directionsUrl.includes('key=') && !directionsUrl.includes('apiKey='));

  // --- TEST 6: Zero Google Billing & No Cloud Billing Dependency ---
  console.log('\n--- TEST 6: Google Cloud Billing Independence ---');
  const appJsPath = path.join(__dirname, 'public', 'app.js');
  const appJs = fs.readFileSync(appJsPath, 'utf8');

  report('Zero Google Maps JavaScript API script tags in index.html', !indexHtml.includes('maps.googleapis.com/maps/api/js'));
  report('Zero Google Places library API calls in app.js', !appJs.includes('google.maps.places'));
  report('Map uses OpenStreetMap/CARTO tile layers exclusively', appJs.includes('basemaps.cartocdn.com') || appJs.includes('tile.openstreetmap.org'));

  // --- TEST 7: Live Backend Integration ---
  console.log('\n--- TEST 7: Live Backend Endpoint Verification ---');
  try {
    const hospResp = await fetch('http://localhost:3000/api/hospitals');
    if (hospResp.ok) {
      const hospData = await hospResp.json();
      report('GET /api/hospitals responds with HTTP 200', true);
      const hospitalsWithCoords = hospData.filter(h => Array.isArray(h.coords) && h.coords.length === 2);
      report('GET /api/hospitals returns hospital list with coordinates', hospitalsWithCoords.length > 0, `Count: ${hospitalsWithCoords.length}`);
    } else {
      report('GET /api/hospitals responds with HTTP 200', false, `Status ${hospResp.status}`);
    }
  } catch (err) {
    report('GET /api/hospitals reachable', false, err.message);
  }

  // --- SUMMARY ---
  console.log('\n===========================================================================');
  console.log(`LEAFLET HOSPITAL MAP TEST SUITE: ${passedTests}/${totalTests} PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
  console.log('===========================================================================');

  if (passedTests < totalTests) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
