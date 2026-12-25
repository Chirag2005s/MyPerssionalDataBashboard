const User = require('../models/User');
const Task = require('../models/Task');
const ScheduleEvent = require('../models/ScheduleEvent');
const Project = require('../models/Project');
const FocusSession = require('../models/FocusSession');
const LearningRoadmap = require('../models/LearningRoadmap');
const Note = require('../models/Note');
const Notification = require('../models/Notification');

const seedUserData = async (userId) => {
  const today = new Date().toISOString().split('T')[0];

  // 1. Projects
  const existingProjects = await Project.find({ userId });
  let techJourneyProject, backendApisProject, portfolioProject;

  if (existingProjects.length === 0) {
    techJourneyProject = await Project.create({
      userId,
      name: 'TechJourney',
      description: 'Full-stack development & deployment',
      status: 'In Progress',
      techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
      repoUrl: 'https://github.com/rahulsharma/techjourney',
      liveUrl: 'https://techjourney.dev',
      deadline: new Date(Date.now() + 14 * 86400000),
      color: '#8b5cf6',
      milestones: [
        { title: 'System Architecture Design', completed: true, dueDate: new Date() },
        { title: 'Core REST APIs & Authentication', completed: true, dueDate: new Date() },
        { title: 'Admin & Developer Dashboard', completed: false, dueDate: new Date(Date.now() + 7 * 86400000) },
        { title: 'Production Cloud Deployment', completed: false, dueDate: new Date(Date.now() + 14 * 86400000) },
      ],
      bugs: [
        { title: 'Token expiration handling in axios interceptor', severity: 'Medium', status: 'In Progress' },
        { title: 'CORS header mismatch on staging preflight', severity: 'High', status: 'Resolved' },
      ],
      backlog: [
        { title: 'Add dark/light theme persistence', priority: 'High', status: 'Completed' },
        { title: 'Implement automated CI/CD GitHub Actions', priority: 'Medium', status: 'Planned' },
      ],
      checklist: [
        { item: 'Environment variables configured in production', completed: true },
        { item: 'MongoDB Atlas IP whitelist restricted', completed: true },
        { item: 'SSL / TLS certificates active', completed: false },
        { item: 'Rate limiting and helmet middleware enabled', completed: true },
      ],
      releaseNotes: [
        { version: 'v1.1.0', notes: 'Integrated JWT cookie auth and responsive sidebar' },
        { version: 'v1.0.0', notes: 'Initial MVP release with task management' },
      ],
    });

    backendApisProject = await Project.create({
      userId,
      name: 'Backend APIs',
      description: 'Node.js + Express + MongoDB',
      status: 'In Progress',
      techStack: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Docker'],
      repoUrl: 'https://github.com/rahulsharma/backend-core-apis',
      liveUrl: 'https://api.devflow.local',
      deadline: new Date(Date.now() + 21 * 86400000),
      color: '#10b981',
      milestones: [
        { title: 'Database Schema Modeling', completed: true },
        { title: 'Authentication & RBAC Middleware', completed: true },
        { title: 'Aggregation Analytics Endpoints', completed: false },
      ],
      bugs: [],
      backlog: [],
      checklist: [{ item: 'Unit and integration tests', completed: false }],
    });

    portfolioProject = await Project.create({
      userId,
      name: 'Portfolio Website',
      description: 'Personal brand website',
      status: 'Planning',
      techStack: ['Next.js', 'Tailwind CSS', 'Framer Motion'],
      repoUrl: 'https://github.com/rahulsharma/portfolio',
      liveUrl: '',
      deadline: new Date(Date.now() + 30 * 86400000),
      color: '#f59e0b',
      milestones: [
        { title: 'Wireframe and Design System', completed: true },
        { title: 'Project Showcase Section', completed: false },
      ],
      bugs: [],
      backlog: [],
      checklist: [],
    });
  } else {
    techJourneyProject = existingProjects[0];
    backendApisProject = existingProjects[1] || existingProjects[0];
    portfolioProject = existingProjects[2] || existingProjects[0];
  }

  // 2. Tasks
  const existingTasks = await Task.find({ userId });
  if (existingTasks.length === 0) {
    const todayDate = new Date();
    const yesterdayDate = new Date(Date.now() - 86400000);
    const pastDate = new Date(Date.now() - 2 * 86400000);
    const tomorrowDate = new Date(Date.now() + 86400000);

    await Task.create([
      {
        userId,
        projectId: backendApisProject._id,
        title: 'Design database schema',
        description: 'Create Mongoose models for User, Task, Schedule, and Projects with proper indexes.',
        priority: 'High',
        status: 'Todo',
        category: 'Backend',
        tags: ['Database', 'Mongoose'],
        dueDate: todayDate,
        estimatedMinutes: 60,
        actualMinutes: 20,
        subtasks: [
          { title: 'Define User & Auth schema', completed: true },
          { title: 'Create Task & Project associations', completed: false },
          { title: 'Add compound indexes for query speed', completed: false },
        ],
      },
      {
        userId,
        projectId: backendApisProject._id,
        title: 'Build authentication API',
        description: 'Implement JWT login, signup, HTTP-only cookie delivery, and password hashing.',
        priority: 'High',
        status: 'Todo',
        category: 'Backend',
        tags: ['Security', 'JWT'],
        dueDate: todayDate,
        estimatedMinutes: 90,
        actualMinutes: 45,
        subtasks: [
          { title: 'Bcrypt hashing middleware', completed: true },
          { title: 'Refresh token rotation', completed: false },
        ],
      },
      {
        userId,
        projectId: techJourneyProject._id,
        title: 'Setup project structure',
        description: 'Initialize Vite React frontend and Node Express backend with clean architecture.',
        priority: 'Medium',
        status: 'Done',
        category: 'Setup',
        tags: ['Setup', 'Config'],
        dueDate: yesterdayDate,
        estimatedMinutes: 45,
        actualMinutes: 45,
        subtasks: [
          { title: 'Config Tailwind CSS tokens', completed: true },
          { title: 'Configure environment variables', completed: true },
        ],
      },
      {
        userId,
        projectId: backendApisProject._id,
        title: 'Write API tests',
        description: 'Unit testing routes with Supertest and Jest/Mocha.',
        priority: 'Medium',
        status: 'Todo',
        category: 'Backend',
        tags: ['Testing', 'Jest'],
        dueDate: pastDate, // Overdue indicator!
        estimatedMinutes: 60,
        actualMinutes: 0,
        subtasks: [],
      },
      {
        userId,
        projectId: techJourneyProject._id,
        title: 'Build responsive dashboard cards',
        description: 'Create glassmorphism stats cards, timeline connectors, and charts.',
        priority: 'High',
        status: 'Done',
        category: 'Frontend',
        tags: ['UI', 'React'],
        dueDate: yesterdayDate,
        estimatedMinutes: 120,
        actualMinutes: 110,
        subtasks: [],
      },
      {
        userId,
        projectId: techJourneyProject._id,
        title: 'Implement focus timer with Web Audio',
        description: 'Pomodoro timer with session logging and sound alert.',
        priority: 'Medium',
        status: 'Done',
        category: 'Frontend',
        tags: ['Pomodoro', 'Audio'],
        dueDate: yesterdayDate,
        estimatedMinutes: 50,
        actualMinutes: 50,
        subtasks: [],
      },
      {
        userId,
        projectId: backendApisProject._id,
        title: 'Configure Redis caching layer',
        description: 'Cache repeated dashboard analytics queries for ultra-low latency.',
        priority: 'Medium',
        status: 'Backlog',
        category: 'DevOps',
        tags: ['Redis', 'Cache'],
        dueDate: tomorrowDate,
        estimatedMinutes: 60,
        actualMinutes: 0,
        subtasks: [],
      },
      {
        userId,
        projectId: techJourneyProject._id,
        title: 'Complete AWS IAM policies setup',
        description: 'Configure least privilege IAM roles for S3 and Lambda deployment.',
        priority: 'Urgent',
        status: 'In Progress',
        category: 'DevOps',
        tags: ['AWS', 'Security'],
        dueDate: todayDate,
        estimatedMinutes: 40,
        actualMinutes: 20,
        subtasks: [],
      },
    ]);
  }

  // 3. Today's Schedule Events (Matches screenshot!)
  const existingSchedule = await ScheduleEvent.find({ userId, date: today });
  if (existingSchedule.length === 0) {
    await ScheduleEvent.create([
      {
        userId,
        title: 'College / Classes',
        category: 'College',
        startTime: '09:00',
        endTime: '10:00',
        date: today,
        status: 'completed',
        notes: 'Data Structures and Algorithms lecture',
      },
      {
        userId,
        title: 'Backend Development',
        category: 'Work',
        startTime: '13:00',
        endTime: '14:00',
        date: today,
        status: 'completed',
        notes: 'API routes implementation and controller tests',
      },
      {
        userId,
        title: 'Build and test APIs',
        category: 'Coding',
        startTime: '16:00',
        endTime: '17:00',
        date: today,
        status: 'completed',
        notes: 'Integration testing for task management CRUD endpoints',
      },
      {
        userId,
        title: 'TechJourney Development',
        category: 'Project',
        startTime: '18:00',
        endTime: '19:00',
        date: today,
        status: 'scheduled',
        notes: 'Feature backlog review and milestone tracker',
      },
      {
        userId,
        title: 'Learn AWS and revise',
        category: 'Learning',
        startTime: '20:00',
        endTime: '21:00',
        date: today,
        status: 'scheduled',
        notes: 'AWS S3 buckets and IAM policies deep dive',
      },
    ]);
  }

  // 4. Focus Sessions (2h 15m = 135 mins = 4 sessions)
  const existingFocus = await FocusSession.find({ userId, date: today });
  if (existingFocus.length === 0) {
    await FocusSession.create([
      {
        userId,
        taskTitle: 'Database Schema & Architecture',
        durationMinutes: 45,
        sessionType: 'pomodoro',
        completed: true,
        date: today,
      },
      {
        userId,
        taskTitle: 'Authentication & Middleware API',
        durationMinutes: 45,
        sessionType: 'pomodoro',
        completed: true,
        date: today,
      },
      {
        userId,
        taskTitle: 'Dashboard UI components',
        durationMinutes: 45,
        sessionType: 'pomodoro',
        completed: true,
        date: today,
      },
    ]);
  }

  // 5. Notifications (Matches screenshot badges & items)
  const existingNotifs = await Notification.find({ userId });
  if (existingNotifs.length === 0) {
    await Notification.create([
      {
        userId,
        title: 'Submit assignment',
        message: 'Database Systems assignment due today at 11:00 AM',
        type: 'deadline',
        link: '/tasks',
        isRead: false,
      },
      {
        userId,
        title: 'Team standup meeting',
        message: 'Sprint sync with frontend team on Google Meet at 02:00 PM',
        type: 'reminder',
        link: '/schedule',
        isRead: false,
      },
      {
        userId,
        title: 'AWS learning session',
        message: 'Scheduled revision block at 08:00 PM tonight',
        type: 'reminder',
        link: '/roadmaps',
        isRead: false,
      },
      {
        userId,
        title: '5-Day Focus Streak! 🔥',
        message: 'You have completed focus sessions 5 days in a row. Keep the momentum!',
        type: 'streak',
        link: '/focus',
        isRead: true,
      },
    ]);
  }

  // 6. Learning Roadmaps
  const existingRoadmaps = await LearningRoadmap.find({ userId });
  if (existingRoadmaps.length === 0) {
    await LearningRoadmap.create([
      {
        userId,
        title: 'Node.js Core Mastery',
        category: 'Backend',
        description: 'Master the event loop, async I/O, worker threads, buffer, and stream pipelines.',
        color: '#22c55e',
        topics: [
          { title: 'Event Loop & Libuv Architecture', status: 'Mastered', notes: 'Microtask vs Macrotask queue priorities.' },
          { title: 'Streams & Buffers Pipeline', status: 'In Progress', notes: 'Readable, Writable, Transform streams.' },
          { title: 'Worker Threads & Clustering', status: 'Not Started', notes: 'Multi-threading CPU intensive tasks.' },
          { title: 'Child Process Execution', status: 'Not Started', notes: 'spawn vs exec' },
        ],
      },
      {
        userId,
        title: 'Express.js & Production Architecture',
        category: 'Backend',
        description: 'Enterprise REST patterns, middleware chaining, rate limiting, and security.',
        color: '#3b82f6',
        topics: [
          { title: 'Router modularization & Controllers', status: 'Mastered', notes: 'Clean separation of concerns.' },
          { title: 'Custom Middleware & Error Handler', status: 'Mastered', notes: 'Global centralized error handler.' },
          { title: 'Security Headers & Rate Limiting', status: 'In Progress', notes: 'Helmet, CORS, and Express-Rate-Limit.' },
          { title: 'Input Validation & Sanitization', status: 'In Progress', notes: 'Express-validator / Joi schemas.' },
        ],
      },
      {
        userId,
        title: 'MongoDB & Mongoose Schema Design',
        category: 'Database',
        description: 'Document modeling, compound indexing, aggregation pipeline, and ACID transactions.',
        color: '#10b981',
        topics: [
          { title: 'Normalized vs Embedded Data Models', status: 'Mastered', notes: '1-to-N relationships tradeoffs.' },
          { title: 'Compound Indexes & Query Optimization', status: 'In Progress', notes: 'Covered queries with explain().' },
          { title: 'Aggregation Pipeline & Grouping', status: 'In Progress', notes: '$match, $group, $lookup, $project.' },
          { title: 'Mongoose Middleware Pre/Post Hooks', status: 'Mastered', notes: 'Bcrypt hashing before save.' },
        ],
      },
      {
        userId,
        title: 'REST API Best Practices',
        category: 'Backend',
        description: 'HTTP status semantics, idempotent methods, pagination, and API versioning.',
        color: '#8b5cf6',
        topics: [
          { title: 'HTTP Status Codes Semantics', status: 'Mastered', notes: '200, 201, 400, 401, 403, 404, 409, 500.' },
          { title: 'Cursor & Offset Pagination', status: 'In Progress', notes: 'Prevent skipped records on high-frequency writes.' },
          { title: 'API Versioning Strategies', status: 'Mastered', notes: 'URI path vs header versioning.' },
        ],
      },
      {
        userId,
        title: 'Authentication & Security',
        category: 'Security',
        description: 'JWTs, HTTP-only cookies, CSRF protection, and Role-Based Access Control.',
        color: '#f59e0b',
        topics: [
          { title: 'JWT Sign & Verify Lifecycle', status: 'Mastered', notes: 'Stateless auth with 30-day cookie.' },
          { title: 'HTTP-only SameSite Cookies', status: 'Mastered', notes: 'Shield against XSS script access.' },
          { title: 'Role Based Access Control (RBAC)', status: 'In Progress', notes: 'Admin, Member, Viewer permissions.' },
        ],
      },
      {
        userId,
        title: 'AWS & Cloud Fundamentals',
        category: 'DevOps',
        description: 'S3, EC2, IAM, Lambda serverless, and production container deployment.',
        color: '#ec4899',
        topics: [
          { title: 'IAM Roles & Least Privilege Policies', status: 'In Progress', notes: 'Zero trust IAM configuration.' },
          { title: 'S3 Object Storage & Pre-signed URLs', status: 'In Progress', notes: 'Direct client asset upload.' },
          { title: 'EC2 Instance Setup & Nginx Reverse Proxy', status: 'Not Started', notes: 'Production server hosting.' },
          { title: 'AWS Lambda Serverless Functions', status: 'Not Started', notes: 'Event-driven compute tasks.' },
        ],
      },
    ]);
  }

  // 7. Developer Notes
  const existingNotes = await Note.find({ userId });
  if (existingNotes.length === 0) {
    await Note.create([
      {
        userId,
        title: 'Mongoose Aggregation Pipeline Cheatsheet',
        category: 'Database',
        tags: ['MongoDB', 'Performance'],
        isPinned: true,
        content: `### Aggregation Framework Optimization
1. Always place \`$match\` as early as possible to filter documents before heavy sorting or grouping.
2. Use indexed fields in early \`$match\` and \`$sort\` stages.
3. Use \`$project\` to discard unneeded fields and reduce memory footprint.

\`\`\`javascript
const stats = await Task.aggregate([
  { $match: { userId: userObjectId } },
  { $group: { _id: "$status", count: { $sum: 1 } } }
]);
\`\`\``,
      },
      {
        userId,
        title: 'Secure JWT HTTP-Only Cookie Pattern',
        category: 'Security',
        tags: ['Auth', 'Security', 'JWT'],
        isPinned: true,
        content: `### Cookie Settings for Production
- \`httpOnly: true\` (prevents Javascript access, stops XSS token theft)
- \`secure: process.env.NODE_ENV === 'production'\` (enforces HTTPS)
- \`sameSite: 'lax'\` (protects against CSRF on state changes)
- Support Authorization header as fallback for API clients.`,
      },
      {
        userId,
        title: 'Docker Deployment Checklist for Node APIs',
        category: 'Architecture',
        tags: ['DevOps', 'Docker'],
        isPinned: false,
        content: `### Production Dockerfile
- Use \`node:20-alpine\` base image.
- Multi-stage build for minimal final image size.
- Run as non-root user \`USER node\`.
- Use \`npm ci --only=production\`.`,
      },
    ]);
  }
};

module.exports = { seedUserData };
