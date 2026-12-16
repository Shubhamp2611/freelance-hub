require('./setup');
const request = require('supertest');
const app = require('../src/app');

describe('Auth endpoints', () => {
  const clientPayload = {
    name: 'Alice Client',
    email: 'alice@example.com',
    password: 'Password1',
    role: 'client',
  };

  it('registers a client and returns user + token without password', async () => {
    const res = await request(app).post('/api/auth/register').send(clientPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('alice@example.com');
    expect(res.body.data.user.role).toBe('client');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('registers a freelancer', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob Freelancer',
      email: 'bob@example.com',
      password: 'Password1',
      role: 'freelancer',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('freelancer');
  });

  it('returns 409 on duplicate email (case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send(clientPayload);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...clientPayload, email: 'ALICE@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 with field errors on invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
      role: 'admin',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('logs in with valid credentials and returns 401 on wrong password', async () => {
    await request(app).post('/api/auth/register').send(clientPayload);

    const ok = await request(app).post('/api/auth/login').send({
      email: clientPayload.email,
      password: clientPayload.password,
    });
    expect(ok.status).toBe(200);
    expect(ok.body.data.token).toBeTruthy();
    expect(ok.body.data.user.password).toBeUndefined();

    const bad = await request(app).post('/api/auth/login').send({
      email: clientPayload.email,
      password: 'WrongPassword1',
    });
    expect(bad.status).toBe(401);
    expect(bad.body.success).toBe(false);
  });

  it('returns current user on GET /api/auth/me and 401 without valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send(clientPayload);
    const token = reg.body.data.token;

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('alice@example.com');
    expect(me.body.data.password).toBeUndefined();

    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);

    const badToken = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);
  });
});
