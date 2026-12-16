const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Job = require('../src/models/Job');
const Application = require('../src/models/Application');
const Milestone = require('../src/models/Milestone');

const DEMO_PASSWORD = 'Password123';

async function seed() {
  await connectDB();

  try {
    await Milestone.deleteMany({});
    await Application.deleteMany({});
    await Job.deleteMany({});
    await User.deleteMany({});

    const [client1, client2, freelancer1, freelancer2, freelancer3] = await User.create([
      { name: 'Aarav Mehta', email: 'client1@example.com', password: DEMO_PASSWORD, role: 'client' },
      { name: 'Priya Nair', email: 'client2@example.com', password: DEMO_PASSWORD, role: 'client' },
      { name: 'Rohan Sharma', email: 'freelancer1@example.com', password: DEMO_PASSWORD, role: 'freelancer' },
      { name: 'Ananya Verma', email: 'freelancer2@example.com', password: DEMO_PASSWORD, role: 'freelancer' },
      { name: 'Kabir Patel', email: 'freelancer3@example.com', password: DEMO_PASSWORD, role: 'freelancer' },
    ]);

    const jobs = await Job.create([
      {
        title: 'Build React Admin Dashboard',
        description: 'Need a clean, responsive React dashboard with filterable tables and role-based views.',
        budget: 1200,
        skills: ['React', 'CSS', 'JavaScript'],
        status: 'open',
        client: client1._id,
      },
      {
        title: 'Express REST API for Inventory',
        description: 'Create REST endpoints with Express, Mongoose, and Zod validation for warehouse stock.',
        budget: 1500,
        skills: ['Node.js', 'Express', 'MongoDB'],
        status: 'open',
        client: client1._id,
      },
      {
        title: 'Fix Responsive Layout on Landing Page',
        description: 'Resolve mobile grid overflow and improve typography spacing across breakpoints.',
        budget: 350,
        skills: ['CSS', 'HTML', 'Responsive Design'],
        status: 'open',
        client: client1._id,
      },
      {
        title: 'MongoDB Aggregation Pipeline Optimization',
        description: 'Optimize slow analytics queries and add proper compound indexes for reporting.',
        budget: 900,
        skills: ['MongoDB', 'Database', 'Node.js'],
        status: 'open',
        client: client2._id,
      },
      {
        title: 'Full-Stack MERN Booking Portal',
        description: 'Build a lightweight appointment booking portal with client and provider views.',
        budget: 2400,
        skills: ['React', 'Node.js', 'MongoDB', 'Express'],
        status: 'open',
        client: client2._id,
      },
      {
        title: 'Write Jest & Supertest API Suite',
        description: 'Add automated integration tests covering auth, permissions, and edge cases.',
        budget: 700,
        skills: ['Jest', 'Supertest', 'Testing'],
        status: 'open',
        client: client2._id,
      },
      {
        title: 'JWT Authentication Refactor',
        description: 'Clean up token verification middleware and standardize error responses across routes.',
        budget: 600,
        skills: ['Node.js', 'JWT', 'Security'],
        status: 'open',
        client: client1._id,
      },
      {
        title: 'Company Portfolio Site Setup',
        description: 'Set up a fast Vite React portfolio site with contact form validation.',
        budget: 500,
        skills: ['React', 'Vite', 'CSS'],
        status: 'closed',
        client: client2._id,
      },
    ]);

    await Application.create([
      {
        job: jobs[0]._id,
        freelancer: freelancer1._id,
        proposal: 'I have built several React dashboards with clean CSS grids and can deliver in 5 days.',
        bidAmount: 1100,
        status: 'pending',
      },
      {
        job: jobs[0]._id,
        freelancer: freelancer2._id,
        proposal: 'Experienced frontend developer; I can start immediately and include responsive polish.',
        bidAmount: 1150,
        status: 'pending',
      },
      {
        job: jobs[1]._id,
        freelancer: freelancer3._id,
        proposal: 'Backend specialist in Express, Mongoose, and Zod validation with clean error handling.',
        bidAmount: 1400,
        status: 'pending',
      },
      {
        job: jobs[7]._id,
        freelancer: freelancer1._id,
        proposal: 'I can set up your Vite React portfolio site with fast load times and clean styling.',
        bidAmount: 480,
        status: 'accepted',
      },
      {
        job: jobs[7]._id,
        freelancer: freelancer2._id,
        proposal: 'Happy to build this portfolio site using React 18 and modern responsive CSS.',
        bidAmount: 500,
        status: 'rejected',
      },
    ]);

    await Milestone.create([
      {
        job: jobs[7]._id,
        title: 'Design & Layout Setup',
        amount: 240,
        status: 'paid',
        paidAt: new Date(),
      },
      {
        job: jobs[7]._id,
        title: 'Contact Form Validation & Responsive Polish',
        amount: 240,
        status: 'completed',
      },
    ]);

    console.log('Seed complete! Demo logins (password: ' + DEMO_PASSWORD + '):');
    console.log('  Client 1:     client1@example.com');
    console.log('  Client 2:     client2@example.com');
    console.log('  Freelancer 1: freelancer1@example.com');
    console.log('  Freelancer 2: freelancer2@example.com');
    console.log('  Freelancer 3: freelancer3@example.com');
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = seed;
