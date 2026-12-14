const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_civicfix_integration_suite_2026';

const app = require('../app');
const { seedDatabase } = require('../utils/seed');

let mongoServer;
let adminToken;
let official1Token;
let official2Token;
let citizen1Token;
let citizen2Token;
let official2Id;
let createdComplaintMongoId;
let createdComplaintCode;
let assignedComplaintId;

describe('CivicFix Backend API & MongoDB Integration Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    const seeded = await seedDatabase();
    official2Id = seeded.users.official2._id.toString();

    // Pre-login seeded users for downstream role tests
    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@civicfix.in',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@CivicFix2026',
    });
    adminToken = adminRes.body.token;

    const off1Res = await request(app).post('/api/auth/login').send({
      email: 'rajesh.official@civicfix.in',
      password: process.env.SEED_OFFICIAL_PASSWORD || 'Official@CivicFix2026',
    });
    official1Token = off1Res.body.token;

    const off2Res = await request(app).post('/api/auth/login').send({
      email: 'meera.official@civicfix.in',
      password: process.env.SEED_OFFICIAL_PASSWORD || 'Official@CivicFix2026',
    });
    official2Token = off2Res.body.token;

    const cit1Res = await request(app).post('/api/auth/login').send({
      email: 'karthik.citizen@civicfix.in',
      password: process.env.SEED_CITIZEN_PASSWORD || 'Citizen@CivicFix2026',
    });
    citizen1Token = cit1Res.body.token;

    const cit2Res = await request(app).post('/api/auth/login').send({
      email: 'priya.citizen@civicfix.in',
      password: process.env.SEED_CITIZEN_PASSWORD || 'Citizen@CivicFix2026',
    });
    citizen2Token = cit2Res.body.token;
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('TC-01: Health check endpoint returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('TC-02: Citizen registration creates hashed user with citizen role (ignores injected role)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Menon',
      email: 'aarav.test@civicfix.in',
      password: 'Password123!',
      phone: '9876543210',
      address: 'BTM Layout 2nd Stage, Bengaluru',
      role: 'admin', // attempted privilege escalation must be ignored
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'citizen');
    assert.equal(res.body.user.password, undefined);
  });

  it('TC-03: Duplicate registration email is rejected with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: 'aarav.test@civicfix.in',
      password: 'Password123!',
      phone: '9876543210',
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('TC-04: Invalid password login fails with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@civicfix.in',
      password: 'WrongPassword999',
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('TC-05: Protected route /api/auth/me rejects unauthenticated request with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  it('TC-06: Authenticated /api/auth/me returns user profile for Citizen, Official, and Admin', async () => {
    const [cRes, oRes, aRes] = await Promise.all([
      request(app).get('/api/auth/me').set('Authorization', `Bearer ${citizen1Token}`),
      request(app).get('/api/auth/me').set('Authorization', `Bearer ${official1Token}`),
      request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`),
    ]);

    assert.equal(cRes.status, 200);
    assert.equal(cRes.body.user.role, 'citizen');
    assert.equal(oRes.status, 200);
    assert.equal(oRes.body.user.role, 'official');
    assert.equal(aRes.status, 200);
    assert.equal(aRes.body.user.role, 'admin');
  });

  it('TC-07: Role-based authorization blocks Citizen and Official from Admin endpoints (403)', async () => {
    const [citAdmin, offAdmin] = await Promise.all([
      request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${citizen1Token}`),
      request(app).get('/api/admin/users').set('Authorization', `Bearer ${official1Token}`),
    ]);

    assert.equal(citAdmin.status, 403);
    assert.equal(offAdmin.status, 403);
  });

  it('TC-08: Citizen can submit a new complaint with auto-generated complaintId and Pending history', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({
        title: 'Broken streetlight pole near Koramangala BDA Complex',
        category: 'Streetlight Problems',
        description:
          'Streetlight pole #42 has been flickering and completely went dark yesterday evening.',
        location: 'Koramangala 3rd Block, BDA Complex Road',
        pincode: '560034',
        priority: 'High',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.complaint.complaintId, /^CFX-\d{4}-\d{4}$/);
    assert.equal(res.body.complaint.status, 'Pending');
    assert.equal(res.body.complaint.statusHistory.length, 1);

    createdComplaintMongoId = res.body.complaint._id;
    createdComplaintCode = res.body.complaint.complaintId;
  });

  it('TC-09: Invalid PIN code in complaint submission is rejected with 400', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({
        title: 'Invalid pincode test complaint',
        category: 'Garbage Collection',
        description: 'Testing validation rules for Bengaluru PIN codes.',
        location: 'Koramangala',
        pincode: '5600',
      });
    assert.equal(res.status, 400);
  });

  it('TC-10: Citizen can edit own Pending complaint, while another Citizen gets 403', async () => {
    const otherRes = await request(app)
      .put(`/api/complaints/${createdComplaintMongoId}`)
      .set('Authorization', `Bearer ${citizen2Token}`)
      .send({ title: 'Unauthorized edit attempt' });
    assert.equal(otherRes.status, 403);

    const ownRes = await request(app)
      .put(`/api/complaints/${createdComplaintMongoId}`)
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({
        title: 'Broken LED streetlight pole near Koramangala BDA Complex',
        pincode: '560034',
      });
    assert.equal(ownRes.status, 200);
    assert.equal(
      ownRes.body.complaint.title,
      'Broken LED streetlight pole near Koramangala BDA Complex'
    );
  });

  it('TC-11: Admin can assign complaint to Official and change priority, generating notifications', async () => {
    const assignRes = await request(app)
      .patch(`/api/admin/complaints/${createdComplaintMongoId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        officialId: official2Id,
        note: 'Assigned to East/Streetlight specialist.',
      });

    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.body.complaint.status, 'Assigned');
    assert.equal(assignRes.body.complaint.assignedTo._id, official2Id);
    assignedComplaintId = createdComplaintMongoId;

    const prioRes = await request(app)
      .patch(`/api/admin/complaints/${createdComplaintMongoId}/priority`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ priority: 'Critical' });

    assert.equal(prioRes.status, 200);
    assert.equal(prioRes.body.complaint.priority, 'Critical');

    // Verify notification delivered to citizen1
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.unreadCount >= 1);
    assert.ok(
      notifRes.body.notifications.some((n) => n.complaintId === createdComplaintCode)
    );
  });

  it('TC-12: Citizen cannot edit or delete complaint once Assigned', async () => {
    const [editRes, delRes] = await Promise.all([
      request(app)
        .put(`/api/complaints/${assignedComplaintId}`)
        .set('Authorization', `Bearer ${citizen1Token}`)
        .send({ title: 'Should fail after assignment' }),
      request(app)
        .delete(`/api/complaints/${assignedComplaintId}`)
        .set('Authorization', `Bearer ${citizen1Token}`),
    ]);

    assert.equal(editRes.status, 400);
    assert.equal(delRes.status, 400);
  });

  it('TC-13: Unassigned Official gets 403; Assigned Official can update status to Resolved', async () => {
    const unauthOfficial = await request(app)
      .patch(`/api/official/complaints/${assignedComplaintId}/status`)
      .set('Authorization', `Bearer ${official1Token}`)
      .send({ status: 'In Progress' });
    assert.equal(unauthOfficial.status, 403);

    const authOfficial = await request(app)
      .patch(`/api/official/complaints/${assignedComplaintId}/status`)
      .set('Authorization', `Bearer ${official2Token}`)
      .send({
        status: 'Resolved',
        resolutionNotes: 'Replaced faulty LED driver and restored illumination.',
      });

    assert.equal(authOfficial.status, 200);
    assert.equal(authOfficial.body.complaint.status, 'Resolved');
    assert.ok(authOfficial.body.complaint.statusHistory.length >= 4);
  });

  it('TC-14: Search, filtering, and public tracking return expected records without PII', async () => {
    const searchRes = await request(app)
      .get(`/api/complaints?search=${createdComplaintCode}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.complaints.length, 1);
    assert.equal(searchRes.body.complaints[0].complaintId, createdComplaintCode);

    const filterRes = await request(app)
      .get('/api/complaints?category=Drainage%20and%20Sewage&status=Resolved')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(filterRes.status, 200);
    assert.ok(
      filterRes.body.complaints.every(
        (c) => c.category === 'Drainage and Sewage' && c.status === 'Resolved'
      )
    );

    const trackRes = await request(app).get(`/api/complaints/track/${createdComplaintCode}`);
    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.body.complaint.complaintId, createdComplaintCode);
    assert.equal(trackRes.body.complaint.citizen, undefined); // No citizen PII exposed publicly
  });

  it('TC-15: Citizen can delete own Pending complaint; Admin can add and remove Official', async () => {
    const tempComplaint = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen2Token}`)
      .send({
        title: 'Temporary pending complaint for withdrawal test',
        category: 'Garbage Collection',
        description: 'This pending complaint will be withdrawn by the citizen.',
        location: 'Indiranagar 80 Feet Road',
        pincode: '560038',
      });
    assert.equal(tempComplaint.status, 201);

    const delOwn = await request(app)
      .delete(`/api/complaints/${tempComplaint.body.complaint._id}`)
      .set('Authorization', `Bearer ${citizen2Token}`);
    assert.equal(delOwn.status, 200);

    const addOff = await request(app)
      .post('/api/admin/officials')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Suresh Babu',
        email: 'suresh.official@civicfix.in',
        password: 'OfficialPass123!',
        phone: '9845099887',
        department: 'Traffic Engineering',
        ward: 'Whitefield',
      });
    assert.equal(addOff.status, 201);
    assert.equal(addOff.body.user.role, 'official');

    const delOff = await request(app)
      .delete(`/api/admin/users/${addOff.body.user._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delOff.status, 200);
  });

  it('TC-16: Admin dashboard analytics and Official dashboard return accurate counts', async () => {
    const [adminDash, offDash, pubStats] = await Promise.all([
      request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${adminToken}`),
      request(app)
        .get('/api/official/dashboard')
        .set('Authorization', `Bearer ${official2Token}`),
      request(app).get('/api/complaints/public-stats'),
    ]);

    assert.equal(adminDash.status, 200);
    assert.ok(adminDash.body.stats.totalComplaints >= 12);
    assert.equal(adminDash.body.categoryStats.length, 9);
    assert.ok(Array.isArray(adminDash.body.monthlyStats));

    assert.equal(offDash.status, 200);
    assert.ok(offDash.body.stats.totalAssigned >= 1);

    assert.equal(pubStats.status, 200);
    assert.ok(pubStats.body.stats.total >= 12);
  });

  it('TC-17: Citizen can upload image evidence and update personal profile', async () => {
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const uploadRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .field('title', 'Pothole with photo evidence near Koramangala')
      .field('category', 'Road Damage / Potholes')
      .field('description', 'Uploading photo evidence to verify multer local fallback storage.')
      .field('location', 'Koramangala 6th Block')
      .field('pincode', '560095')
      .attach('image', tinyPng, { filename: 'evidence.png', contentType: 'image/png' });

    assert.equal(uploadRes.status, 201);
    assert.match(uploadRes.body.complaint.image, /^\/uploads\/.+\.png$/);

    const fileRes = await request(app).get(uploadRes.body.complaint.image);
    assert.equal(fileRes.status, 200);

    // Clean up uploaded test file & temporary complaint
    const fs = require('node:fs');
    const path = require('node:path');
    const uploadedFile = path.join(__dirname, '..', uploadRes.body.complaint.image);
    if (fs.existsSync(uploadedFile)) fs.unlinkSync(uploadedFile);
    await request(app)
      .delete(`/api/complaints/${uploadRes.body.complaint._id}`)
      .set('Authorization', `Bearer ${citizen1Token}`);

    const profileRes = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({ address: '4th Block, Koramangala, Bengaluru 560034' });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.user.address, '4th Block, Koramangala, Bengaluru 560034');
  });

  it('TC-18: User can mark notifications as read individually and in bulk', async () => {
    const listRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.notifications.length > 0);

    const firstId = listRes.body.notifications[0]._id;
    const singleRead = await request(app)
      .patch(`/api/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(singleRead.status, 200);
    assert.equal(singleRead.body.notification.isRead, true);

    const allRead = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(allRead.status, 200);

    const afterRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(afterRes.body.unreadCount, 0);
  });
});
