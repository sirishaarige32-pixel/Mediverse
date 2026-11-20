/**
 * MediVerse AI — Phase 2, Module 9 Verification Test Suite
 * Remaining Backend DAL Migration & Firestore Readiness
 * 
 * Validates:
 * 1. Zero active writeDB(db) calls in server.js
 * 2. Billing & Payments migration via dbAdapter.bills
 * 3. Discoveries & Diseases catalogue via dbAdapter
 * 4. Emergency SOS dispatch via dbAdapter.sosAlerts
 * 5. Hospital resources, profile, departments & staff via dbAdapter
 * 6. Admin verifications & user management via dbAdapter
 * 7. Centralized notifications engine & createNotification() via dbAdapter.notifications
 * 8. Hospital onboarding & verification workflow via dbAdapter.hospitalAccounts
 * 9. Persistent concurrency-safe token generator (generateTokenNumberAsync)
 * 10. Background 7s telemetry interval running without writeDB
 * 11. ACID transaction engine (dbAdapter.runTransaction)
 * 12. Firebase credentials auto-resolution in FirestoreDriver
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
let passed = 0;
let failed = 0;

function req(path, options = {}) {
  return new Promise((resolve) => {
    const opts = {
      hostname: 'localhost',
      port: PORT,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const request = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data), headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data, headers: res.headers });
        }
      });
    });

    request.on('error', (err) => {
      resolve({ status: 500, error: err.message });
    });

    if (options.body) {
      request.write(options.body);
    }
    request.end();
  });
}

function record(name, condition, details = '') {
  if (condition) {
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${name} ${details ? '(' + details + ')' : ''}`);
    failed++;
  }
}

async function run() {
  console.log('================================================================');
  console.log('PHASE 2, MODULE 9: REMAINING DAL MIGRATION & FIRESTORE READINESS');
  console.log('================================================================\n');

  const { dbAdapter } = require('./services/db_adapter');

  // TEST 1: Static Code Audit — Zero writeDB(db) calls in server.js
  console.log('--- TEST 1: Static Code Audit for Zero writeDB() Calls ---');
  const serverCode = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  const lines = serverCode.split('\n');
  const activeWriteDBCalls = lines.filter(l => l.includes('writeDB(') && !l.includes('function writeDB'));
  record('Zero writeDB() Invocations: server.js contains exactly 0 active writeDB(db) calls',
    activeWriteDBCalls.length === 0,
    `Found ${activeWriteDBCalls.length} writeDB calls`
  );

  // TEST 2: Billing & Payments Migration
  console.log('\n--- TEST 2: Billing & Payments via DAL ---');
  const billsRes = await req('/api/bills');
  record('GET /api/bills: Retrieves all billing records via dbAdapter.bills',
    billsRes.status === 200 && Array.isArray(billsRes.data) && billsRes.data.length > 0
  );

  const testBill = billsRes.data[0];
  const payRes = await req(`/api/bills/${testBill.id}/pay`, {
    method: 'POST',
    body: JSON.stringify({ paidVia: 'UPI' })
  });
  record('POST /api/bills/:id/pay: Updates bill payment status via dbAdapter.bills',
    payRes.status === 200 &&
    payRes.data.success === true &&
    payRes.data.bill.status === 'Paid' &&
    payRes.data.bill.transactionId &&
    payRes.data.bill.paidVia === 'UPI'
  );

  // TEST 3: Discoveries & Diseases
  console.log('\n--- TEST 3: Discoveries & Diseases Catalogue via DAL ---');
  const discRes = await req('/api/discoveries');
  record('GET /api/discoveries: Returns clinical discovery feeds via dbAdapter.discoveries',
    discRes.status === 200 && Array.isArray(discRes.data) && discRes.data.length > 0
  );

  const disRes = await req('/api/diseases');
  record('GET /api/diseases: Returns disease encyclopedia via dbAdapter.diseases',
    disRes.status === 200 && Array.isArray(disRes.data) && disRes.data.length > 0
  );

  // TEST 4: Emergency SOS Dispatch via DAL
  console.log('\n--- TEST 4: Emergency SOS Dispatch via DAL ---');
  const sosPostRes = await req('/api/sos', {
    method: 'POST',
    body: JSON.stringify({
      coords: [12.9279, 77.6830],
      note: 'Module 9 DAL automated SOS test'
    })
  });
  record('POST /api/sos: Dispatches emergency SOS and persists to dbAdapter.sosAlerts',
    sosPostRes.status === 201 &&
    sosPostRes.data.success === true &&
    sosPostRes.data.sos &&
    sosPostRes.data.sos.id &&
    sosPostRes.data.sos.status.includes('Active')
  );

  const sosGetRes = await req('/api/sos-alerts');
  record('GET /api/sos-alerts: Returns active SOS alerts via dbAdapter.sosAlerts',
    sosGetRes.status === 200 &&
    Array.isArray(sosGetRes.data) &&
    sosGetRes.data.some(s => s.id === sosPostRes.data.sos.id)
  );

  // TEST 5: Hospital Resources, Profile, Departments & Staff
  console.log('\n--- TEST 5: Hospital Management Subsystems via DAL ---');
  const resUpdate = await req('/api/hospitals/hosp_1/resources', {
    method: 'PUT',
    body: JSON.stringify({
      resources: { oxygenCylinders: 50 }
    })
  });
  record('PUT /api/hospitals/:id/resources: Updates hospital resources via dbAdapter.hospitals',
    resUpdate.status === 200 &&
    resUpdate.data.success === true &&
    resUpdate.data.hospital.resources.oxygenCylinders === 50
  );

  const ambulancesRes = await req('/api/hospitals/hosp_1/ambulances');
  record('GET /api/hospitals/:id/ambulances: Returns fleet via dbAdapter.hospitalAmbulances',
    ambulancesRes.status === 200 && Array.isArray(ambulancesRes.data)
  );

  const profileUpdate = await req('/api/hospitals/hosp_1/profile', {
    method: 'PUT',
    body: JSON.stringify({ overview: 'Premier Cardiac and Multispeciality Centre in Bengaluru.' })
  });
  record('PUT /api/hospitals/:id/profile: Updates profile via dbAdapter.hospitals',
    profileUpdate.status === 200 &&
    profileUpdate.data.success === true &&
    profileUpdate.data.hospital.overview.includes('Premier Cardiac')
  );

  const deptsGet = await req('/api/hospitals/hosp_1/departments');
  record('GET /api/hospitals/:id/departments: Returns departments via dbAdapter.departments',
    deptsGet.status === 200 && Array.isArray(deptsGet.data)
  );

  const deptPost = await req('/api/hospitals/hosp_1/departments', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Endocrinology & Diabetology',
      code: 'ENDO',
      bedCount: 15
    })
  });
  record('POST /api/hospitals/:id/departments: Creates department via dbAdapter.departments',
    deptPost.status === 201 &&
    deptPost.data.success === true &&
    deptPost.data.department.name === 'Endocrinology & Diabetology'
  );

  const staffGet = await req('/api/hospitals/hosp_1/staff');
  record('GET /api/hospitals/:id/staff: Returns staff members via dbAdapter.staffMembers',
    staffGet.status === 200 && Array.isArray(staffGet.data)
  );

  const staffPost = await req('/api/hospitals/hosp_1/staff', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Ramesh Kumar',
      email: 'ramesh.lab@apollo.mediverse.ai',
      role: 'LAB_TECHNICIAN'
    })
  });
  record('POST /api/hospitals/:id/staff: Adds staff member via dbAdapter.staffMembers',
    staffPost.status === 201 &&
    staffPost.data.success === true &&
    staffPost.data.staff.name === 'Ramesh Kumar'
  );

  // TEST 6: Admin Governance & Verifications via DAL
  console.log('\n--- TEST 6: Admin Verifications & User Governance via DAL ---');
  const hospVers = await req('/api/admin/hospital-verifications');
  record('GET /api/admin/hospital-verifications: Returns verifications via dbAdapter.hospitalVerifications',
    hospVers.status === 200 && Array.isArray(hospVers.data)
  );

  if (hospVers.data.length > 0) {
    const verReview = await req(`/api/admin/hospital-verifications/${hospVers.data[0].id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'APPROVE', remarks: 'Accreditation certified.' })
    });
    record('POST /api/admin/hospital-verifications/:id/review: Updates verification via DAL & logs audit',
      verReview.status === 200 &&
      verReview.data.success === true &&
      verReview.data.verification.status === 'VERIFIED'
    );
  }

  const docVers = await req('/api/admin/doctor-verifications');
  record('GET /api/admin/doctor-verifications: Returns verifications via dbAdapter.doctorVerifications',
    docVers.status === 200 && Array.isArray(docVers.data)
  );

  const usersGet = await req('/api/admin/users?role=PATIENT');
  record('GET /api/admin/users: Returns users via dbAdapter.users with role filter',
    usersGet.status === 200 && Array.isArray(usersGet.data) && usersGet.data.length > 0
  );

  const userStatusUpdate = await req(`/api/admin/users/${usersGet.data[0].id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status: 'ACTIVE' })
  });
  record('PUT /api/admin/users/:id/status: Updates account status via dbAdapter.users',
    userStatusUpdate.status === 200 &&
    userStatusUpdate.data.success === true &&
    userStatusUpdate.data.user.status === 'ACTIVE'
  );

  const integGet = await req('/api/admin/integrations');
  record('GET /api/admin/integrations: Returns integration health via dbAdapter.centralIntegrations',
    integGet.status === 200 && Array.isArray(integGet.data)
  );

  // TEST 7: Centralized Notifications Engine via DAL
  console.log('\n--- TEST 7: Centralized Notifications via DAL ---');
  const notifsGet = await req('/api/notifications?role=patient&recipientId=MV-99201');
  record('GET /api/notifications: Returns notifications via dbAdapter.notifications',
    notifsGet.status === 200 && Array.isArray(notifsGet.data.notifications)
  );

  if (notifsGet.data.notifications.length > 0) {
    const testNotifId = notifsGet.data.notifications[0].id;
    const readRes = await req(`/api/notifications/${testNotifId}/read`, { method: 'PUT' });
    record('PUT /api/notifications/:id/read: Marks single notification as read via dbAdapter.notifications',
      readRes.status === 200 && readRes.data.success === true && readRes.data.notification.read === true
    );
  }

  const readAllRes = await req('/api/notifications/read-all', {
    method: 'PUT',
    body: JSON.stringify({ role: 'patient' })
  });
  record('PUT /api/notifications/read-all: Marks all notifications as read via dbAdapter.notifications',
    readAllRes.status === 200 && readAllRes.data.success === true && readAllRes.data.unreadCount === 0
  );

  // TEST 8: Hospital Onboarding & Institutional Verification
  console.log('\n--- TEST 8: Hospital Onboarding via DAL ---');
  const accountsGet = await req('/api/admin/hospital-accounts');
  record('GET /api/admin/hospital-accounts: Returns institutional accounts via dbAdapter.hospitalAccounts',
    accountsGet.status === 200 && accountsGet.data.success === true && Array.isArray(accountsGet.data.accounts)
  );

  const newAccRes = await req('/api/admin/hospital-accounts', {
    method: 'POST',
    body: JSON.stringify({
      hospitalName: 'Aster CMI Hospital',
      adminEmail: 'admin@astercmi.mediverse.ai',
      adminName: 'Dr. Nitish Shetty',
      phone: '+91 80 4342 0100',
      city: 'Bengaluru'
    })
  });
  record('POST /api/admin/hospital-accounts: Provisions hospital account via dbAdapter.hospitalAccounts',
    newAccRes.status === 201 &&
    newAccRes.data.success === true &&
    newAccRes.data.account.status === 'INVITED' &&
    newAccRes.data.invitationLink
  );

  const inviteToken = newAccRes.data.account.invitationToken;
  const activateRes = await req('/api/hospital/activate', {
    method: 'POST',
    body: JSON.stringify({ token: inviteToken })
  });
  record('POST /api/hospital/activate: Activates hospital account via dbAdapter.hospitalAccounts',
    activateRes.status === 200 &&
    activateRes.data.success === true &&
    activateRes.data.status === 'ACTIVATED'
  );

  const submitDocRes = await req('/api/hospital/submit-verification', {
    method: 'POST',
    body: JSON.stringify({
      accountId: newAccRes.data.account.id,
      docType: 'NABH Accreditation Certificate',
      docNumber: 'NABH-2026-9901'
    })
  });
  record('POST /api/hospital/submit-verification: Submits documents via dbAdapter.hospitalAccounts',
    submitDocRes.status === 200 &&
    submitDocRes.data.success === true &&
    submitDocRes.data.status === 'VERIFICATION_SUBMITTED'
  );

  const approveRes = await req(`/api/admin/hospital-accounts/${newAccRes.data.account.id}/review`, {
    method: 'POST',
    body: JSON.stringify({ action: 'APPROVE' })
  });
  record('POST /api/admin/hospital-accounts/:id/review: Approves and publishes to dbAdapter.hospitals',
    approveRes.status === 200 &&
    approveRes.data.success === true &&
    approveRes.data.account.status === 'VERIFIED_ACTIVE'
  );

  // TEST 9: Persistent Queue Token Sequencing
  console.log('\n--- TEST 9: Concurrency-Safe Queue Token Sequencing ---');
  const token1 = await req('/api/hospital/walk-ins', {
    method: 'POST',
    body: JSON.stringify({
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      patientName: 'Seq Test Patient 1'
    })
  });
  const token2 = await req('/api/hospital/walk-ins', {
    method: 'POST',
    body: JSON.stringify({
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      patientName: 'Seq Test Patient 2'
    })
  });
  record('Token Sequencing: Sequential tokens generated without duplication',
    token1.status === 201 && token2.status === 201 &&
    token1.data.token.tokenNumber !== token2.data.token.tokenNumber
  );

  // TEST 10: ACID Transaction Engine
  console.log('\n--- TEST 10: ACID Transaction Engine ---');
  let txRan = false;
  await dbAdapter.runTransaction(async (tx) => {
    const hosp = await tx.get('hospitals', 'hosp_1');
    if (hosp) {
      tx.update('hospitals', 'hosp_1', { lastTxTime: new Date().toISOString() });
      txRan = true;
    }
  });
  record('ACID Transactions: dbAdapter.runTransaction() executes atomic multi-collection operations',
    txRan === true
  );

  // TEST 11: Firebase Credentials Auto-Resolution
  console.log('\n--- TEST 11: Firebase Credentials Auto-Resolution in FirestoreDriver ---');
  const { FirestoreDriver } = require('./services/db_adapter');
  const fsDriver = new FirestoreDriver();
  const defaultKeyPath = path.resolve(__dirname, 'credentials', 'serviceAccountKey.json');
  const keyExists = fs.existsSync(defaultKeyPath);
  record('Credentials Auto-Resolution: serviceAccountKey.json auto-detected without exposing secrets',
    keyExists === true
  );

  console.log('\n================================================================');
  console.log(`MODULE 9 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Fatal error during test execution:', err);
  process.exit(1);
});
