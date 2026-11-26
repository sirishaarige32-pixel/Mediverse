const { spawn } = require('child_process');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
console.log('Starting MediVerse server in-process runner...');

const serverProc = spawn(process.execPath, [serverPath], {
  cwd: __dirname,
  env: { ...process.env, PORT: '3000' },
  stdio: ['pipe', 'pipe', 'pipe']
});

let serverReady = false;

serverProc.stdout.on('data', data => {
  const text = data.toString();
  if (text.includes('MediVerse AI backend server is running')) {
    serverReady = true;
  }
});

serverProc.stderr.on('data', data => {
  const errText = data.toString();
  // Filter benign deprecation warnings
  if (!errText.includes('DeprecationWarning')) {
    console.error('[Server Error]', errText);
  }
});

async function waitForServer(timeoutMs = 10000) {
  const start = Date.now();
  while (!serverReady && (Date.now() - start < timeoutMs)) {
    await new Promise(r => setTimeout(r, 200));
  }
  if (!serverReady) {
    throw new Error('Server did not start within ' + timeoutMs + 'ms');
  }
  // Brief pause for port binding
  await new Promise(r => setTimeout(r, 500));
}

async function run() {
  try {
    await waitForServer();
    const targetTest = process.argv[2] ? path.resolve(__dirname, process.argv[2]) : path.join(__dirname, 'test_profile_family_isolation_suite.js');
    console.log(`MediVerse server is ready. Launching test suite: ${path.basename(targetTest)}...`);
    
    // Spawn test suite in the same network session
    const testProc = spawn(process.execPath, [targetTest], {
      cwd: __dirname,
      stdio: 'inherit'
    });

    testProc.on('close', code => {
      serverProc.kill();
      process.exit(code);
    });
  } catch (err) {
    console.error('Runner failed:', err);
    serverProc.kill();
    process.exit(1);
  }
}

run();
