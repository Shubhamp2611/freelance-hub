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

describe('Jobs endpoints', () => {
  beforeEach(async () => {
    await Job.init();
  });

  it('allows a client to create a job and blocks freelancers with 403', async () => {
    const client = await registerUser('Client A', 'ca@test.com', 'client');
    const freelancer = await registerUser('Free A', 'fa@test.com', 'freelancer');

    const created = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'Build React Portal',
        description: 'Need a clean React 18 portal with role-based routing.',
        budget: 1200,
        skills: ['React', 'CSS'],
      });
    expect(created.status).toBe(201);
    expect(created.body.data.title).toBe('Build React Portal');

    const forbidden = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${freelancer.token}`)
      .send({
        title: 'Freelancer Job',
        description: 'Freelancers should not be able to create jobs.',
        budget: 500,
      });
    expect(forbidden.status).toBe(403);
  });

  it('supports search, skill filter, budget filter, and pagination', async () => {
    const client = await registerUser('Client A', 'ca@test.com', 'client');
    await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'React Frontend Dashboard',
        description: 'Build an analytics dashboard using React and CSS.',
        budget: 800,
        skills: ['React', 'CSS'],
      });
    await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'Express MongoDB Backend',
        description: 'Design REST API endpoints with Express and MongoDB.',
        budget: 1800,
        skills: ['Node', 'MongoDB'],
      });

    const page1 = await request(app).get('/api/jobs?page=1&limit=1');
    expect(page1.status).toBe(200);
    expect(page1.body.data).toHaveLength(1);
    expect(page1.body.pagination).toEqual({ page: 1, limit: 1, total: 2, pages: 2 });

    const search = await request(app).get('/api/jobs?search=React');
    expect(search.status).toBe(200);
    expect(search.body.data).toHaveLength(1);
    expect(search.body.data[0].title).toBe('React Frontend Dashboard');

    const filtered = await request(app).get('/api/jobs?skill=mongodb&minBudget=1000&maxBudget=2000');
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].title).toBe('Express MongoDB Backend');
  });

  it('hides closed jobs from default listing but allows viewing by id', async () => {
    const client = await registerUser('Client A', 'ca@test.com', 'client');
    const created = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'Closed Job Example',
        description: 'This job will be closed to test listing visibility.',
        budget: 600,
      });
    const jobId = created.body.data._id;
    await Job.findByIdAndUpdate(jobId, { status: 'closed' });

    const list = await request(app).get('/api/jobs');
    expect(list.body.data).toHaveLength(0);

    const byId = await request(app).get(`/api/jobs/${jobId}`);
    expect(byId.status).toBe(200);
    expect(byId.body.data.status).toBe('closed');
  });

  it('enforces owner-only update/delete, open-only update, and cascade-deletes applications', async () => {
    const c1 = await registerUser('Client 1', 'c1@test.com', 'client');
    const c2 = await registerUser('Client 2', 'c2@test.com', 'client');
    const f1 = await registerUser('Free 1', 'f1@test.com', 'freelancer');

    const created = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${c1.token}`)
      .send({
        title: 'Editable Job Post',
        description: 'Client 1 owns this job and can edit or delete it.',
        budget: 750,
      });
    const jobId = created.body.data._id;

    await Application.create({
      job: jobId,
      freelancer: f1.user.id,
      proposal: 'I would love to work on this project and deliver fast.',
      bidAmount: 700,
    });

    const c2Edit = await request(app)
      .put(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${c2.token}`)
      .send({ budget: 900 });
    expect(c2Edit.status).toBe(403);

    const c1Edit = await request(app)
      .put(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ budget: 900 });
    expect(c1Edit.status).toBe(200);
    expect(c1Edit.body.data.budget).toBe(900);

    await Job.findByIdAndUpdate(jobId, { status: 'closed' });
    const closedEdit = await request(app)
      .put(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${c1.token}`)
      .send({ budget: 950 });
    expect(closedEdit.status).toBe(400);

    const c2Delete = await request(app)
      .delete(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${c2.token}`);
    expect(c2Delete.status).toBe(403);

    const c1Delete = await request(app)
      .delete(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${c1.token}`);
    expect(c1Delete.status).toBe(200);
    expect(await Application.countDocuments({ job: jobId })).toBe(0);
  });

  it('returns 400 for invalid ObjectId and 200 for GET /api/jobs/mine', async () => {
    const client = await registerUser('Client A', 'ca@test.com', 'client');
    await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'My Own Job',
        description: 'Testing GET /api/jobs/mine route ordering.',
        budget: 400,
      });

    const mine = await request(app)
      .get('/api/jobs/mine')
      .set('Authorization', `Bearer ${client.token}`);
    expect(mine.status).toBe(200);
    expect(mine.body.data).toHaveLength(1);

    const badId = await request(app).get('/api/jobs/not-a-valid-id');
    expect(badId.status).toBe(400);

    const freelancer = await registerUser('Free Mine', 'fm@test.com', 'freelancer');
    const fMine = await request(app)
      .get('/api/jobs/mine')
      .set('Authorization', `Bearer ${freelancer.token}`);
    expect(fMine.status).toBe(403);

    const badLimit = await request(app).get('/api/jobs?limit=51');
    expect(badLimit.status).toBe(400);

    const zeroBudget = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${client.token}`)
      .send({
        title: 'Zero Budget Job',
        description: 'Testing that budget 0 is rejected with 400.',
        budget: 0,
      });
    expect(zeroBudget.status).toBe(400);
  });
});
