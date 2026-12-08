const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Award = require('../src/models/Award');
const Nomination = require('../src/models/Nomination');
const Counter = require('../src/models/Counter');

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/ocai_awards_test';

let customerToken;
let secondCustomerToken;
let adminToken;
let activeYouthAward;
let activeAdultAward;
let inactiveAward;
let createdNominationId;
let customerId;

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_ocai_2026';
  process.env.NODE_ENV = 'test';

  await mongoose.connect(TEST_DB_URI);
  await Promise.all([
    User.deleteMany({}),
    Award.deleteMany({}),
    Nomination.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  // Create admin directly in DB
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'AdminPassword123!',
    role: 'admin',
  });

  // Seed awards for testing
  activeYouthAward = await Award.create({
    title: 'Youth Innovation Test Award',
    description: 'For young innovators aged 8 to 17.',
    category: 'Youth Innovation',
    minimumAge: 8,
    maximumAge: 17,
    eligibilityCriteria: 'Ages 8-17 with a project.',
    isActive: true,
  });

  activeAdultAward = await Award.create({
    title: 'Tech Leader Test Award',
    description: 'For tech leaders aged 18 to 40.',
    category: 'Technology',
    minimumAge: 18,
    maximumAge: 40,
    eligibilityCriteria: 'Ages 18-40 in tech.',
    isActive: true,
  });

  inactiveAward = await Award.create({
    title: 'Inactive Archive Award',
    description: 'Closed award.',
    category: 'Leadership',
    minimumAge: 18,
    maximumAge: 80,
    eligibilityCriteria: 'Closed.',
    isActive: false,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('OCAI Awards API - Authentication & Authorization', () => {
  test('1. Should register a new customer and force customer role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      role: 'admin', // Attempt privilege escalation
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.password).toBeUndefined();

    customerToken = res.body.data.token;
    customerId = res.body.data.user._id;
  });

  test('2. Should prevent duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Duplicate',
      email: 'ALICE@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('3. Should login registered customer', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test('4. Should reject invalid login credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword!',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('5. Should authenticate JWT on /api/auth/me and reject missing token', async () => {
    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.statusCode).toBe(401);

    const validRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(validRes.statusCode).toBe(200);
    expect(validRes.body.data.user.email).toBe('alice@example.com');
  });

  test('6. Should prevent customer from accessing admin endpoints', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('7. Should login admin successfully', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'AdminPassword123!',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
    adminToken = res.body.data.token;
  });
});

