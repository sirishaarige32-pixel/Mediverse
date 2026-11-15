const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database File Path
const DB_PATH = path.join(__dirname, 'db.json');

// Helper to read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return {};
  }
}

// Helper to write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

// Load DB
let db = readDB();

// SSE Clients List for Real-time broadcasts
let sseClients = [];

// SSE Streaming Route
app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);

  // Send initial signal
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Real-time telemetry stream active' })}\n\n`);

  req.on('close', () => {
    sseClients = sseClients.filter(client => client !== res);
  });
});

// Helper to broadcast SSE event
function broadcastSSE(type, data) {
  const payload = JSON.stringify({ type, data });
  sseClients.forEach(client => {
    client.write(`data: ${payload}\n\n`);
  });
}

// Simulate dynamic resource fluctuations every 7 seconds
setInterval(() => {
  if (db.hospitals && db.hospitals.length > 0) {
    // Choose a random hospital to fluctuate
    const randomIndex = Math.floor(Math.random() * db.hospitals.length);
    const hospital = db.hospitals[randomIndex];

    // Fluctuate ICU or General Beds or Oxygen
    const resourceKeys = ['icuBeds', 'generalBeds', 'emergencyBeds', 'oxygenCylinders'];
    const selectedKey = resourceKeys[Math.floor(Math.random() * resourceKeys.length)];

    if (selectedKey === 'oxygenCylinders') {
      const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
      hospital.resources.oxygenCylinders = Math.max(10, hospital.resources.oxygenCylinders + change);
    } else {
      const bedObj = hospital.resources[selectedKey];
      const change = Math.floor(Math.random() * 3) - 1; // -1 to +1
      bedObj.available = Math.max(0, Math.min(bedObj.total, bedObj.available + change));
    }

    // Fluctuate doctor patient queues
    if (db.doctors && db.doctors.length > 0) {
      db.doctors.forEach(doc => {
        if (doc.hospitalId === hospital.id && doc.availability === 'Available Today') {
          const queueChange = Math.floor(Math.random() * 3) - 1; // -1 to +1
          doc.patientsWaiting = Math.max(1, doc.patientsWaiting + queueChange);
        }
      });
    }

    writeDB(db);
    broadcastSSE('RESOURCE_UPDATE', {
      hospitalId: hospital.id,
      resources: hospital.resources,
      doctors: db.doctors.filter(d => d.hospitalId === hospital.id).map(d => ({ id: d.id, patientsWaiting: d.patientsWaiting }))
    });
  }
}, 7000);

// --- REST API ROUTES ---

// 1. Profile Endpoints
app.get('/api/profile', (req, res) => {
  res.json(db.profile);
});

app.post('/api/profile', (req, res) => {
  db.profile = { ...db.profile, ...req.body };
  writeDB(db);
  res.json({ success: true, profile: db.profile });
});

// Family Members
app.get('/api/family', (req, res) => {
  res.json(db.familyMembers || []);
});

app.post('/api/family', (req, res) => {
  const newMember = {
    id: 'fam_' + Date.now(),
    ...req.body
  };
  if (!db.familyMembers) db.familyMembers = [];
  db.familyMembers.push(newMember);
  writeDB(db);
  res.json({ success: true, member: newMember });
});

// 2. Hospitals Endpoints
app.get('/api/hospitals', (req, res) => {
  res.json(db.hospitals);
});

app.get('/api/hospitals/:id', (req, res) => {
  const hospital = db.hospitals.find(h => h.id === req.params.id);
  if (!hospital) return res.status(404).json({ error: "Hospital not found" });
  res.json(hospital);
});

// 3. Doctors Endpoints
app.get('/api/doctors', (req, res) => {
  res.json(db.doctors);
});

app.get('/api/doctors/:id', (req, res) => {
  const doc = db.doctors.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: "Doctor not found" });
  res.json(doc);
});

// 4. Appointments
app.get('/api/appointments', (req, res) => {
  res.json(db.appointments);
});

app.post('/api/appointments', (req, res) => {
  const { hospitalId, doctorId, date, time, patientName } = req.body;
  const hospital = db.hospitals.find(h => h.id === hospitalId);
  const doctor = db.doctors.find(d => d.id === doctorId);

  if (!hospital || !doctor) {
    return res.status(400).json({ error: "Invalid hospital or doctor details" });
  }

  const newApt = {
    id: 'apt_' + Math.floor(100 + Math.random() * 900),
    patientName: patientName || db.profile.name,
    hospitalName: hospital.name,
    doctorName: doctor.name,
    specialization: doctor.specialization,
    date,
    time,
    status: 'Confirmed',
    qrCode: `APT-${Math.floor(1000 + Math.random() * 9000)}-VAL`,
    fee: doctor.consultationFee
  };

  db.appointments.push(newApt);

  // If doctor availability shows wait times, increment wait times
  doctor.patientsWaiting = (doctor.patientsWaiting || 0) + 1;
  writeDB(db);

  // Broadcast to other UI views (e.g. admin dashboard)
  broadcastSSE('NEW_APPOINTMENT', newApt);

  res.status(201).json({ success: true, appointment: newApt });
});

