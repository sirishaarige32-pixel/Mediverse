const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');

function waitForServer(retries = 30) {
  return new Promise((resolve, reject) => {
    const check = (remaining) => {
      const req = http.get('http://localhost:3000/api/health', (res) => {
        resolve();
      });
      req.on('error', () => {
        if (remaining <= 0) return reject(new Error('Server failed to start on port 3000'));
        setTimeout(() => check(remaining - 1), 300);
      });
    };
    check(retries);
  });
}

async function main() {
  console.log('Spawning MediVerse server on port 3000...');
  const server = spawn('node', ['server.js'], {
    cwd: __dirname,
    stdio: 'ignore'
  });

  server.on('error', (e) => {
    console.error('Failed to start server:', e);
    process.exit(1);
  });

  try {
    await waitForServer();
    console.log('MediVerse server is healthy on port 3000.\n');

    const suites = [
      'test_hospital_map_leaflet.js',
      'test_profile_family_isolation_suite.js',
      'test_firebase_auth_suite.js',
      'test_registration_suite.js',
      'test_phase1_security_suite.js',
      'test_demo_instant_access.js'
    ];

    let allPassed = true;
    for (const suite of suites) {
      console.log(`\n======================================================`);
      console.log(`RUNNING SUITE: ${suite}`);
      console.log(`======================================================\n`);
      try {
        execSync(`node ${suite}`, {
          cwd: __dirname,
          stdio: 'inherit'
        });
      } catch (e) {
        console.error(`Suite ${suite} failed with exit code ${e.status}`);
        allPassed = false;
      }
    }

    server.kill();

    if (!allPassed) {
      console.error('\n❌ SOME TEST SUITES FAILED!');
      process.exit(1);
    } else {
      console.log('\n🎉 ALL 6 TEST SUITES PASSED 100%!');
      process.exit(0);
    }
  } catch (err) {
    console.error('Error running test runner:', err);
    if (server) server.kill();
    process.exit(1);
  }
}

main();
