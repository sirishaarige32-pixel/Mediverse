/**
 * MediVerse AI — Database Abstraction Layer (DAL)
 * Phase 1: Foundation with Pluggable Drivers (JSON Active, Firestore Prepared)
 *
 * Design Goals:
 * 1. Support DB_DRIVER=json (default/active) and DB_DRIVER=firestore (prepared).
 * 2. Asynchronous API with race-condition prevention (write queue & atomic temp-write rename).
 * 3. 100% backward compatibility with existing db.json schema and demo data.
 * 4. Prepared for Firestore without installing Firebase dependencies yet.
 * 5. Strict error handling: in production, never silently fall back if a driver fails.
 */

const fs = require('fs');
const path = require('path');

// Global configuration
const DEFAULT_DRIVER = 'json';
const DB_PATH = path.join(__dirname, '..', 'db.json');

/**
 * Calculates human age in full years from an ISO or standard date string
 */
function calculateAgeFromDob(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

/**
 * Base Driver Interface (Contract for Storage Engines)
 */
class BaseDriver {
  constructor(name) {
    this.name = name;
  }

  async initialize() {
    throw new Error(`initialize() not implemented in ${this.name}`);
  }

  async getCollection(collectionName) {
    throw new Error(`getCollection() not implemented in ${this.name}`);
  }

  async find(collectionName, query = {}) {
    throw new Error(`find() not implemented in ${this.name}`);
  }

  async findOne(collectionName, query = {}) {
    throw new Error(`findOne() not implemented in ${this.name}`);
  }

  async findById(collectionName, id) {
    throw new Error(`findById() not implemented in ${this.name}`);
  }

  async insert(collectionName, doc) {
    throw new Error(`insert() not implemented in ${this.name}`);
  }

  async update(collectionName, id, updates) {
    throw new Error(`update() not implemented in ${this.name}`);
  }

  async delete(collectionName, id) {
    throw new Error(`delete() not implemented in ${this.name}`);
  }

  async count(collectionName, query = {}) {
    throw new Error(`count() not implemented in ${this.name}`);
  }

  async getProfile(userIdOrPatientId = null) {
    throw new Error(`getProfile() not implemented in ${this.name}`);
  }

  async updateProfile(updates, userIdOrPatientId = null) {
    throw new Error(`updateProfile() not implemented in ${this.name}`);
  }

  async getRawData() {
    throw new Error(`getRawData() not implemented in ${this.name}`);
  }

  async syncRawData(data) {
    throw new Error(`syncRawData() not implemented in ${this.name}`);
  }
}

/**
 * JSON Storage Driver
 * Reads and persists data to db.json with in-memory caching, serialized writes,
 * atomic temp-file renaming to eliminate race conditions, and legacy compatibility.
 */
class JsonDriver extends BaseDriver {
  constructor(filePath = DB_PATH) {
    super('json');
    this.filePath = filePath;
    this.data = null;
    this._writeQueue = Promise.resolve(); // Serialized write queue for async race prevention
    this._isWriting = false;
  }

  async initialize() {
    this.data = this._readFromDisk();
    return this;
  }

  _readFromDisk() {
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        if (!fs.existsSync(this.filePath)) {
          console.warn(`[JsonDriver] File not found at ${this.filePath}. Initializing empty database.`);
          return {};
        }
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        this._ensureRequiredDefaults(parsed);
        return parsed;
      } catch (err) {
        if (attempt < 4) {
          const start = Date.now();
          while (Date.now() - start < 50) {}
          continue;
        }
        console.error(`[JsonDriver] Failed to read ${this.filePath}:`, err.message);
        throw new Error(`JSON Database Read Error: ${err.message}`);
      }
    }
  }

  _ensureRequiredDefaults(targetDb) {
    if (!targetDb) return;
    if (!targetDb.profile) targetDb.profile = {};
    if (!targetDb.profile.patientId) targetDb.profile.patientId = 'MV-DEMO-001';
    if (!targetDb.users) targetDb.users = [];
    if (!targetDb.familyMembers) targetDb.familyMembers = [];
    if (!targetDb.medicalRecords) targetDb.medicalRecords = [];
    if (!targetDb.appointments) targetDb.appointments = [];
    if (!targetDb.doctors) targetDb.doctors = [];
    if (!targetDb.doctorSchedules) targetDb.doctorSchedules = [];
    if (!targetDb.scheduleChangeRequests) targetDb.scheduleChangeRequests = [];
    if (!targetDb.queueTokens) targetDb.queueTokens = [];
    if (!targetDb.walkInTokens) targetDb.walkInTokens = [];
    if (!targetDb.doctorQueues) targetDb.doctorQueues = {};
    if (!targetDb.hospitalConfigs) targetDb.hospitalConfigs = {};
    if (!targetDb.auditLogs) targetDb.auditLogs = [];
    if (!targetDb.medicines) targetDb.medicines = [];
    if (!targetDb.verifiedPharmacies) targetDb.verifiedPharmacies = [];
    if (!targetDb.pharmacyOrders) {
      targetDb.pharmacyOrders = Array.isArray(targetDb.orders) ? [...targetDb.orders] : [];
    }
    if (!targetDb.orders) {
      targetDb.orders = Array.isArray(targetDb.pharmacyOrders) ? [...targetDb.pharmacyOrders] : [];
    }
    if (!Array.isArray(targetDb.pharmacyInventory)) {
      targetDb.pharmacyInventory = [];
    }
    const hosps = ['hosp_1', 'hosp_2', 'hosp_3'];
    const meds = Array.isArray(targetDb.medicines) ? targetDb.medicines : [];
    hosps.forEach((hId, hIdx) => {
      const pId = `pharm_${hIdx + 1}`;
      const baseMultiplier = hIdx === 0 ? 50 : hIdx === 1 ? 35 : 20;
      meds.forEach(m => {
        const exists = targetDb.pharmacyInventory.some(i => i.hospitalId === hId && i.medicineId === m.id);
        if (!exists) {
          targetDb.pharmacyInventory.push({
            id: `inv_${hId}_${m.id}`,
            hospitalId: hId,
            pharmacyId: pId,
            medicineId: m.id,
            medicineName: m.name,
            brandName: m.brandName || m.name,
            category: m.category || m.type || 'General',
            stock: baseMultiplier,
            reorderLevel: 10,
            batchNumber: `BAT-${hId.toUpperCase()}-${m.id.toUpperCase()}-2026`,
            expiryDate: m.expiry || '2028-06-30',
            unitPrice: m.price || 120,
            lastUpdated: new Date().toISOString()
          });
        }
      });
    });

    // Laboratory collections defaults
    if (!targetDb.labOrders) targetDb.labOrders = [];
    if (!targetDb.labUploads) targetDb.labUploads = [];
    if (!targetDb.labPatientBookings) targetDb.labPatientBookings = [];
    if (!targetDb.labTestCatalogue) targetDb.labTestCatalogue = [];
    if (!targetDb.labTests) {
      targetDb.labTests = Array.isArray(targetDb.labTestCatalogue) ? [...targetDb.labTestCatalogue] : [];
    }

    // Laboratory multi-hospital inventory defaults
    if (!Array.isArray(targetDb.labInventory)) {
      targetDb.labInventory = [];
    }
    const labItems = [
      { key: 'cbc_reagent', code: 'REAG-CBC-01', name: 'CBC Hematology 5-Part Differential Reagent Pack', category: 'Reagent', unit: 'Packs', cost: 1850 },
      { key: 'edta_vials', code: 'VIAL-EDTA-K2', name: 'K2-EDTA 3ml Vacuum Blood Collection Tubes (Pack of 100)', category: 'Collection Consumable', unit: 'Boxes', cost: 650 },
      { key: 'glucose_reagent', code: 'REAG-GLUC-HK', name: 'Hexokinase Glucose Enzymatic Colorimetric Assay Kit', category: 'Reagent', unit: 'Kits', cost: 1200 },
      { key: 'lipid_reagent', code: 'REAG-LIP-CHOL', name: 'Direct Enzymatic Lipid Profile / Cholesterol Reagent System', category: 'Assay Kit', unit: 'Kits', cost: 2450 },
      { key: 'lft_reagent', code: 'REAG-LFT-MULTI', name: 'Comprehensive Liver Function Multi-Calibrator Pack', category: 'Assay Kit', unit: 'Kits', cost: 2800 },
      { key: 'kft_reagent', code: 'REAG-KFT-CREAT', name: 'Jaffe Modified Creatinine & Urea Nitrogen Assay Pack', category: 'Assay Kit', unit: 'Kits', cost: 1650 },
      { key: 'sterile_swabs', code: 'SWAB-ST-AMIES', name: 'Amies Transport Sterile Microbiological Swab Kits (Pack of 50)', category: 'Collection Consumable', unit: 'Boxes', cost: 480 }
    ];

    hosps.forEach((hId, hIdx) => {
      const hMultiplier = hIdx === 0 ? 60 : hIdx === 1 ? 40 : 25;
      labItems.forEach(item => {
        const exists = targetDb.labInventory.some(i => i.hospitalId === hId && (i.itemCode === item.code || i.id === `inv_lab_${hId}_${item.key}`));
        if (!exists) {
          targetDb.labInventory.push({
            id: `inv_lab_${hId}_${item.key}`,
            hospitalId: hId,
            itemCode: item.code,
            itemName: item.name,
            category: item.category,
            stock: hMultiplier,
            unit: item.unit,
            reorderLevel: 15,
            batchNumber: `BAT-LAB-${hId.toUpperCase()}-${item.key.toUpperCase()}-2026`,
            expiryDate: '2028-12-31',
            unitCost: item.cost,
            status: 'IN_STOCK',
            lastRestocked: new Date().toISOString()
          });
        }
      });
    });
  }

  /**
   * Serialized persistence to prevent corruption & race conditions.
   * All writes are queued sequentially through a promise chain.
   * Uses temp-file write with rename/copyFile fallback for Windows compatibility.
   */
  async _persist() {
    // Queue writes sequentially
    this._writeQueue = this._writeQueue.then(async () => {
      let tempPath = null;
      try {
        if (!this.data || typeof this.data !== 'object' || Object.keys(this.data).length === 0) {
          console.warn('[JsonDriver] Refusing to persist invalid or empty object in _persist');
          return;
        }
        const jsonContent = JSON.stringify(this.data, null, 2);
        tempPath = `${this.filePath}.tmp.${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        await fs.promises.writeFile(tempPath, jsonContent, 'utf8');

        // Attempt rename first; if EPERM/EBUSY on Windows, fallback to copyFile + unlink
        try {
          await fs.promises.rename(tempPath, this.filePath);
        } catch (renameErr) {
          if (renameErr.code === 'EPERM' || renameErr.code === 'EBUSY') {
            await fs.promises.copyFile(tempPath, this.filePath);
            await fs.promises.unlink(tempPath).catch(() => {});
          } else {
            throw renameErr;
          }
        }
      } catch (err) {
        if (tempPath) await fs.promises.unlink(tempPath).catch(() => {});
        console.error('[JsonDriver] Persist error:', err.message);
        throw err;
      }
    });
    return this._writeQueue;
  }

  /**
   * Synchronous persist helper for legacy callers while transitioning
   */
  persistSync(newData) {
    try {
      if (newData !== undefined) {
        if (!newData || typeof newData !== 'object' || Array.isArray(newData) || Object.keys(newData).length === 0) {
          console.warn('[JsonDriver] Refusing to persist invalid or empty object');
          return;
        }
        this._ensureRequiredDefaults(newData);
        this.data = newData;
      }
      if (!this.data || typeof this.data !== 'object' || Object.keys(this.data).length === 0) {
        console.warn('[JsonDriver] No valid data in memory to persist.');
        return;
      }
      const jsonContent = JSON.stringify(this.data, null, 2);
      const tempPath = `${this.filePath}.tmp.sync_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      fs.writeFileSync(tempPath, jsonContent, 'utf8');
      try {
        fs.renameSync(tempPath, this.filePath);
      } catch (e) {
        fs.copyFileSync(tempPath, this.filePath);
        try { fs.unlinkSync(tempPath); } catch (_) {}
      }
    } catch (err) {
      console.error('[JsonDriver] Sync persist error:', err.message);
      throw err;
    }
  }

  _matchesQuery(item, query) {
    if (!query) return true;
    if (typeof query === 'function') {
      return query(item);
    }
    if (typeof query !== 'object') return false;
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === 'function') {
        if (!value(item[key], item)) return false;
      } else if (value instanceof RegExp) {
        if (!value.test(String(item[key] || ''))) return false;
      } else if (item[key] !== value) {
        return false;
      }
    }
    return true;
  }

  async getCollection(collectionName) {
    if (!this.data) await this.initialize();
    if (collectionName === 'labTests' && (!this.data.labTests || this.data.labTests.length === 0)) {
      return this.data.labTestCatalogue || [];
    }
    if (collectionName === 'labTestCatalogue' && (!this.data.labTestCatalogue || this.data.labTestCatalogue.length === 0)) {
      return this.data.labTests || [];
    }
    return this.data[collectionName] || [];
  }

  async find(collectionName, query = {}) {
    const col = await this.getCollection(collectionName);
    if (!Array.isArray(col)) {
      if (typeof col === 'object' && col !== null) {
        if (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') {
          const items = Object.entries(col).map(([key, val]) => ({
            id: key,
            ...(typeof val === 'object' && val !== null ? val : {})
          }));
          return items.filter(item => this._matchesQuery(item, query));
        }
        return this._matchesQuery(col, query) ? [col] : [];
      }
      return [];
    }
    return col.filter(item => this._matchesQuery(item, query));
  }

  async findOne(collectionName, query = {}) {
    const col = await this.getCollection(collectionName);
    if (!Array.isArray(col)) {
      if (typeof col === 'object' && col !== null) {
        if (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') {
          const items = Object.entries(col).map(([key, val]) => ({
            id: key,
            ...(typeof val === 'object' && val !== null ? val : {})
          }));
          return items.find(item => this._matchesQuery(item, query)) || null;
        }
        return this._matchesQuery(col, query) ? col : null;
      }
      return null;
    }
    return col.find(item => this._matchesQuery(item, query)) || null;
  }

  async findById(collectionName, id) {
    const col = await this.getCollection(collectionName);
    if (!Array.isArray(col)) {
      if (typeof col === 'object' && col !== null) {
        if (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') {
          if (col[id]) {
            return { id, ...(typeof col[id] === 'object' && col[id] !== null ? col[id] : {}) };
          }
          return null;
        }
        return (col.id === id || col.patientId === id) ? col : null;
      }
      return null;
    }
    return col.find(item => item && (item.id === id || item.patientId === id)) || null;
  }

  async insert(collectionName, doc) {
    if (!this.data) await this.initialize();
    if (!this.data[collectionName]) {
      this.data[collectionName] = (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') ? {} : [];
    }

    if (Array.isArray(this.data[collectionName])) {
      // Ensure id
      if (!doc.id && !doc.patientId) {
        doc.id = `doc_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      }
      if (collectionName === 'auditLogs' || collectionName === 'consentAudits') {
        this.data[collectionName].unshift(doc);
      } else if (collectionName === 'pharmacyOrders') {
        this.data[collectionName].unshift(doc);
        if (!Array.isArray(this.data.orders)) this.data.orders = [];
        if (!this.data.orders.some(o => o.id === doc.id)) this.data.orders.unshift(doc);
      } else if (collectionName === 'orders') {
        this.data[collectionName].unshift(doc);
        if (!Array.isArray(this.data.pharmacyOrders)) this.data.pharmacyOrders = [];
        if (!this.data.pharmacyOrders.some(o => o.id === doc.id)) this.data.pharmacyOrders.unshift(doc);
      } else if (collectionName === 'labTests') {
        this.data[collectionName].unshift(doc);
        if (!Array.isArray(this.data.labTestCatalogue)) this.data.labTestCatalogue = [];
        if (!this.data.labTestCatalogue.some(o => o.id === doc.id)) this.data.labTestCatalogue.unshift(doc);
      } else if (collectionName === 'labTestCatalogue') {
        this.data[collectionName].unshift(doc);
        if (!Array.isArray(this.data.labTests)) this.data.labTests = [];
        if (!this.data.labTests.some(o => o.id === doc.id)) this.data.labTests.unshift(doc);
      } else {
        this.data[collectionName].push(doc);
      }
    } else if (typeof this.data[collectionName] === 'object') {
      if (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') {
        const docId = doc.id || doc.doctorId || doc.hospitalId || `item_${Date.now()}`;
        this.data[collectionName][docId] = { id: docId, ...doc };
      } else {
        // Singleton object replace or extend (profile)
        this.data[collectionName] = { ...this.data[collectionName], ...doc };
      }
    }

    await this._persist();
    return doc;
  }

  async update(collectionName, id, updates) {
    if (!this.data) await this.initialize();
    const col = this.data[collectionName];
    if (Array.isArray(col)) {
      const idx = col.findIndex(item => item.id === id || item.patientId === id);
      if (idx === -1) return null;
      col[idx] = { ...col[idx], ...updates, updatedAt: new Date().toISOString() };
      if (collectionName === 'pharmacyOrders' && Array.isArray(this.data.orders)) {
        const oIdx = this.data.orders.findIndex(o => o.id === id);
        if (oIdx !== -1) this.data.orders[oIdx] = col[idx];
      } else if (collectionName === 'orders' && Array.isArray(this.data.pharmacyOrders)) {
        const pIdx = this.data.pharmacyOrders.findIndex(o => o.id === id);
        if (pIdx !== -1) this.data.pharmacyOrders[pIdx] = col[idx];
      } else if (collectionName === 'labTests' && Array.isArray(this.data.labTestCatalogue)) {
        const cIdx = this.data.labTestCatalogue.findIndex(o => o.id === id);
        if (cIdx !== -1) this.data.labTestCatalogue[cIdx] = col[idx];
      } else if (collectionName === 'labTestCatalogue' && Array.isArray(this.data.labTests)) {
        const tIdx = this.data.labTests.findIndex(o => o.id === id);
        if (tIdx !== -1) this.data.labTests[tIdx] = col[idx];
      }
      await this._persist();
      return col[idx];
    } else if (typeof col === 'object' && col !== null) {
      if (collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') {
        if (!col[id]) col[id] = { id };
        col[id] = { ...col[id], ...updates, updatedAt: new Date().toISOString() };
        await this._persist();
        return { id, ...col[id] };
      }
      this.data[collectionName] = { ...col, ...updates, updatedAt: new Date().toISOString() };
      await this._persist();
      return this.data[collectionName];
    }
    return null;
  }

  async delete(collectionName, id) {
    if (!this.data) await this.initialize();
    const col = this.data[collectionName];
    if (Array.isArray(col)) {
      const idx = col.findIndex(item => item.id === id || item.patientId === id);
      if (idx === -1) return false;
      col.splice(idx, 1);
      if (collectionName === 'pharmacyOrders' && Array.isArray(this.data.orders)) {
        const oIdx = this.data.orders.findIndex(o => o.id === id);
        if (oIdx !== -1) this.data.orders.splice(oIdx, 1);
      } else if (collectionName === 'orders' && Array.isArray(this.data.pharmacyOrders)) {
        const pIdx = this.data.pharmacyOrders.findIndex(o => o.id === id);
        if (pIdx !== -1) this.data.pharmacyOrders.splice(pIdx, 1);
      } else if (collectionName === 'labTests' && Array.isArray(this.data.labTestCatalogue)) {
        const cIdx = this.data.labTestCatalogue.findIndex(o => o.id === id);
        if (cIdx !== -1) this.data.labTestCatalogue.splice(cIdx, 1);
      } else if (collectionName === 'labTestCatalogue' && Array.isArray(this.data.labTests)) {
        const tIdx = this.data.labTests.findIndex(o => o.id === id);
        if (tIdx !== -1) this.data.labTests.splice(tIdx, 1);
      }
      await this._persist();
      return true;
    } else if (typeof col === 'object' && col !== null) {
      if ((collectionName === 'doctorQueues' || collectionName === 'hospitalConfigs') && col[id]) {
        delete col[id];
        await this._persist();
        return true;
      }
    }
    return false;
  }

  async count(collectionName, query = {}) {
    const list = await this.find(collectionName, query);
    return list.length;
  }

  async getProfile(userIdOrPatientId = null) {
    if (!this.data) await this.initialize();

    // 1. Specific user or patient requested
    if (userIdOrPatientId) {
      // Check patientProfiles collection first
      if (Array.isArray(this.data.patientProfiles)) {
        const found = this.data.patientProfiles.find(p =>
          p.ownerUid === userIdOrPatientId ||
          p.id === userIdOrPatientId ||
          p.patientId === userIdOrPatientId
        );
        if (found) {
          const dob = found.dob || found.dateOfBirth;
          if (dob && (found.age === undefined || found.age === null)) {
            found.age = calculateAgeFromDob(dob);
          }
          return found;
        }
      }

      // Check users collection
      if (Array.isArray(this.data.users)) {
        const u = this.data.users.find(user =>
          user.id === userIdOrPatientId ||
          user.firebaseUid === userIdOrPatientId ||
          user.patientId === userIdOrPatientId
        );
        if (u) {
          // If this is Aarav Sharma demo, return legacy profile
          if (u.patientId === 'MV-DEMO-001' || u.id === 'usr_demo_pat_1') {
            return this.data.profile || {};
          }
          const dob = u.dateOfBirth || null;
          return {
            id: u.id,
            ownerUid: u.id,
            patientId: u.patientId,
            name: u.name,
            email: u.email || '',
            phone: u.phone || '',
            dateOfBirth: dob,
            age: dob ? calculateAgeFromDob(dob) : (u.age || null),
            gender: u.gender || null,
            bloodGroup: u.bloodGroup || null,
            height: u.height || null,
            weight: u.weight || null,
            address: u.address || null,
            emergencyContact: u.emergencyContact || null,
            allergies: Array.isArray(u.allergies) ? u.allergies : (u.allergies ? [u.allergies] : []),
            chronicConditions: Array.isArray(u.chronicConditions) ? u.chronicConditions : (u.conditions ? [u.conditions] : []),
            medications: Array.isArray(u.medications) ? u.medications : [],
            medicalHistory: u.medicalHistory || null,
            insurance: u.insurance || null,
            organDonor: u.organDonor || null,
            avatar: u.avatar || null,
            createdAt: u.createdAt || new Date().toISOString()
          };
        }
      }
    }

    return this.data.profile || {};
  }

  async updateProfile(updates, userIdOrPatientId = null) {
    if (!this.data) await this.initialize();
    if (!Array.isArray(this.data.patientProfiles)) this.data.patientProfiles = [];

    const targetId = userIdOrPatientId || updates.ownerUid || updates.patientId || updates.id;
    if (targetId && targetId !== 'MV-DEMO-001' && targetId !== 'usr_demo_pat_1') {
      let idx = this.data.patientProfiles.findIndex(p =>
        p.ownerUid === targetId || p.id === targetId || p.patientId === targetId
      );
      const existing = idx >= 0 ? this.data.patientProfiles[idx] : {};
      const dobStr = updates.dob || updates.dateOfBirth || existing.dob || existing.dateOfBirth;
      const calculatedAge = dobStr ? calculateAgeFromDob(dobStr) : null;
      const updated = {
        ...existing,
        ...updates,
        dob: dobStr,
        dateOfBirth: dobStr,
        age: updates.age !== undefined ? updates.age : (calculatedAge !== null ? calculatedAge : existing.age),
        ownerUid: existing.ownerUid || targetId,
        id: existing.id || targetId,
        patientId: existing.patientId || updates.patientId || targetId,
        updatedAt: new Date().toISOString()
      };
      if (idx >= 0) {
        this.data.patientProfiles[idx] = updated;
      } else {
        this.data.patientProfiles.push(updated);
      }

      // Sync personal identity fields back to users collection if matching
      if (Array.isArray(this.data.users)) {
        const uIdx = this.data.users.findIndex(u => u.id === targetId || u.firebaseUid === targetId || u.patientId === targetId);
        if (uIdx >= 0) {
          this.data.users[uIdx] = {
            ...this.data.users[uIdx],
            name: updates.name || this.data.users[uIdx].name,
            phone: updates.phone || this.data.users[uIdx].phone,
            dateOfBirth: updates.dateOfBirth || this.data.users[uIdx].dateOfBirth,
            gender: updates.gender || this.data.users[uIdx].gender,
            bloodGroup: updates.bloodGroup || this.data.users[uIdx].bloodGroup,
            updatedAt: new Date().toISOString()
          };
        }
      }

      await this._persist();
      return updated;
    }

    this.data.profile = { ...(this.data.profile || {}), ...updates };
    await this._persist();
    return this.data.profile;
  }

  async getRawData() {
    if (!this.data) await this.initialize();
    return this.data;
  }

  async syncRawData(newData) {
    this.data = newData;
    await this._persist();
    return this.data;
  }

  async runTransaction(txFunction) {
    if (!this.data) await this.initialize();
    const data = this.data;
    const tx = {
      get: async (collectionName, id) => {
        const list = data[collectionName] || [];
        const found = list.find(item => item.id === String(id) || item.patientId === String(id));
        return found ? JSON.parse(JSON.stringify(found)) : null;
      },
      set: (collectionName, id, doc) => {
        if (!data[collectionName]) data[collectionName] = [];
        const idx = data[collectionName].findIndex(item => item.id === String(id) || item.patientId === String(id));
        const copy = JSON.parse(JSON.stringify(doc));
        copy.id = String(id);
        if (idx >= 0) {
          data[collectionName][idx] = { ...data[collectionName][idx], ...copy };
        } else {
          data[collectionName].push(copy);
        }
      },
      update: (collectionName, id, updates) => {
        if (!data[collectionName]) data[collectionName] = [];
        const idx = data[collectionName].findIndex(item => item.id === String(id) || item.patientId === String(id));
        if (idx >= 0) {
          data[collectionName][idx] = { ...data[collectionName][idx], ...updates, updatedAt: new Date().toISOString() };
        }
      },
      delete: (collectionName, id) => {
        if (data[collectionName]) {
          data[collectionName] = data[collectionName].filter(item => item.id !== String(id) && item.patientId !== String(id));
        }
      }
    };
    const result = await txFunction(tx);
    await this._persist();
    return result;
  }
}

/**
 * Cloud Firestore Driver (Active Implementation via Firebase Admin SDK)
 * Strictly uses Firebase Admin SDK on the backend.
 * Features:
 * - Deterministic document IDs and batch-safe writes.
 * - Flexible credential resolution: Service account JSON file, environment variables, or ADC.
 * - Robust query builder with in-memory predicate fallback for complex evaluations.
 * - Strict error handling: in production, fails fast with an explicit error rather than silently falling back to JSON.
 */
class FirestoreDriver extends BaseDriver {
  constructor() {
    super('firestore');
    this.admin = null;
    this.firestore = null;
    this._initialized = false;
  }

  _matchesQuery(item, query) {
    if (!query) return true;
    if (typeof query === 'function') {
      return query(item);
    }
    if (typeof query !== 'object') return false;
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === 'function') {
        if (!value(item[key], item)) return false;
      } else if (value instanceof RegExp) {
        if (!value.test(String(item[key] || ''))) return false;
      } else if (item[key] !== value) {
        return false;
      }
    }
    return true;
  }

  async initialize() {
    if (this._initialized && this.firestore) return this;

    const isProd = process.env.NODE_ENV === 'production';
    const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH;
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;

    let credential = null;
    let resolvedProjectId = projectId;

    // Strategy 1: Service Account JSON File Path
    const adminModule = require('firebase-admin');
    const certFn = (adminModule.credential && typeof adminModule.credential.cert === 'function')
      ? adminModule.credential.cert.bind(adminModule.credential)
      : (typeof adminModule.cert === 'function' ? adminModule.cert.bind(adminModule) : null);
    const adcFn = (adminModule.credential && typeof adminModule.credential.applicationDefault === 'function')
      ? adminModule.credential.applicationDefault.bind(adminModule.credential)
      : (typeof adminModule.applicationDefault === 'function' ? adminModule.applicationDefault.bind(adminModule) : null);

    if (keyPath) {
      const resolvedPath = path.isAbsolute(keyPath) ? keyPath : path.resolve(process.cwd(), keyPath);
      if (fs.existsSync(resolvedPath)) {
        try {
          const raw = fs.readFileSync(resolvedPath, 'utf8');
          const serviceAccount = JSON.parse(raw);
          if (!certFn) throw new Error('Firebase Admin cert function not found');
          credential = certFn(serviceAccount);
          resolvedProjectId = serviceAccount.project_id || projectId;
          console.log(`[FirestoreDriver] Loaded service account credentials from file: ${resolvedPath}`);
        } catch (fileErr) {
          throw new Error(`[FirestoreDriver] Failed to parse service account key file at ${resolvedPath}: ${fileErr.message}`);
        }
      } else {
        throw new Error(`[FirestoreDriver] FIREBASE_SERVICE_ACCOUNT_KEY_PATH specified but file not found at ${resolvedPath}`);
      }
    }
    // Strategy 2: Explicit Environment Variables
    else if (projectId && clientEmail && privateKey) {
      if (!certFn) throw new Error('Firebase Admin cert function not found');
      credential = certFn({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n')
      });
      console.log(`[FirestoreDriver] Loaded service account credentials from environment variables for project: ${projectId}`);
    }
    // Strategy 3: Google Application Default Credentials
    else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      if (!adcFn) throw new Error('Firebase Admin applicationDefault function not found');
      credential = adcFn();
      console.log(`[FirestoreDriver] Using Google Application Default Credentials`);
    } else {
      const err = new Error(
        '[FirestoreDriver] DB_DRIVER is set to "firestore", but FIREBASE_PROJECT_ID environment variable is missing. ' +
        'Set FIREBASE_SERVICE_ACCOUNT_KEY_PATH or (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY) in .env.'
      );
      if (isProd) {
        console.error('[CRITICAL SECURITY ERROR] In production, missing Firestore config will not silently fall back.');
      } else {
        console.warn('[FirestoreDriver] Dev notice: Firebase Admin SDK credentials not configured.');
      }
      throw err;
    }

    try {
      const adminModule = require('firebase-admin');
      const existingApps = adminModule.getApps ? adminModule.getApps() : (adminModule.apps || []);
      if (!existingApps.length) {
        this.admin = adminModule.initializeApp({
          credential,
          projectId: resolvedProjectId
        });
      } else {
        this.admin = adminModule.getApp ? adminModule.getApp() : adminModule.app();
      }

      try {
        const { getFirestore } = require('firebase-admin/firestore');
        this.firestore = getFirestore(this.admin);
      } catch (fsErr) {
        if (typeof this.admin.firestore === 'function') {
          this.firestore = this.admin.firestore();
        } else {
          throw fsErr;
        }
      }
      this.firestore.settings({ ignoreUndefinedProperties: true });
      this._initialized = true;
      console.log(`[FirestoreDriver] Successfully connected to Cloud Firestore project: ${resolvedProjectId || 'default'}`);
      return this;
    } catch (err) {
      console.error('[FirestoreDriver] Connection initialization failed:', err.message);
      throw err;
    }
  }

  async getCollection(collectionName) {
    if (!this._initialized) await this.initialize();
    const snapshot = await this.firestore.collection(collectionName).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  async find(collectionName, query = {}) {
    if (!this._initialized) await this.initialize();
    if (!query || Object.keys(query).length === 0) {
      return this.getCollection(collectionName);
    }

    // Predicate function or regex: fetch and filter in-memory
    if (typeof query === 'function' || Object.values(query).some(v => v instanceof RegExp || typeof v === 'function')) {
      const all = await this.getCollection(collectionName);
      return all.filter(item => this._matchesQuery(item, query));
    }

    // Build native Firestore query for simple equality conditions
    let q = this.firestore.collection(collectionName);
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined) {
        q = q.where(key, '==', val);
      }
    }

    const snapshot = await q.get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  async findOne(collectionName, query = {}) {
    if (!this._initialized) await this.initialize();
    if (typeof query === 'function' || Object.values(query).some(v => v instanceof RegExp || typeof v === 'function')) {
      const all = await this.getCollection(collectionName);
      return all.find(item => this._matchesQuery(item, query)) || null;
    }

    let q = this.firestore.collection(collectionName);
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined) {
        q = q.where(key, '==', val);
      }
    }

    const snapshot = await q.limit(1).get();
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  async findById(collectionName, id) {
    if (!this._initialized) await this.initialize();
    const strId = String(id);
    const docRef = this.firestore.collection(collectionName).doc(strId);
    const docSnap = await docRef.get();
    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    // Check by patientId property if not matched by doc id
    const querySnap = await this.firestore.collection(collectionName).where('patientId', '==', strId).limit(1).get();
    if (!querySnap.empty) {
      return { id: querySnap.docs[0].id, ...querySnap.docs[0].data() };
    }

    return null;
  }

  async insert(collectionName, doc) {
    if (!this._initialized) await this.initialize();
    const docId = String(doc.id || doc.patientId || this.firestore.collection(collectionName).doc().id);
    const docData = { ...doc };
    if (!docData.id) docData.id = docId;
    if (!docData.createdAt) docData.createdAt = new Date().toISOString();

    await this.firestore.collection(collectionName).doc(docId).set(docData, { merge: true });
    return docData;
  }

  async update(collectionName, id, updates) {
    if (!this._initialized) await this.initialize();
    const strId = String(id);
    let docRef = this.firestore.collection(collectionName).doc(strId);
    let snap = await docRef.get();

    if (!snap.exists) {
      const querySnap = await this.firestore.collection(collectionName).where('patientId', '==', strId).limit(1).get();
      if (querySnap.empty) return null;
      docRef = querySnap.docs[0].ref;
    }

    const updatePayload = { ...updates, updatedAt: new Date().toISOString() };
    await docRef.set(updatePayload, { merge: true });
    const updatedSnap = await docRef.get();
    return { id: updatedSnap.id, ...updatedSnap.data() };
  }

  async delete(collectionName, id) {
    if (!this._initialized) await this.initialize();
    const strId = String(id);
    let docRef = this.firestore.collection(collectionName).doc(strId);
    let snap = await docRef.get();

    if (snap.exists) {
      await docRef.delete();
      return true;
    }

    const querySnap = await this.firestore.collection(collectionName).where('patientId', '==', strId).limit(1).get();
    if (!querySnap.empty) {
      await querySnap.docs[0].ref.delete();
      return true;
    }

    return false;
  }

  async count(collectionName, query = {}) {
    if (!this._initialized) await this.initialize();
    if (!query || Object.keys(query).length === 0) {
      const snap = await this.firestore.collection(collectionName).count().get();
      return snap.data().count;
    }
    const results = await this.find(collectionName, query);
    return results.length;
  }

  async getProfile(userIdOrPatientId = null) {
    if (!this._initialized) await this.initialize();
    if (userIdOrPatientId && userIdOrPatientId !== 'MV-DEMO-001' && userIdOrPatientId !== 'usr_demo_pat_1') {
      const snap = await this.firestore.collection('patientProfiles').doc(userIdOrPatientId).get();
      if (snap.exists) return snap.data();
      const userSnap = await this.firestore.collection('users').doc(userIdOrPatientId).get();
      if (userSnap.exists) {
        const u = userSnap.data();
        const dob = u.dateOfBirth || null;
        return {
          id: u.id || userIdOrPatientId,
          ownerUid: u.id || userIdOrPatientId,
          patientId: u.patientId,
          name: u.name,
          email: u.email || '',
          phone: u.phone || '',
          dateOfBirth: dob,
          age: dob ? calculateAgeFromDob(dob) : (u.age || null),
          gender: u.gender || null,
          bloodGroup: u.bloodGroup || null,
          height: u.height || null,
          weight: u.weight || null,
          address: u.address || null,
          emergencyContact: u.emergencyContact || null,
          allergies: u.allergies || [],
          chronicConditions: u.chronicConditions || [],
          medications: u.medications || [],
          medicalHistory: u.medicalHistory || null,
          insurance: u.insurance || null,
          organDonor: u.organDonor || null,
          avatar: u.avatar || null,
          createdAt: u.createdAt || new Date().toISOString()
        };
      }
    }
    const docSnap = await this.firestore.collection('profile').doc('primary').get();
    if (docSnap.exists) {
      return docSnap.data();
    }
    const patSnap = await this.firestore.collection('patients').doc('MV-DEMO-001').get();
    if (patSnap.exists) {
      return patSnap.data();
    }
    return {};
  }

  async updateProfile(updates, userIdOrPatientId = null) {
    if (!this._initialized) await this.initialize();
    const updatePayload = { ...updates, updatedAt: new Date().toISOString() };
    const targetId = userIdOrPatientId || updates.ownerUid || updates.patientId || updates.id;
    if (targetId && targetId !== 'MV-DEMO-001' && targetId !== 'usr_demo_pat_1') {
      await this.firestore.collection('patientProfiles').doc(targetId).set(updatePayload, { merge: true });
      return this.getProfile(targetId);
    }
    await this.firestore.collection('profile').doc('primary').set(updatePayload, { merge: true });
    await this.firestore.collection('patients').doc('MV-DEMO-001').set(updatePayload, { merge: true });
    return this.getProfile();
  }

  async getRawData() {
    throw new Error('getRawData() is not supported on FirestoreDriver. Use specific collection queries.');
  }

  async syncRawData() {
    throw new Error('syncRawData() is not supported on FirestoreDriver. Use migration scripts.');
  }

  async runTransaction(txFunction) {
    if (!this._initialized) await this.initialize();
    return this.firestore.runTransaction(async (transaction) => {
      const tx = {
        get: async (collectionName, id) => {
          const docRef = this.firestore.collection(collectionName).doc(String(id));
          const snap = await transaction.get(docRef);
          return snap.exists ? { id: snap.id, ...snap.data() } : null;
        },
        set: (collectionName, id, doc) => {
          const docRef = this.firestore.collection(collectionName).doc(String(id));
          transaction.set(docRef, { ...doc, id: String(id) }, { merge: true });
        },
        update: (collectionName, id, updates) => {
          const docRef = this.firestore.collection(collectionName).doc(String(id));
          transaction.update(docRef, { ...updates, updatedAt: new Date().toISOString() });
        },
        delete: (collectionName, id) => {
          const docRef = this.firestore.collection(collectionName).doc(String(id));
          transaction.delete(docRef);
        }
      };
      return txFunction(tx);
    });
  }
}

/**
 * Database Adapter Manager
 * Central entry point for all database access in MediVerse AI.
 */
class DatabaseAdapter {
  constructor() {
    this.driverName = (process.env.DB_DRIVER || DEFAULT_DRIVER).toLowerCase();
    this.driver = null;
    this._initPromise = null;
  }

  getDriver() {
    const currentConfig = (process.env.DB_DRIVER || DEFAULT_DRIVER).toLowerCase();
    if (!this.driver || this.driverName !== currentConfig) {
      this.driverName = currentConfig;
      if (this.driverName === 'firestore') {
        this.driver = new FirestoreDriver();
      } else {
        this.driver = new JsonDriver();
      }
    }
    return this.driver;
  }

  async initialize() {
    if (!this._initPromise) {
      this._initPromise = this.getDriver().initialize();
    }
    return this._initPromise;
  }

  // Repository-style collection accessor
  collection(name) {
    const driver = this.getDriver();
    return {
      find: (query) => driver.find(name, query),
      findOne: (query) => driver.findOne(name, query),
      findById: (id) => driver.findById(name, id),
      insert: (doc) => driver.insert(name, doc),
      update: (id, updates) => driver.update(name, id, updates),
      delete: (id) => driver.delete(name, id),
      count: (query) => driver.count(name, query),
      getAll: () => driver.getCollection(name)
    };
  }

  // Direct collection convenience helpers
  get users() { return this.collection('users'); }
  get patients() { return this.collection('patients'); }
  get familyMembers() { return this.collection('familyMembers'); }
  get medicalRecords() { return this.collection('medicalRecords'); }
  get appointments() { return this.collection('appointments'); }
  get hospitals() { return this.collection('hospitals'); }
  get doctors() { return this.collection('doctors'); }
  get auditLogs() { return this.collection('auditLogs'); }
  get consentAudits() { return this.collection('consentAudits'); }
  get consentRequests() { return this.collection('consentRequests'); }
  get labOrders() { return this.collection('labOrders'); }
  get labTests() { return this.collection('labTests'); }
  get labTestCatalogue() { return this.collection('labTestCatalogue'); }
  get labUploads() { return this.collection('labUploads'); }
  get labPatientBookings() { return this.collection('labPatientBookings'); }
  get labInventory() { return this.collection('labInventory'); }
  get queueTokens() { return this.collection('queueTokens'); }
  get hospitalPatientMappings() { return this.collection('hospitalPatientMappings'); }
  get doctorSchedules() { return this.collection('doctorSchedules'); }
  get scheduleChangeRequests() { return this.collection('scheduleChangeRequests'); }
  get walkInTokens() { return this.collection('walkInTokens'); }
  get doctorQueues() { return this.collection('doctorQueues'); }
  get hospitalConfigs() { return this.collection('hospitalConfigs'); }
  get medicines() { return this.collection('medicines'); }
  get pharmacyOrders() { return this.collection('pharmacyOrders'); }
  get orders() { return this.collection('orders'); }
  get pharmacyInventory() { return this.collection('pharmacyInventory'); }
  get verifiedPharmacies() { return this.collection('verifiedPharmacies'); }
  get hospitalAccounts() { return this.collection('hospitalAccounts'); }
  get centralIntegrations() { return this.collection('centralIntegrations'); }
  get bills() { return this.collection('bills'); }
  get sosAlerts() { return this.collection('sosAlerts'); }
  get sosRequests() { return this.collection('sosAlerts'); }
  get ambulances() { return this.collection('hospitalAmbulances'); }
  get hospitalAmbulances() { return this.collection('hospitalAmbulances'); }
  get departments() { return this.collection('departments'); }
  get staffMembers() { return this.collection('staffMembers'); }
  get hospitalStaff() { return this.collection('staffMembers'); }
  get hospitalVerifications() { return this.collection('hospitalVerifications'); }
  get doctorVerifications() { return this.collection('doctorVerifications'); }
  get notifications() { return this.collection('notifications'); }
  get discoveries() { return this.collection('discoveries'); }
  get diseases() { return this.collection('diseases'); }

  async runTransaction(txFunction) {
    return this.getDriver().runTransaction(txFunction);
  }

  get patientProfiles() { return this.collection('patientProfiles'); }
  get familyRelationships() { return this.collection('familyRelationships'); }
  get familyHealthHistory() { return this.collection('familyHealthHistory'); }

  // Profile singleton helper
  get profile() {
    const driver = this.getDriver();
    return {
      get: (id) => driver.getProfile(id),
      update: (updates, id) => driver.updateProfile(updates, id)
    };
  }

  async getProfile(userIdOrPatientId = null) {
    return this.getDriver().getProfile(userIdOrPatientId);
  }

  async updateProfile(updates, userIdOrPatientId = null) {
    return this.getDriver().updateProfile(updates, userIdOrPatientId);
  }

  // Backward compatibility bridges for server.js transition
  async getRawDb() {
    const driver = this.getDriver();
    return driver.getRawData();
  }

  async writeRawDb(data) {
    const driver = this.getDriver();
    return driver.syncRawData(data);
  }

  writeRawDbSync(data) {
    const driver = this.getDriver();
    if (typeof driver.persistSync === 'function') {
      return driver.persistSync(data);
    }
    throw new Error(`Synchronous persistence not supported by driver ${this.driverName}`);
  }
}

// Export singleton instance and classes
const dbAdapter = new DatabaseAdapter();

module.exports = {
  dbAdapter,
  DatabaseAdapter,
  JsonDriver,
  FirestoreDriver,
  BaseDriver
};