// 5. Medicines Marketplace
app.get('/api/medicines', (req, res) => {
  const search = req.query.q ? req.query.q.toLowerCase() : '';
  const filtered = db.medicines.filter(med => 
    med.name.toLowerCase().includes(search) || 
    med.type.toLowerCase().includes(search) || 
    med.composition.toLowerCase().includes(search)
  );
  res.json(filtered);
});

// 6. Medicine Reminders
app.get('/api/reminders', (req, res) => {
  res.json(db.reminders);
});

app.post('/api/reminders/:id/status', (req, res) => {
  const reminder = db.reminders.find(r => r.id === req.params.id);
  if (!reminder) return res.status(404).json({ error: "Reminder not found" });
  reminder.status = req.body.status; // Taken, Skipped, Missed
  reminder.lastUpdated = new Date().toISOString().split('T')[0];
  writeDB(db);
  res.json({ success: true, reminder });
});

app.post('/api/reminders', (req, res) => {
  const newReminder = {
    id: 'rem_' + Date.now(),
    medName: req.body.medName,
    time: req.body.time,
    status: 'Scheduled',
    foodRelation: req.body.foodRelation || 'After Food',
    lastUpdated: new Date().toISOString().split('T')[0]
  };
  db.reminders.push(newReminder);
  writeDB(db);
  res.status(201).json({ success: true, reminder: newReminder });
});

// 7. Medical Records
app.get('/api/medical-records', (req, res) => {
  res.json(db.medicalRecords);
});

app.post('/api/medical-records', (req, res) => {
  const { category, hospital, doctor, summary, notes, fileName, trendData } = req.body;
  const newRecord = {
    id: 'rec_' + Date.now(),
    date: new Date().toISOString().split('T')[0],
    category,
    hospital: hospital || "Self Uploaded",
    doctor: doctor || "General Practitioner",
    summary,
    notes: notes || "",
    fileName: fileName || "user_upload.pdf",
    size: "450 KB",
    trendData: trendData || null
  };

  db.medicalRecords.unshift(newRecord); // Add to beginning
  writeDB(db);
  res.status(201).json({ success: true, record: newRecord });
});

// Bills Endpoints
app.get('/api/bills', (req, res) => {
  res.json(db.bills || []);
});

app.post('/api/bills/:id/pay', (req, res) => {
  const bill = db.bills.find(b => b.id === req.params.id);
  if (!bill) return res.status(404).json({ error: "Bill not found" });
  
  bill.status = 'Paid';
  bill.transactionId = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
  bill.paidVia = req.body.paidVia || 'UPI';
  
  writeDB(db);
  res.json({ success: true, bill });
});

// 8. Discoveries & Diseases
app.get('/api/discoveries', (req, res) => {
  res.json(db.discoveries);
});

app.get('/api/diseases', (req, res) => {
  res.json(db.diseases);
});

// 9. Pharmacy Orders
app.get('/api/orders', (req, res) => {
  res.json(db.orders || []);
});

app.post('/api/orders', (req, res) => {
  const { items, totalPrice, paymentMethod, address, insuranceClaimed } = req.body;
  const newOrder = {
    id: 'ord_' + Math.floor(1000 + Math.random() * 9000),
    date: new Date().toISOString().split('T')[0],
    items,
    totalPrice,
    paymentMethod,
    address: address || db.profile.address,
    insuranceClaimed: insuranceClaimed || false,
    status: 'Order Placed',
    eta: '35 mins'
  };

  if (!db.orders) db.orders = [];
  db.orders.push(newOrder);
  writeDB(db);

  // Broadcast live orders to Admin
  broadcastSSE('NEW_ORDER', newOrder);

  // Simulate order status updates over time (delivery simulation)
  setTimeout(() => {
    newOrder.status = 'Dispatched - Pharmacist Checked';
    writeDB(db);
    broadcastSSE('ORDER_STATUS_CHANGE', newOrder);
  }, 10000);

  setTimeout(() => {
    newOrder.status = 'Out for Delivery';
    newOrder.eta = '12 mins';
    writeDB(db);
    broadcastSSE('ORDER_STATUS_CHANGE', newOrder);
  }, 25000);

  setTimeout(() => {
    newOrder.status = 'Delivered';
    newOrder.eta = '0 mins';
    writeDB(db);
    broadcastSSE('ORDER_STATUS_CHANGE', newOrder);
  }, 45000);

  res.status(201).json({ success: true, order: newOrder });
});

// 10. Emergency SOS Endpoints
app.get('/api/sos-alerts', (req, res) => {
  res.json(db.sosAlerts || []);
});

