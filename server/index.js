const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const path = require('path');
const { getDb, saveDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: 'change-this-secret',
    resave: false,
    saveUninitialized: false,
  }),
);

function seedAdmin() {
  const db = getDb();
  const hasAdmin = db.users.some((u) => u.role === 'admin');
  if (!hasAdmin) {
    const passwordHash = bcrypt.hashSync('admin123', 10);
    db.users.push({
      id: uuid(),
      name: 'Default Admin',
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      preferences: {
        sms: true,
        voice: false,
        web: true,
      },
    });
    saveDb(db);
    // eslint-disable-next-line no-console
    console.log('Seeded default admin: admin@example.com / admin123');
  }
}

seedAdmin();

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  return next();
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return next();
  };
}

function logActivity(userId, type, details) {
  const db = getDb();
  db.activityLogs.push({
    id: uuid(),
    userId,
    type,
    details,
    timestamp: new Date().toISOString(),
  });
  saveDb(db);
}

app.post('/api/register', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const validRoles = ['admin', 'faculty', 'student'];
  const userRole = validRoles.includes(role) ? role : 'faculty';

  const db = getDb();
  const existing = db.users.find((u) => u.email === email);
  if (existing) {
    return res.status(400).json({ message: 'Email already registered' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const user = {
    id: uuid(),
    name,
    email,
    passwordHash,
    role: userRole,
    preferences: {
      sms: true,
      voice: false,
      web: true,
    },
  };
  db.users.push(user);
  saveDb(db);

  req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  logActivity(user.id, 'register', 'User registered');

  return res.json({ user: req.session.user });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const db = getDb();
  const user = db.users.find((u) => u.email === email);
  if (!user) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  const ok = bcrypt.compareSync(password, user.passwordHash);
  if (!ok) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  logActivity(user.id, 'login', 'User logged in');

  return res.json({ user: req.session.user });
});

app.post('/api/logout', requireAuth, (req, res) => {
  const userId = req.session.user.id;
  req.session.destroy(() => {
    logActivity(userId, 'logout', 'User logged out');
    res.json({ message: 'Logged out' });
  });
});

app.get('/api/me', (req, res) => {
  if (!req.session.user) {
    return res.json({ user: null });
  }
  return res.json({ user: req.session.user });
});

app.get('/api/dashboard', requireAuth, (req, res) => {
  const db = getDb();
  const user = req.session.user;
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const todaysClasses = db.timetables.filter(
    (c) => c.userId === user.id && c.date === todayStr,
  );

  const upcomingEvents = db.events
    .filter((e) => e.userId === user.id || e.global)
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime))
    .slice(0, 5);

  const recentActivity = db.activityLogs
    .filter((a) => a.userId === user.id)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);

  const recentNotifications = db.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
    .slice(0, 10);

  res.json({
    user,
    todaysClasses,
    upcomingEvents,
    recentActivity,
    recentNotifications,
  });
});

app.post('/api/timetable', requireAuth, requireRole(['admin']), (req, res) => {
  const { userId, date, startTime, endTime, subject, location } = req.body;
  if (!userId || !date || !startTime || !endTime || !subject) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const db = getDb();
  const targetUser = db.users.find((u) => u.id === userId);
  if (!targetUser) {
    return res.status(404).json({ message: 'User not found' });
  }

  const entry = {
    id: uuid(),
    userId,
    date,
    startTime,
    endTime,
    subject,
    location: location || '',
  };
  db.timetables.push(entry);
  saveDb(db);
  logActivity(req.session.user.id, 'timetable_create', `Created class for ${userId}`);

  res.json({ entry });
});

app.get('/api/timetable', requireAuth, (req, res) => {
  const db = getDb();
  const user = req.session.user;
  let entries;
  if (user.role === 'admin') {
    entries = db.timetables;
  } else {
    entries = db.timetables.filter((t) => t.userId === user.id);
  }
  res.json({ entries });
});

app.post('/api/preferences', requireAuth, (req, res) => {
  const { sms, voice, web } = req.body;
  const db = getDb();
  const user = db.users.find((u) => u.id === req.session.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  user.preferences = {
    sms: Boolean(sms),
    voice: Boolean(voice),
    web: Boolean(web),
  };
  saveDb(db);
  logActivity(user.id, 'preferences_update', 'Updated notification preferences');
  res.json({ preferences: user.preferences });
});

app.get('/api/activity-log', requireAuth, (req, res) => {
  const db = getDb();
  const user = req.session.user;
  let logs;
  if (user.role === 'admin') {
    logs = db.activityLogs;
  } else {
    logs = db.activityLogs.filter((a) => a.userId === user.id);
  }
  res.json({ logs });
});

app.get('/api/history', requireAuth, (req, res) => {
  const db = getDb();
  const user = req.session.user;

  const pastTimetables = db.timetables.filter((t) => t.userId === user.id);
  const pastNotifications = db.notifications.filter((n) => n.userId === user.id);

  res.json({
    pastTimetables,
    pastNotifications,
  });
});

app.post('/api/test-reminder', requireAuth, (req, res) => {
  const userId = req.session.user.id;
  const db = getDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  const notification = {
    id: uuid(),
    userId,
    channels: user.preferences,
    message: 'Test reminder from system',
    sentAt: new Date().toISOString(),
  };
  db.notifications.push(notification);
  saveDb(db);
  logActivity(userId, 'reminder_sent', 'Test reminder triggered manually');

  res.json({ notification });
});

app.post('/api/reminders/accept', requireAuth, (req, res) => {
  const { notificationId } = req.body;
  const db = getDb();
  const notification = db.notifications.find(
    (n) => n.id === notificationId && n.userId === req.session.user.id,
  );
  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }
  notification.acceptedAt = new Date().toISOString();
  saveDb(db);
  logActivity(req.session.user.id, 'reminder_accept', `Accepted reminder ${notificationId}`);
  res.json({ notification });
});

app.post('/api/reminders/dismiss', requireAuth, (req, res) => {
  const { notificationId } = req.body;
  const db = getDb();
  const notification = db.notifications.find(
    (n) => n.id === notificationId && n.userId === req.session.user.id,
  );
  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }
  notification.dismissedAt = new Date().toISOString();
  saveDb(db);
  logActivity(req.session.user.id, 'reminder_dismiss', `Dismissed reminder ${notificationId}`);
  res.json({ notification });
});

setInterval(() => {
  const db = getDb();
  const now = new Date();
  const nowDate = now.toISOString().slice(0, 10);
  const nowTime = now.toTimeString().slice(0, 5);

  db.timetables.forEach((t) => {
    if (t.date !== nowDate) return;

    const [h, m] = t.startTime.split(':').map(Number);
    const classTime = new Date(now);
    classTime.setHours(h, m, 0, 0);

    const diffMinutes = (classTime - now) / 60000;
    if (diffMinutes <= 15 && diffMinutes >= 0 && !t.lastReminderSentAt) {
      const user = db.users.find((u) => u.id === t.userId);
      if (!user) return;
      const notification = {
        id: uuid(),
        userId: t.userId,
        channels: user.preferences,
        message: `Upcoming class: ${t.subject} at ${t.startTime}`,
        sentAt: new Date().toISOString(),
        timetableId: t.id,
      };
      db.notifications.push(notification);
      t.lastReminderSentAt = new Date().toISOString();
      logActivity(t.userId, 'reminder_sent', `Auto reminder for class ${t.subject} at ${t.startTime}`);
      // eslint-disable-next-line no-console
      console.log('Auto reminder generated for timetable entry', t.id, nowTime);
    }
  });

  saveDb(db);
}, 60000);

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});

