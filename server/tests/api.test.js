const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Complaint = require('../models/Complaint');
const CaseResponse = require('../models/CaseResponse');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const Appointment = require('../models/Appointment');

let clientToken = '';
let lawyerToken = '';
let adminToken = '';
let testClientId = '';
let testLawyerId = '';
let testLawyerProfileId = '';
let testComplaintId = '';
let testSlotId = '';

beforeAll(async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lawyer_client_db';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }

  // Login Admin
  const adminRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@lawyerclient.local', password: 'Admin@123456' });
  adminToken = adminRes.body.token;

  // Login Client
  const clientRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'sunita.client@gmail.com', password: 'Client@123456' });
  clientToken = clientRes.body.token;
  testClientId = clientRes.body.user.id;

  // Login Approved Lawyer
  const lawyerRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'vikram.lawyer@jurislink.legal', password: 'Lawyer@123456' });
  lawyerToken = lawyerRes.body.token;
  testLawyerId = lawyerRes.body.user.id;
  testLawyerProfileId = lawyerRes.body.lawyerProfile._id;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('1. Authentication & Role-Based Access Control', () => {
  it('should reject unauthenticated access to protected client routes', async () => {
    const res = await request(app).get('/api/complaints/my');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should prevent clients from accessing lawyer incoming complaints', async () => {
    const res = await request(app)
      .get('/api/lawyer/complaints')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('should prevent non-admins from accessing admin dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('should allow admin to access dashboard metrics', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.stats).toBeDefined();
  });
});

describe('2. Lawyer Registration & Pending Verification Workflow', () => {
  let pendingLawyerToken = '';
  let pendingProfileId = '';

  it('should register a new lawyer with pending verification status', async () => {
    const uniqueEmail = `testlawyer_${Date.now()}@testbar.com`;
    const uniqueBar = `BAR/TEST/${Date.now().toString().slice(-5)}`;

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Adv. Test Candidate',
        email: uniqueEmail,
        phone: '+91 99999 11111',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'lawyer',
        barRegistrationNumber: uniqueBar,
        qualifications: 'B.A. LL.B',
        specialization: 'Civil Disputes',
        yearsOfExperience: 5,
        city: 'Mumbai',
        state: 'Maharashtra',
        consultationFee: 1200,
        bio: 'Civil disputes practitioner.',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.lawyerProfile.verificationStatus).toBe('pending');
    pendingLawyerToken = res.body.token;
    pendingProfileId = res.body.lawyerProfile._id;
  });

  it('should prevent pending lawyer from responding to client complaints', async () => {
    // Attempting to access incoming complaints or respond should be rejected
    const res = await request(app)
      .get('/api/lawyer/complaints')
      .set('Authorization', `Bearer ${pendingLawyerToken}`);
    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain('pending verification');
  });

  it('should allow admin to approve lawyer verification', async () => {
    const res = await request(app)
      .patch(`/api/admin/lawyers/${pendingProfileId}/verification`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.lawyer.verificationStatus).toBe('approved');
  });
});

describe('3. Complaint Lifecycle & Lawyer Responses', () => {
  it('should allow client to submit a new complaint with generated referenceId', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${clientToken}`)
      .field('title', 'Automated Test Property Boundary Encroachment')
      .field('legalCategory', 'Property Disputes')
      .field('description', 'Detailed factual report for unit testing of complaint workflow.')
      .field('city', 'New Delhi')
      .field('state', 'Delhi')
      .field('urgency', 'high')
      .field('consentGiven', 'true');

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.complaint.referenceId).toMatch(/^CMP-/);
    testComplaintId = res.body.complaint._id;
  });

  it('should allow verified lawyer to accept the complaint', async () => {
    const res = await request(app)
      .post(`/api/complaints/${testComplaintId}/responses`)
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({
        status: 'accepted',
        note: 'I am available to assist with this property injunction matter.',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.caseResponse.status).toBe('accepted');
  });

  it('should PREVENT duplicate response from the same lawyer to the same complaint', async () => {
    const res = await request(app)
      .post(`/api/complaints/${testComplaintId}/responses`)
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({
        status: 'accepted',
        note: 'Attempting duplicate acceptance.',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain('Duplicate responses are not permitted');
  });
});

describe('4. AI Lawyer Comparison & Grounded Selection', () => {
  it('should compare accepted lawyers using database-grounded records', async () => {
    const res = await request(app)
      .post('/api/ai/compare-lawyers')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ complaintId: testComplaintId });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.shortlist).toBeDefined();
    expect(res.body.shortlist.length).toBeGreaterThanOrEqual(1);
    expect(res.body.shortlist[0].specialization).toBe('Property Disputes');
  });

  it('should allow client to select the accepted lawyer', async () => {
    const res = await request(app)
      .post(`/api/complaints/${testComplaintId}/select-lawyer`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ lawyerId: testLawyerProfileId });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.complaint.selectedLawyer.toString()).toBe(testLawyerProfileId.toString());
  });
});

describe('5. Appointment Booking & Double-Booking Prevention', () => {
  beforeAll(async () => {
    // Create an unbooked slot for the test lawyer
    const slot = await AvailabilitySlot.create({
      lawyer: testLawyerProfileId,
      date: '2026-12-01',
      startTime: '11:00',
      endTime: '12:00',
      isBooked: false,
    });
    testSlotId = slot._id.toString();
  });

  it('should atomically book an available slot', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        complaintId: testComplaintId,
        lawyerId: testLawyerProfileId,
        slotId: testSlotId,
        meetingType: 'video',
        notes: 'Initial strategy meeting.',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.appointment.referenceId).toMatch(/^APT-/);
  });

  it('should REJECT concurrent/subsequent booking attempts for the already booked slot', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        complaintId: testComplaintId,
        lawyerId: testLawyerProfileId,
        slotId: testSlotId,
        meetingType: 'video',
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toContain('no longer available');
  });
});
