import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

describe('MediVerse AI Modular REST API Test Suite', () => {
  it('GET /api/v1/health returns HTTP 200 with service version', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toContain('MediVerse AI');
  });

  it('GET /api/v1/hospitals returns list of verified hospital facilities', async () => {
    const res = await request(app).get('/api/v1/hospitals');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.hospitals)).toBe(true);
    expect(res.body.hospitals.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/doctors returns verified medical practitioners', async () => {
    const res = await request(app).get('/api/v1/doctors');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.doctors)).toBe(true);
    expect(res.body.doctors[0]).toHaveProperty('specialty');
  });

  it('GET /api/v1/pharmacy/medicines supports name and category filtering without medicine reminders', async () => {
    const res = await request(app).get('/api/v1/pharmacy/medicines?query=Telma');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.medicines)).toBe(true);
    expect(res.body.medicines[0].genericName).toBe('Telmisartan');
  });

  it('GET /api/v1/laboratory/orders returns diagnostic order queue', async () => {
    const res = await request(app).get('/api/v1/laboratory/orders');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.orders)).toBe(true);
    expect(res.body.orders[0]).toHaveProperty('orderNumber');
  });

  it('POST /api/v1/laboratory/orders creates new test requisition', async () => {
    const res = await request(app)
      .post('/api/v1/laboratory/orders')
      .send({
        patientName: 'Test Patient',
        testName: 'Lipid Profile',
        category: 'Biochemistry',
        priority: 'ROUTINE',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.order.status).toBe('ORDERED');
  });

  it('GET /api/v1/integrations/status returns all external services readiness matrix', async () => {
    const res = await request(app).get('/api/v1/integrations/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.services)).toBe(true);
    expect(res.body.services.length).toBeGreaterThanOrEqual(8);
    expect(res.body.globalStrategy).toBe('UI-FIRST_INTEGRATIONS-LATER');
  });

  it('POST /api/v1/integrations/:id/probe executes adapter simulation probe', async () => {
    const res = await request(app).post('/api/v1/integrations/int-sms/probe');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.serviceId).toBe('int-sms');
    expect(res.body).toHaveProperty('latencyMs');
  });
});
