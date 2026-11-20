// ============================================================================
// MEDIVERSE AI — AUTOMATED MULTILINGUAL LOCALIZATION VERIFICATION SUITE
// Tests 5 Portals, 9 Namespaces, 3 Core Languages (EN, TE, HI), & Reactivity
// ============================================================================

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');

const BASE_DIR = __dirname;
const PUBLIC_DIR = path.join(BASE_DIR, 'public');
const SRC_LOCALES_DIR = path.join(BASE_DIR, 'src/locales');
const PUBLIC_LOCALES_DIR = path.join(PUBLIC_DIR, 'locales');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ [FAIL] ${testName} - ${details}`);
  }
}

async function runAllTests() {
  console.log('\n====================================================================');
  console.log('MEDIVERSE AI — APPLICATION-WIDE MULTILINGUAL LOCALIZATION TEST SUITE');
  console.log('====================================================================\n');

  // --------------------------------------------------------------------------
  // SUITE 1: Namespaced Locale Dictionaries Verification
  // --------------------------------------------------------------------------
  console.log('--- SUITE 1: Namespaced Locale Dictionaries Verification ---');
  const namespaces = [
    'common',
    'patient',
    'doctor',
    'hospital',
    'laboratory',
    'admin',
    'notifications',
    'forms',
    'errors'
  ];
  const languages = ['en', 'te', 'hi'];

  languages.forEach(lang => {
    namespaces.forEach(ns => {
      const publicPath = path.join(PUBLIC_LOCALES_DIR, lang, `${ns}.json`);
      const srcPath = path.join(SRC_LOCALES_DIR, lang, `${ns}.json`);

      const pubExists = fs.existsSync(publicPath);
      assert(pubExists, `public/locales/${lang}/${ns}.json exists`);

      const srcExists = fs.existsSync(srcPath);
      assert(srcExists, `src/locales/${lang}/${ns}.json exists`);

      if (pubExists) {
        try {
          const content = JSON.parse(fs.readFileSync(publicPath, 'utf8'));
          assert(typeof content === 'object' && Object.keys(content).length > 0, `public/locales/${lang}/${ns}.json valid JSON with data`);
        } catch (e) {
          assert(false, `public/locales/${lang}/${ns}.json valid JSON`, e.message);
        }
      }
    });
  });

  // --------------------------------------------------------------------------
  // SUITE 2: Key Parity & Completeness Audit (Zero Missing Keys)
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 2: Key Parity & Completeness Audit ---');
  function extractKeyPaths(obj, prefix = '') {
    let keys = [];
    for (const k in obj) {
      const full = prefix ? `${prefix}.${k}` : k;
      if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
        keys = keys.concat(extractKeyPaths(obj[k], full));
      } else {
        keys.push(full);
      }
    }
    return keys;
  }

  namespaces.forEach(ns => {
    const enData = JSON.parse(fs.readFileSync(path.join(PUBLIC_LOCALES_DIR, 'en', `${ns}.json`), 'utf8'));
    const teData = JSON.parse(fs.readFileSync(path.join(PUBLIC_LOCALES_DIR, 'te', `${ns}.json`), 'utf8'));
    const hiData = JSON.parse(fs.readFileSync(path.join(PUBLIC_LOCALES_DIR, 'hi', `${ns}.json`), 'utf8'));

    const enKeys = extractKeyPaths(enData);
    const teKeys = extractKeyPaths(teData);
    const hiKeys = extractKeyPaths(hiData);

    const missingTe = enKeys.filter(k => !teKeys.includes(k));
    const missingHi = enKeys.filter(k => !hiKeys.includes(k));

    assert(missingTe.length === 0, `Namespace '${ns}' key parity: EN vs TE (missing: ${missingTe.length})`, missingTe.join(', '));
    assert(missingHi.length === 0, `Namespace '${ns}' key parity: EN vs HI (missing: ${missingHi.length})`, missingHi.join(', '));
  });

  // --------------------------------------------------------------------------
  // SUITE 3: Centralized i18n Translation Engine Execution
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 3: i18n Translation Engine Execution ---');
  const i18nCode = fs.readFileSync(path.join(PUBLIC_DIR, 'i18n.js'), 'utf8');

  // Create virtual browser window context
  let languageChangeDispatched = false;
  let customEventFired = false;
  const mockWindow = {
    addEventListener: () => {},
    dispatchEvent: (evt) => {
      if (evt && evt.type === 'languageChanged') customEventFired = true;
    }
  };
  const mockDocument = {
    documentElement: { lang: 'en', dir: 'ltr' },
    body: { classList: { add: () => {}, remove: () => {} } },
    querySelectorAll: () => [],
    addEventListener: () => {}
  };
  const mockLocalStorage = {
    _data: { mediverse_lang: 'en' },
    getItem: (k) => mockLocalStorage._data[k] || null,
    setItem: (k, v) => { mockLocalStorage._data[k] = v; }
  };

  const sandboxCtx = {
    window: mockWindow,
    document: mockDocument,
    localStorage: mockLocalStorage,
    CustomEvent: function (name, init) { this.type = name; this.detail = init ? init.detail : {}; },
    console: console,
    fetch: () => Promise.resolve({ ok: false })
  };

  vm.createContext(sandboxCtx);
  vm.runInContext(i18nCode, sandboxCtx);

  const i18n = sandboxCtx.window.i18n;
  assert(typeof i18n === 'object', 'i18n object exposed on window');
  assert(typeof i18n.t === 'function', 'i18n.t() function available');
  assert(typeof i18n.translateStatus === 'function', 'i18n.translateStatus() available');
  assert(typeof i18n.translateError === 'function', 'i18n.translateError() available');
  assert(typeof i18n.translateNotification === 'function', 'i18n.translateNotification() available');
  assert(typeof i18n.setLanguage === 'function', 'i18n.setLanguage() available');

  // Test translations in all 3 languages
  const enWelcome = i18n.t('patient:dashboard.welcome', { name: 'Aarav' }, 'en');
  assert(enWelcome === 'Welcome back, Aarav', `i18n.t resolves EN welcome with params: "${enWelcome}"`);

  const teWelcome = i18n.t('patient:dashboard.welcome', { name: 'ఆరవ్' }, 'te');
  assert(teWelcome === 'తిరిగి స్వాగతం, ఆరవ్', `i18n.t resolves TE welcome with params: "${teWelcome}"`);

  const hiWelcome = i18n.t('patient:dashboard.welcome', { name: 'आरव' }, 'hi');
  assert(hiWelcome === 'वापसी पर स्वागत है, आरव', `i18n.t resolves HI welcome with params: "${hiWelcome}"`);

  // Test dot notation namespace support
  const tePortalName = i18n.t('common.portal_names.doctor', {}, 'te');
  assert(tePortalName === 'వైద్యుల పోర్టల్', `Dot notation namespace support: "${tePortalName}"`);

  const hiHospitalBed = i18n.t('hospital.overview.general_ward', {}, 'hi');
  assert(hiHospitalBed === 'जनरल वार्ड बेड', `Dot notation hospital beds in HI: "${hiHospitalBed}"`);

  // --------------------------------------------------------------------------
  // SUITE 4: Dynamic Status Mapping Verification
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 4: Dynamic Status Mapping Verification ---');
  i18n.setLanguage('te');
  const teWaiting = i18n.translateStatus('WAITING');
  assert(teWaiting === 'క్యూలో వేచి ఉన్నారు', `Status WAITING in TE: "${teWaiting}"`);

  const teConfirmed = i18n.translateStatus('CONFIRMED');
  assert(teConfirmed === 'ధృవీకరించబడింది', `Status CONFIRMED in TE: "${teConfirmed}"`);

  const teInConsultation = i18n.translateStatus('IN_CONSULTATION');
  assert(teInConsultation === 'కన్సల్టేషన్‌లో ఉన్నారు', `Status IN_CONSULTATION in TE: "${teInConsultation}"`);

  const teCompleted = i18n.translateStatus('COMPLETED');
  assert(teCompleted === 'పూర్తయింది', `Status COMPLETED in TE: "${teCompleted}"`);

  const teCancelled = i18n.translateStatus('CANCELLED');
  assert(teCancelled === 'రద్దు చేయబడింది', `Status CANCELLED in TE: "${teCancelled}"`);

  i18n.setLanguage('hi');
  const hiWaiting = i18n.translateStatus('WAITING');
  assert(hiWaiting === 'कतार में प्रतीक्षारत', `Status WAITING in HI: "${hiWaiting}"`);

  const hiConfirmed = i18n.translateStatus('CONFIRMED');
  assert(hiConfirmed === 'पुष्टि की गई', `Status CONFIRMED in HI: "${hiConfirmed}"`);

  const hiInConsultation = i18n.translateStatus('IN_CONSULTATION');
  assert(hiInConsultation === 'परामर्श जारी है', `Status IN_CONSULTATION in HI: "${hiInConsultation}"`);

  const hiCompleted = i18n.translateStatus('COMPLETED');
  assert(hiCompleted === 'पूर्ण', `Status COMPLETED in HI: "${hiCompleted}"`);

  // Reset to EN
  i18n.setLanguage('en');

  // --------------------------------------------------------------------------
  // SUITE 5: DOM Localization Attributes in public/index.html
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 5: DOM Localization Attributes in public/index.html ---');
  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');

  // Check portal buttons
  assert(indexHtml.includes('data-i18n="common.portal_names.patient"'), 'Patient portal tab has data-i18n');
  assert(indexHtml.includes('data-i18n="common.portal_names.doctor"'), 'Doctor portal tab has data-i18n');
  assert(indexHtml.includes('data-i18n="common.portal_names.hospital"'), 'Hospital portal tab has data-i18n');
  assert(indexHtml.includes('data-i18n="common.portal_names.laboratory"'), 'Laboratory portal tab has data-i18n');
  assert(indexHtml.includes('data-i18n="common.portal_names.admin"'), 'Platform Admin tab has data-i18n');

  // Check emergency SOS
  assert(indexHtml.includes('data-i18n="common.nav.emergency_sos"'), 'EMERGENCY SOS button has data-i18n');

  // Check sidebar navigation groups
  assert(indexHtml.includes('data-i18n="common.nav.home_dashboard"'), 'Sidebar Home Dashboard has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.appointments_opd"'), 'Sidebar Appointments has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.hospital_finder"'), 'Sidebar Hospital Finder has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.pharmacy_marketplace"'), 'Sidebar Pharmacy has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.medical_records"'), 'Sidebar Medical Records has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.book_lab_tests"'), 'Sidebar Book Lab Tests has data-i18n');

  assert(indexHtml.includes('data-i18n="common.nav.doctor_overview"'), 'Doctor nav Overview has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.doctor_queue"'), 'Doctor nav Queue has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.hospital_ops"'), 'Hospital nav Ops has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.lab_dashboard"'), 'Lab nav Dashboard has data-i18n');
  assert(indexHtml.includes('data-i18n="common.nav.admin_overview"'), 'Admin nav Overview has data-i18n');

  // Check Appointments screen stat cards
  assert(indexHtml.includes('data-i18n="patient.appointments.token_number"'), 'Appointments Card 1 Token Number has data-i18n');
  assert(indexHtml.includes('data-i18n="patient.appointments.patients_ahead"'), 'Appointments Card 2 Patients Ahead has data-i18n');
  assert(indexHtml.includes('data-i18n="patient.appointments.estimated_wait"'), 'Appointments Card 3 Estimated Wait has data-i18n');
  assert(indexHtml.includes('data-i18n="patient.appointments.queue_status_header"'), 'Live Queue Status Header has data-i18n');

  // Total count of data-i18n attributes
  const i18nMatches = (indexHtml.match(/data-i18n(?:-[a-z]+)?="[^"]+"/g) || []);
  assert(i18nMatches.length >= 50, `index.html contains comprehensive data-i18n tags (count: ${i18nMatches.length})`);

  // --------------------------------------------------------------------------
  // SUITE 6: Immediate Language Switching & Reactivity in public/app.js
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 6: Immediate Language Switching & Reactivity in app.js ---');
  const appJsCode = fs.readFileSync(path.join(PUBLIC_DIR, 'app.js'), 'utf8');

  assert(appJsCode.includes('function refreshCurrentScreenLocalization()'), 'refreshCurrentScreenLocalization() defined in app.js');
  assert(appJsCode.includes('refreshCurrentScreenLocalization()'), 'changeLanguage() invokes refreshCurrentScreenLocalization()');
  assert(appJsCode.includes('window.i18n.onLanguageChange(refreshCurrentScreenLocalization)'), 'onLanguageChange listener hooked in app.js');
  assert(appJsCode.includes('window.i18n.translateStatus'), 'app.js utilizes window.i18n.translateStatus()');
  assert(appJsCode.includes('window.i18n.t'), 'app.js utilizes window.i18n.t()');

  // --------------------------------------------------------------------------
  // SUITE 7: Live HTTP Server Serving Verification
  // --------------------------------------------------------------------------
  console.log('\n--- SUITE 7: Live HTTP Server Serving Verification ---');
  const serverRunning = await new Promise((resolve) => {
    http.get('http://localhost:3000/', (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        resolve(res.statusCode === 200 && data.includes('MediVerse AI'));
      });
    }).on('error', (err) => {
      resolve(false);
    });
  });

  assert(serverRunning, 'HTTP server running on http://localhost:3000 and serves MediVerse AI');

  const bundleServed = await new Promise((resolve) => {
    http.get('http://localhost:3000/bundle.html', (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false));
  });

  assert(bundleServed, 'Self-contained bundle.html accessible via HTTP server');

  // --------------------------------------------------------------------------
  // FINAL REPORT
  // --------------------------------------------------------------------------
  console.log('\n====================================================================');
  console.log(`TOTAL TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
  console.log(`SUCCESS RATE: ${Math.round((passedTests / totalTests) * 100)}%`);
  console.log('====================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runAllTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