describe('OCAI Awards API - Awards & Nominations Business Rules', () => {
  test('8. Should list awards and support search and category filtering', async () => {
    const res = await request(app).get('/api/awards?search=Youth&category=Youth Innovation');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.awards.length).toBe(1);
    expect(res.body.data.awards[0].title).toBe('Youth Innovation Test Award');
  });

  test('9. Should reject nomination for inactive award (Rule 8)', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Alice Customer',
        nomineeEmail: 'alice@example.com',
        nomineeMobile: '9876543210',
        awardId: inactiveAward._id,
        age: 25,
        biography: 'Experienced leader with over ten years of community service.',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/inactive/i);
  });

  test('10. Should reject nomination outside award age eligibility (Rule 7)', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Alice Customer',
        nomineeEmail: 'alice@example.com',
        nomineeMobile: '9876543210',
        awardId: activeAdultAward._id,
        age: 15,
        biography: 'Young tech enthusiast building web applications.',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/eligibility/i);
  });

  test('11. Should require guardian info for nominee aged 8 to 17 (Rule 3)', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Someone Else',
        nomineeName: 'Leo Youth',
        nomineeEmail: 'leo@example.com',
        nomineeMobile: '9876543211',
        awardId: activeYouthAward._id,
        age: 14,
        biography: 'Built a solar-powered water purifier for local schools.',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/guardian/i);
  });

  test('12. Should submit valid youth nomination with guardian info and generate unique ID (Rule 4)', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Someone Else',
        nomineeName: 'Leo Youth',
        nomineeEmail: 'leo@example.com',
        nomineeMobile: '9876543211',
        awardId: activeYouthAward._id,
        age: 14,
        socialMediaUrl: 'https://linkedin.com/in/leoyouth',
        biography: 'Built a solar-powered water purifier for local schools and won science fairs.',
        guardianName: 'Martha Youth',
        guardianContact: '+1-555-0199',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.nomination.nominationId).toMatch(/^OCAI-\d{4}-\d{6}$/);
    expect(res.body.data.nomination.status).toBe('Pending');
    createdNominationId = res.body.data.nomination._id;
  });

  test('13. Should prevent duplicate nomination for same nominee and award (Rule 2)', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Someone Else',
        nomineeName: 'Leo Youth',
        nomineeEmail: 'leo@example.com',
        nomineeMobile: '9876543211',
        awardId: activeYouthAward._id,
        age: 14,
        biography: 'Duplicate attempt for the same youth nominee.',
        guardianName: 'Martha Youth',
        guardianContact: '+1-555-0199',
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toMatch(/duplicate/i);
  });

  test('14. Should allow second valid nomination and enforce max 2 nominations limit (Rule 1)', async () => {
    const secondRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Alice Customer',
        nomineeEmail: 'alice@example.com',
        nomineeMobile: '9876543210',
        awardId: activeAdultAward._id,
        age: 26,
        biography: 'Full-stack engineer mentoring underrepresented developers globally.',
      });

    expect(secondRes.statusCode).toBe(201);

    // Third attempt must be rejected
    const thirdRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Someone Else',
        nomineeName: 'Bob Third',
        nomineeEmail: 'bob@example.com',
        nomineeMobile: '9876543222',
        awardId: activeAdultAward._id,
        age: 29,
        biography: 'Third nomination attempt that should exceed the limit of two.',
      });

    expect(thirdRes.statusCode).toBe(400);
    expect(thirdRes.body.message).toMatch(/maximum limit of 2/i);
  });

  test('15. Should return only current user nominations on /api/nominations/me', async () => {
    // Register second user
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Second User',
      email: 'second@example.com',
      password: 'Password123!',
    });
    secondCustomerToken = reg2.body.data.token;

    const myRes = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(myRes.statusCode).toBe(200);
    expect(myRes.body.data.nominations.length).toBe(2);
    expect(myRes.body.data.summary.total).toBe(2);
    expect(myRes.body.data.summary.remainingQuota).toBe(0);

    const secondRes = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${secondCustomerToken}`);
    expect(secondRes.statusCode).toBe(200);
    expect(secondRes.body.data.nominations.length).toBe(0);
  });
});

describe('OCAI Awards API - Admin Management', () => {
  test('16. Should return live admin dashboard statistics', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.stats.totalUsers).toBe(2);
    expect(res.body.data.stats.totalNominations).toBe(2);
    expect(res.body.data.stats.pendingNominations).toBe(2);
  });

  test('17. Should allow admin to create, edit, and toggle award status', async () => {
    const createRes = await request(app)
      .post('/api/admin/awards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Green Pioneer Award',
        description: 'For environmental champions.',
        category: 'Sustainability',
        minimumAge: 18,
        maximumAge: 60,
        eligibilityCriteria: 'Proven green project.',
        isActive: true,
      });

    expect(createRes.statusCode).toBe(201);
    const awardId = createRes.body.data.award._id;

    const editRes = await request(app)
      .put(`/api/admin/awards/${awardId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Green Pioneer Award 2026', isActive: false });

    expect(editRes.statusCode).toBe(200);
    expect(editRes.body.data.award.title).toBe('Green Pioneer Award 2026');
    expect(editRes.body.data.award.isActive).toBe(false);

    const toggleRes = await request(app)
      .patch(`/api/admin/awards/${awardId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: true });

    expect(toggleRes.statusCode).toBe(200);
    expect(toggleRes.body.data.award.isActive).toBe(true);
  });

  test('18. Should allow admin to accept/reject nominations with remarks', async () => {
    const res = await request(app)
      .patch(`/api/admin/nominations/${createdNominationId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Accepted',
        adminRemarks: 'Outstanding youth innovation project.',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.nomination.status).toBe('Accepted');
    expect(res.body.data.nomination.adminRemarks).toBe(
      'Outstanding youth innovation project.'
    );
  });

  test('19. Should allow admin to view users and user details with nominations', async () => {
    const listRes = await request(app)
      .get('/api/admin/users?search=Alice')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.users.length).toBe(1);
    expect(listRes.body.data.users[0].nominationCount).toBe(2);

    const detailRes = await request(app)
      .get(`/api/admin/users/${customerId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.body.data.user.email).toBe('alice@example.com');
    expect(detailRes.body.data.nominations.length).toBe(2);
  });
});
