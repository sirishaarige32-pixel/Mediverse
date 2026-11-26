const http = require('http');
const assert = require('assert');

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://127.0.0.1:3000');
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let setCookie = res.headers['set-cookie'];
        let parsedBody;
        try {
          parsedBody = JSON.parse(data);
        } catch (e) {
          parsedBody = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          setCookie,
          body: parsedBody
        });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function parseCookieHeaders(setCookieArray) {
  if (!setCookieArray) return { cookieHeader: '', csrfToken: '' };
  const cookiePairs = setCookieArray.map(c => c.split(';')[0]);
  const cookieHeader = cookiePairs.join('; ');
  let csrfToken = '';
  for (const pair of cookiePairs) {
    if (pair.startsWith('XSRF-TOKEN=')) {
      csrfToken = pair.substring('XSRF-TOKEN='.length);
    }
  }
  return { cookieHeader, csrfToken };
}

async function runIsolationSuite() {
  console.log('========================================================================');
  console.log('  MEDIVERSE AI — PROFILE IDENTITY & FAMILY HEALTH MANAGEMENT TEST SUITE');
  console.log('========================================================================\n');

  let passedCount = 0;
  let failedCount = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passedCount++;
    } catch (err) {
      console.error(`  [FAIL] ${name}: ${err.message}`);
      failedCount++;
    }
  }

  // 1. Unauthenticated / Demo Context: Aarav Sharma remains intact
  await test('TEST 7: Aarav Sharma demo profile remains intact for unauthenticated/demo calls', async () => {
    const res = await request('GET', '/api/patient/context');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.isPrimary, true);
    assert.strictEqual(res.body.profile.name, 'Aarav Sharma');
    assert.strictEqual(res.body.profile.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.body.profile.age, 68);
  });

  // 2. Register/Login Sairam with full registration schema
  const sairamEmail = `sairam.test.${Date.now()}@example.com`;
  const sairamPhone = `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`;
  const sairamPassword = 'Password123!';
  let sairamCookie = '';
  let sairamCsrf = '';
  let sairamUser = null;

  await test('TEST 3: New user gets separate isolated profile and patient ID on registration', async () => {
    const regRes = await request('POST', '/api/auth/register', {
      fullName: 'sairam',
      email: sairamEmail,
      phone: sairamPhone,
      dateOfBirth: '1990-01-01',
      gender: 'Male',
      password: sairamPassword,
      confirmPassword: sairamPassword,
      termsAccepted: true,
      privacyAccepted: true,
      healthDataConsented: true
    });

    assert.strictEqual(regRes.status, 201, `Expected 201 Created but got ${regRes.status}: ${JSON.stringify(regRes.body)}`);
    assert.strictEqual(regRes.body.success, true);
    assert.ok(regRes.body.user);
    assert.strictEqual(regRes.body.user.name, 'sairam');
    assert.ok(regRes.body.user.patientId);
    assert.notStrictEqual(regRes.body.user.patientId, 'MV-DEMO-001');

    sairamUser = regRes.body.user;
    const parsed = parseCookieHeaders(regRes.setCookie);
    sairamCookie = parsed.cookieHeader;
    sairamCsrf = parsed.csrfToken;
    assert.ok(sairamCookie, 'Expected session cookie to be set');
  });

  // 3. Sairam Profile Identity: displays Sairam, not Aarav
  await test('TEST 1: Sairam login displays Sairam profile (not Aarav)', async () => {
    const profRes = await request('GET', '/api/profile', null, {
      Cookie: sairamCookie
    });

    assert.strictEqual(profRes.status, 200);
    assert.strictEqual(profRes.body.name, 'sairam');
    assert.strictEqual(profRes.body.patientId, sairamUser.patientId);
    assert.notStrictEqual(profRes.body.name, 'Aarav Sharma');
    assert.notStrictEqual(profRes.body.patientId, 'MV-DEMO-001');
  });

  // 4. Sairam Patient Context: primary profile is Sairam (Self)
  await test('TEST 2: Sairam patient context shows Sairam (Self) as Primary Account', async () => {
    const ctxRes = await request('GET', `/api/patient/context?patientId=${encodeURIComponent(sairamUser.patientId)}`, null, {
      Cookie: sairamCookie
    });

    assert.strictEqual(ctxRes.status, 200);
    assert.strictEqual(ctxRes.body.isPrimary, true);
    assert.strictEqual(ctxRes.body.profile.name, 'sairam');
    assert.strictEqual(ctxRes.body.profile.patientId, sairamUser.patientId);
  });

  // 5. New user family list is strictly isolated (0 demo family members)
  await test('TEST 4: New user My Family has 0 demo family members', async () => {
    const famRes = await request('GET', '/api/family', null, {
      Cookie: sairamCookie
    });

    assert.strictEqual(famRes.status, 200);
    assert.ok(Array.isArray(famRes.body));
    const hasDemoFamily = famRes.body.some(f => f.name.includes('Sharma') || f.id === 'MV-FAM-001');
    assert.strictEqual(hasDemoFamily, false, 'Real user must not see Aarav demo family members');
    assert.strictEqual(famRes.body.length, 0);
  });

  // 6. Sairam adds family member; appears only in Sairam's list
  let addedMemberId = '';
  await test('TEST 5: Sairam adds family member; appears only in Sairam list', async () => {
    const addRes = await request('POST', '/api/family', {
      name: 'Lakshmi',
      relation: 'Spouse',
      dob: '1985-05-15',
      gender: 'Female',
      bloodGroup: 'B +ve',
      phone: '+91 9876543211',
      conditions: 'None'
    }, {
      Cookie: sairamCookie,
      'X-CSRF-Token': sairamCsrf
    });

    assert.strictEqual(addRes.status, 201, `Failed to add family member: ${JSON.stringify(addRes.body)}`);
    assert.strictEqual(addRes.body.success, true);
    assert.ok(addRes.body.member);
    assert.strictEqual(addRes.body.member.name, 'Lakshmi');
    assert.strictEqual(addRes.body.member.ownerUid, sairamUser.id);
    addedMemberId = addRes.body.member.id;

    // Verify family list now has exactly 1 member
    const famRes = await request('GET', '/api/family', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(famRes.status, 200);
    assert.strictEqual(famRes.body.length, 1);
    assert.strictEqual(famRes.body[0].name, 'Lakshmi');
    assert.strictEqual(famRes.body[0].age, 41); // calculated age from 1985
  });

  // 7. Sairam updates profile with complete demographics and calculates age
  await test('TEST 6: Sairam updates profile with DOB, blood group, address and persists data', async () => {
    const updateRes = await request('POST', '/api/profile', {
      name: 'Sairam Kumar',
      phone: sairamPhone,
      dob: '1982-10-20',
      gender: 'Male',
      bloodGroup: 'A +ve',
      height: '178 cm',
      weight: '75 kg',
      address: 'Flat 302, Prestige Palms, Whitefield, Bengaluru',
      emergencyContact: { name: 'Lakshmi', phone: '+91 9876543211' },
      allergies: ['Penicillin'],
      chronicConditions: ['None'],
      medications: ['None']
    }, {
      Cookie: sairamCookie,
      'X-CSRF-Token': sairamCsrf
    });

    assert.strictEqual(updateRes.status, 200, `Failed to update profile: ${JSON.stringify(updateRes.body)}`);
    assert.strictEqual(updateRes.body.success, true);

    const getUpdated = await request('GET', '/api/profile', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(getUpdated.status, 200);
    assert.strictEqual(getUpdated.body.name, 'Sairam Kumar');
    assert.strictEqual(getUpdated.body.bloodGroup, 'A +ve');
    assert.strictEqual(getUpdated.body.dob, '1982-10-20');
    assert.strictEqual(getUpdated.body.age, 44);
    assert.strictEqual(getUpdated.body.address, 'Flat 302, Prestige Palms, Whitefield, Bengaluru');
  });

  // 8. Family Health History & Summary
  await test('TEST 6b: Family health history tracking and summary calculation', async () => {
    const histRes = await request('POST', '/api/family-history', {
      condition: 'Hypertension',
      relative: 'Father',
      ageOfOnset: 55,
      status: 'Managed',
      notes: 'Controlled on amlodipine'
    }, {
      Cookie: sairamCookie,
      'X-CSRF-Token': sairamCsrf
    });

    assert.strictEqual(histRes.status, 201, `Failed to add family history: ${JSON.stringify(histRes.body)}`);
    assert.strictEqual(histRes.body.success, true);

    const summaryRes = await request('GET', '/api/family-summary', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(summaryRes.status, 200);
    assert.strictEqual(summaryRes.body.familyMembersCount, 1);
    assert.strictEqual(summaryRes.body.reportedConditionsCount, 1);
  });

  // 9. Unauthorized Access to Another Patient's Profile / Records returns 401/403
  await test('TEST 9: Sairam cannot access Aarav or unrelated stranger records (returns 403)', async () => {
    // Sairam attempts to query Aarav's private profile
    const unauthProf = await request('GET', '/api/profile?patientId=MV-DEMO-001', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(unauthProf.status, 403, 'Expected 403 Forbidden when accessing another patient profile');

    // Sairam attempts to query Aarav's appointments
    const unauthApts = await request('GET', '/api/patient/appointments?patientId=MV-DEMO-001', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(unauthApts.status, 403, 'Expected 403 Forbidden for unauthorized appointments');

    // Sairam attempts to query Aarav's context
    const unauthCtx = await request('GET', '/api/patient/context?patientId=MV-DEMO-001', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(unauthCtx.status, 403, 'Expected 403 Forbidden for unauthorized patient context');
  });

  // 10. Family Profile Switching Keeps Firebase Session Identity Constant
  await test('TEST 10: Switching to family member context keeps session identity constant', async () => {
    // Switch to Lakshmi context
    const switchRes = await request('GET', `/api/patient/context?patientId=${encodeURIComponent(addedMemberId)}`, null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(switchRes.status, 200);
    assert.strictEqual(switchRes.body.isPrimary, false);
    assert.strictEqual(switchRes.body.profile.name, 'Lakshmi');
    assert.strictEqual(switchRes.body.profile.relation, 'Spouse');

    // Verify session user identity still belongs to Sairam
    const sessionRes = await request('GET', '/api/auth/session/me', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(sessionRes.status, 200);
    assert.strictEqual(sessionRes.body.authenticated, true);
    assert.strictEqual(sessionRes.body.user.name, 'Sairam Kumar');
    assert.strictEqual(sessionRes.body.user.id, sairamUser.id);
  });

  // 11. Clinical Isolation: Appointments, Notifications, Lab Reports do not leak demo data
  await test('TEST 11: Appointments, notifications, and lab reports do not leak demo data to Sairam', async () => {
    // Notifications
    const notifs = await request('GET', '/api/notifications', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(notifs.status, 200);
    const hasAaravNotifs = notifs.body.notifications.some(n => n.recipientId === 'MV-DEMO-001' || n.recipientId === 'MV-99201');
    assert.strictEqual(hasAaravNotifs, false, 'Notifications must not leak Aarav personal alerts');

    // Patient Dashboard Data
    const dashData = await request('GET', '/api/patient/dashboard-data', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(dashData.status, 200);
    assert.strictEqual(dashData.body.activeAppointment, null, 'New patient must not inherit Aarav active appointment');
    assert.strictEqual(dashData.body.activeQueueToken, null, 'New patient must not inherit Aarav queue token');
    assert.strictEqual(dashData.body.recentLabReports.length, 0, 'New patient must not inherit Aarav lab reports');

    // Appointments
    const apts = await request('GET', '/api/appointments', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(apts.status, 200);
    const hasAaravApt = apts.body.some(a => a.patientName === 'Aarav Sharma' || a.patientId === 'MV-DEMO-001');
    assert.strictEqual(hasAaravApt, false, 'Appointments must not leak Aarav bookings');
  });

  // 12. Account Switching Clears Cache / Logout works cleanly
  await test('TEST 8: Logout cleanly invalidates session and clears access', async () => {
    const logoutRes = await request('POST', '/api/auth/session/logout', null, {
      Cookie: sairamCookie,
      'X-CSRF-Token': sairamCsrf
    });
    assert.strictEqual(logoutRes.status, 200);

    const checkRes = await request('GET', '/api/auth/session/me', null, {
      Cookie: sairamCookie
    });
    assert.strictEqual(checkRes.status, 200);
    assert.strictEqual(checkRes.body.authenticated, false);
  });

  console.log('\n========================================================================');
  console.log(`  VERIFICATION RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log('========================================================================');

  if (failedCount > 0) {
    process.exit(1);
  }
}

runIsolationSuite().catch(err => {
  console.error('Fatal test suite error:', err);
  process.exit(1);
});
