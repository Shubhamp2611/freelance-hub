require('./setup');
const request = require('supertest');
const app = require('../src/app');
const Job = require('../src/models/Job');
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

describe('Applications endpoints', () => {
  beforeEach(async () => {
    await Application.init();
  });

  it('allows freelancer to apply once, blocks duplicate (409), closed job (400), and clients (403)', async () => {
    const client = await registerUser('Client A', 'ca@test.com', 'client');
    const freelancer = await registerUser('Free A', 'fa@test.com', 'freelancer');

    const jobRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'Build Marketing Site',
        description: 'Need a fast responsive marketing site built in React.',
        budget: 900,
      });
    const jobId = jobRes.body.data._id;

    const apply = await request(app)
      .post(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${freelancer.token}`)
      .send({
        proposal: 'I can build this marketing site with clean semantic HTML and CSS.',
        bidAmount: 850,
      });
    expect(apply.status).toBe(201);
    expect(apply.body.data.status).toBe('pending');

    const dup = await request(app)
      .post(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${freelancer.token}`)
      .send({
        proposal: 'Second application attempt should fail with 409.',
        bidAmount: 800,
      });
    expect(dup.status).toBe(409);

    const clientAttempt = await request(app)
      .post(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        proposal: 'Clients should not be allowed to apply to jobs.',
        bidAmount: 800,
      });
    expect(clientAttempt.status).toBe(403);

    await Job.findByIdAndUpdate(jobId, { status: 'closed' });
    const f2 = await registerUser('Free B', 'fb@test.com', 'freelancer');
    const closedAttempt = await request(app)
      .post(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${f2.token}`)
      .send({
        proposal: 'Applying to a closed job should return 400.',
        bidAmount: 800,
      });
    expect(closedAttempt.status).toBe(400);
  });

  it('lets owner view applicants, blocks other clients (403), and returns freelancer mine list', async () => {
    const c1 = await registerUser('Client 1', 'c1@test.com', 'client');
    const c2 = await registerUser('Client 2', 'c2@test.com', 'client');
    const f1 = await registerUser('Free 1', 'f1@test.com', 'freelancer');

    const jobRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${c1.token}`)
      .send({
        title: 'API Documentation Portal',
        description: 'Build an interactive API docs page for developers.',
        budget: 700,
      });
    const jobId = jobRes.body.data._id;

    await request(app)
      .post(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${f1.token}`)
      .send({
        proposal: 'I specialize in developer documentation and clean UI.',
        bidAmount: 650,
      });

    const c2View = await request(app)
      .get(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${c2.token}`);
    expect(c2View.status).toBe(403);

    const c1View = await request(app)
      .get(`/api/jobs/${jobId}/applications`)
      .set('Authorization', `Bearer ${c1.token}`);
    expect(c1View.status).toBe(200);
    expect(c1View.body.data).toHaveLength(1);
    expect(c1View.body.data[0].freelancer.email).toBe('f1@test.com');

    const mine = await request(app)
      .get('/api/applications/mine')
      .set('Authorization', `Bearer ${f1.token}`);
    expect(mine.status).toBe(200);
    expect(mine.body.data).toHaveLength(1);
    expect(mine.body.data[0].job.title).toBe('API Documentation Portal');
  });

  it('accepting closes job and rejects pending others; already-decided cannot change (400)', async () => {
    const c1 = await registerUser('Client 1', 'c1@test.com', 'client');
    const c2 = await registerUser('Client 2', 'c2@test.com', 'client');
    const f1 = await registerUser('Free 1', 'f1@test.com', 'freelancer');
    const f2 = await registerUser('Free 2', 'f2@test.com', 'freelancer');

    const jobId = (
      await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${c1.token}`)
        .send({
          title: 'Payment Webhook Service',
          description: 'Build a reliable webhook consumer in Node.js.',
          budget: 1100,
        })
    ).body.data._id;

    const app1Id = (
      await request(app)
        .post(`/api/jobs/${jobId}/applications`)
        .set('Authorization', `Bearer ${f1.token}`)
        .send({
          proposal: 'I have built production webhook handlers with idempotency.',
          bidAmount: 1000,
        })
    ).body.data._id;

    const app2Id = (
      await request(app)
        .post(`/api/jobs/${jobId}/applications`)
        .set('Authorization', `Bearer ${f2.token}`)
        .send({
          proposal: 'I can implement this service with full unit and integration tests.',
          bidAmount: 1050,
        })
    ).body.data._id;

    const c2Patch = await request(app)
      .patch(`/api/applications/${app1Id}/status`)
      .set('Authorization', `Bearer ${c2.token}`)
      .send({ status: 'accepted' });
    expect(c2Patch.status).toBe(403);

    const accept = await request(app)
      .patch(`/api/applications/${app1Id}/status`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ status: 'accepted' });
    expect(accept.status).toBe(200);
    expect(accept.body.data.status).toBe('accepted');

    const jobAfter = await Job.findById(jobId);
    expect(jobAfter.status).toBe('closed');

    const app2After = await Application.findById(app2Id);
    expect(app2After.status).toBe('rejected');

    const reDecide = await request(app)
      .patch(`/api/applications/${app2Id}/status`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ status: 'accepted' });
    expect(reDecide.status).toBe(400);
  });
});
