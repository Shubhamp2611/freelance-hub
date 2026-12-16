require('./setup');
const request = require('supertest');
const app = require('../src/app');
const Application = require('../src/models/Application');

async function registerUser(name, email, role) {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password1',
    role,
  });
  return res.body.data;
}

describe('Milestones & simulated payment endpoints', () => {
  beforeEach(async () => {
    await Application.init();
  });

  it('requires an accepted freelancer before creating milestones, then supports complete -> pay lifecycle', async () => {
    const c1 = await registerUser('Client 1', 'c1@test.com', 'client');
    const c2 = await registerUser('Client 2', 'c2@test.com', 'client');
    const f1 = await registerUser('Free 1', 'f1@test.com', 'freelancer');
    const f2 = await registerUser('Free 2', 'f2@test.com', 'freelancer');

    const jobId = (
      await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${c1.token}`)
        .send({
          title: 'Milestone Project',
          description: 'Build a full-stack dashboard with milestone tracking.',
          budget: 1000,
        })
    ).body.data._id;

    // Cannot add milestone before accepting a freelancer
    const beforeAccept = await request(app)
      .post(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ title: 'Phase 1', amount: 500 });
    expect(beforeAccept.status).toBe(400);

    const app1Id = (
      await request(app)
        .post(`/api/jobs/${jobId}/applications`)
        .set('Authorization', `Bearer ${f1.token}`)
        .send({
          proposal: 'I will deliver Phase 1 and Phase 2 cleanly on schedule.',
          bidAmount: 1000,
        })
    ).body.data._id;

    await request(app)
      .patch(`/api/applications/${app1Id}/status`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ status: 'accepted' });

    // Owner client creates 2 milestones
    const m1 = await request(app)
      .post(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ title: 'Initial Setup', amount: 400 });
    expect(m1.status).toBe(201);
    const m1Id = m1.body.data._id;

    await request(app)
      .post(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ title: 'Final Delivery', amount: 600 });

    // Other client and non-accepted freelancer cannot view milestones (403)
    const c2View = await request(app)
      .get(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${c2.token}`);
    expect(c2View.status).toBe(403);

    const f2View = await request(app)
      .get(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${f2.token}`);
    expect(f2View.status).toBe(403);

    // Client cannot pay a pending milestone (400)
    const payPending = await request(app)
      .patch(`/api/milestones/${m1Id}/pay`)
      .set('Authorization', `Bearer ${c1.token}`);
    expect(payPending.status).toBe(400);

    // Non-accepted freelancer cannot complete milestone (403)
    const f2Complete = await request(app)
      .patch(`/api/milestones/${m1Id}/complete`)
      .set('Authorization', `Bearer ${f2.token}`);
    expect(f2Complete.status).toBe(403);

    // Accepted freelancer completes milestone (200)
    const f1Complete = await request(app)
      .patch(`/api/milestones/${m1Id}/complete`)
      .set('Authorization', `Bearer ${f1.token}`);
    expect(f1Complete.status).toBe(200);
    expect(f1Complete.body.data.status).toBe('completed');

    // Owner client pays completed milestone (200)
    const c1Pay = await request(app)
      .patch(`/api/milestones/${m1Id}/pay`)
      .set('Authorization', `Bearer ${c1.token}`);
    expect(c1Pay.status).toBe(200);
    expect(c1Pay.body.data.status).toBe('paid');
    expect(c1Pay.body.data.paidAt).toBeTruthy();

    // Summary reflects 400 paid, 600 remaining
    const list = await request(app)
      .get(`/api/jobs/${jobId}/milestones`)
      .set('Authorization', `Bearer ${f1.token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.summary).toEqual({
      totalAmount: 1000,
      paidAmount: 400,
      remainingAmount: 600,
    });

    // Double-complete and double-pay are rejected with 400
    const doubleComplete = await request(app)
      .patch(`/api/milestones/${m1Id}/complete`)
      .set('Authorization', `Bearer ${f1.token}`);
    expect(doubleComplete.status).toBe(400);

    const doublePay = await request(app)
      .patch(`/api/milestones/${m1Id}/pay`)
      .set('Authorization', `Bearer ${c1.token}`);
    expect(doublePay.status).toBe(400);

    // Unauthenticated access returns 401
    const unauth = await request(app).get(`/api/jobs/${jobId}/milestones`);
    expect(unauth.status).toBe(401);
  });
});