app.post('/api/sos', (req, res) => {
  const { coords, note } = req.body;
  const newSOS = {
    id: 'sos_' + Date.now(),
    patientName: db.profile.name,
    age: db.profile.age,
    bloodGroup: db.profile.bloodGroup,
    allergies: db.profile.allergies,
    coords: coords || [12.9279, 77.6830], // default Apollo area coords
    time: new Date().toLocaleTimeString(),
    status: 'Active / Dispatching Ambulance',
    note: note || "SOS Triggered from Patient Portal"
  };

  if (!db.sosAlerts) db.sosAlerts = [];
  db.sosAlerts.push(newSOS);
  writeDB(db);

  // Broadcast immediate SOS event to admin and all listening clients
  broadcastSSE('SOS_TRIGGERED', newSOS);

  res.status(201).json({ success: true, sos: newSOS });
});

// 11. AI Assistant Chat logic (Heuristic Intelligent Agent)
app.post('/api/ai/chat', (req, res) => {
  const { message, history } = req.body;
  const msg = message.toLowerCase();
  let reply = "";
  let actions = []; // Frontend instructions (e.g. open particular screens)

  // Disclaimers are legally mandatory for AI health assistants
  const disclaimer = "\n\n*Disclaimer: I am an AI medical assistant. This recommendation is for informational purposes only. Please consult a doctor immediately for emergencies or persistent symptoms.*";

  if (msg.includes('emergency') || msg.includes('chest pain') || msg.includes('heart attack') || msg.includes('stroke') || msg.includes('accident')) {
    reply = "🔴 **EMERGENCY DETECTED!** I have identified urgent symptoms. Please click the red SOS button immediately or dial 112. I can locate the nearest trauma center right away. Do you want me to summon an ambulance?";
    actions.push({ type: 'LAUNCH_SOS' });
  } else if (msg.includes('symptom') || msg.includes('fever') || msg.includes('headache') || msg.includes('cough') || msg.includes('pain')) {
    let diseaseRec = "a mild viral infection or cold";
    let docRec = "General Physician";

    if (msg.includes('fever') && msg.includes('chills')) {
      diseaseRec = "Influenza or Malaria";
      docRec = "General Physician / Infectious Disease Expert";
    } else if (msg.includes('headache') && msg.includes('light')) {
      diseaseRec = "Migraine";
      docRec = "Neurologist";
    } else if (msg.includes('chest') || msg.includes('palpitations')) {
      diseaseRec = "Cardiovascular tension";
      docRec = "Cardiologist (e.g., Dr. Sandeep Mehta)";
      actions.push({ type: 'RECOMMEND_DOCTOR', doctorId: 'doc_1' });
    }

    reply = `Based on your symptoms, it could be related to **${diseaseRec}**. I recommend monitoring your temperature and staying hydrated. 

👨‍⚕️ **Recommended Specialist:** We have **${docRec}** available today at Apollo Super Speciality. Would you like me to open the doctor directory to book an appointment?`;
    
    if (docRec.includes("Cardiologist")) {
      actions.push({ type: 'NAVIGATE', screen: 'hospitals' });
    } else {
      actions.push({ type: 'NAVIGATE', screen: 'hospitals' });
    }
  } else if (msg.includes('medicine') || msg.includes('prescription') || msg.includes('buy') || msg.includes('order')) {
    reply = "📦 **Pharmacy Assistant:** I can help you order medicines. I can search our catalog for medications like Metformin (Diabetes) or Telmisartan (Hypertension). Would you like to check the Pharmacy Store?";
    actions.push({ type: 'NAVIGATE', screen: 'pharmacy' });
  } else if (msg.includes('bp') || msg.includes('blood pressure') || msg.includes('report') || msg.includes('sugar') || msg.includes('hba1c')) {
    reply = "📊 **Medical Records Locker:** You have recent blood reports uploaded. Your last HbA1c was **6.8%** and your average blood pressure is **138/82 mmHg**. This is slightly borderline. I can open your medical vault to display the health trend charts.";
    actions.push({ type: 'NAVIGATE', screen: 'records' });
  } else if (msg.includes('hospitals') || msg.includes('nearby') || msg.includes('map')) {
    reply = "📍 **GPS Hospital Finder:** I have detected your location in Bellandur, Bengaluru. The nearest emergency hospital is **Apollo Super Speciality Hospital (1.2 km, 5 mins)**. I can open the map view to show navigation lines.";
    actions.push({ type: 'NAVIGATE', screen: 'hospitals' });
  } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('who are you')) {
    reply = `Hello ${db.profile.name}! I am your **MediVerse AI Assistant**. I can help you:
    
- 🌡️ Check symptoms & recommend doctors.
- 📅 Book appointments and set reminders.
- 💊 Upload prescriptions & order medicines.
- 📁 Search and analyze your medical records.
- 🚨 Guide you in an emergency.
    
How can I assist you today? (You can also speak to me using the microphone button!)`;
  } else {
    reply = `I understand your question regarding "${message}". For customized care, I can recommend consultation with our top specialists. Would you like to view our doctor directory, or should I search the global disease database for more clinical info?`;
  }

  res.json({
    reply: reply + disclaimer,
    actions
  });
});

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`MediVerse AI backend server is running!`);
  console.log(`Local URL: http://localhost:${PORT}`);
  console.log(`Telemetry stream: http://localhost:${PORT}/api/stream`);
  console.log(`========================================`);
});
