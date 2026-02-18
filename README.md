# Periodic Timetable System

A modern, colorful SaaS-style web application for managing timetables with automated reminders, role-based dashboards, and full activity tracking. Inspired by beautiful products like Airbnb, this system helps educational institutions stay organized with multi-channel notifications and intelligent scheduling.

## Features

- **Role-Based Access Control**
  - Admin: Manage all timetables, users, events, and system-wide reminders
  - Faculty: View personal schedule and receive automated alerts
  - Student: Access class timetable and notification history

- **Smart Timetable Management**
  - Create and manage class schedules with date, time, subject, and location
  - Automatic reminder generation 15 minutes before each class
  - Today's schedule view with upcoming classes

- **Multi-Channel Notifications**
  - SMS notifications through email
  - Voice call reminders (API integration ready)
  - Web push notifications (API integration ready)
  - Per-user notification preferences

- **Activity Tracking & History**
  - Full activity log (logins, logouts, reminder sends, preference changes)
  - Historical timetable and notification records
  - Audit-ready tracking for compliance and analysis

- **Beautiful, Responsive UI**
  - Modern SaaS-inspired design with colorful gradients
  - Fully responsive (desktop, tablet, mobile)
  - Card-based dashboard with color-coded sections
  - Smooth animations and hover effects

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: JSON file storage (`server/db.json`)
- **Auth**: bcrypt password hashing + express-session
- **Deployment**: Ready for containerization or serverless

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Modern web browser

### Installation & Setup

1. **Clone the repository** (if needed):
   ```bash
   git clone <your-repo-url>
   cd periodictimetablesystem
   ```

2. **Install backend dependencies**:
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

You need **two terminal windows** (or use a process manager like `pm2` or `concurrently`):

**Terminal 1 - Start the backend**:
```bash
cd server
npm start
```
- Backend runs on `http://localhost:4000`
- Auto-creates `server/db.json` on first run
- Seeds a default admin account: `admin@example.com` / `admin123`

**Terminal 2 - Start the frontend**:
```bash
cd client
npm run dev
```
- Frontend runs on `http://localhost:5173`
- Open `http://localhost:5173` in your browser

### Default Accounts

On first run, the system creates a default admin account:

- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Role**: Admin

You can create additional Faculty and Student accounts via the registration page.

## Usage Guide

### As Admin

1. **Login** with admin credentials
2. **Dashboard** shows:
   - Today's classes (all users if admin)
   - Recent notifications across all users
   - Activity log for the entire system
3. **Admin Controls** panel at the bottom:
   - Enter a user ID (get from `server/db.json` or create new users first)
   - Fill in date, start time, end time, subject, and optional location
   - Click "Add Class" to create a timetable entry
4. **Automatic reminders**: The server checks every 60 seconds; if a class starts within 15 minutes, it auto-generates a notification for that user

### As Faculty / Student

1. **Register** or **Login** with your credentials
2. **Dashboard** shows:
   - **Today's Schedule**: Classes scheduled for today
   - **Notifications**: Reminders you've received
   - **Events**: Upcoming academic events
   - **Activity Log**: Your recent login/logout and reminder activity
   - **History**: Access past timetables and notifications
   - **Preferences**: Toggle SMS, Voice, and Web notification channels
3. **Test Reminder**: Click "Send test" in the Notifications card to manually trigger a test reminder

### Notification Preferences

- Navigate to the **Preferences** card
- Toggle the channels you want to receive:
  - **SMS via Email**: Text-based alerts
  - **Voice Call**: Automated phone calls (requires API integration)
  - **Web Push**: Browser notifications (requires API integration)
- Changes are saved immediately and reflected in future reminders

## Project Structure

```
periodictimetablesystem/
├── client/                 # React frontend (Vite + TypeScript + Tailwind)
│   ├── src/
│   │   ├── App.tsx        # Main app component with auth & dashboard
│   │   ├── main.tsx       # React entry point
│   │   └── index.css      # Tailwind directives
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server/                 # Express backend
│   ├── index.js           # API routes, auth, reminder scheduler
│   ├── db.js              # JSON file database helpers
│   ├── db.json            # Auto-generated data store
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/register` - Create new user account
- `POST /api/login` - Login with email/password
- `POST /api/logout` - Logout and destroy session
- `GET /api/me` - Get current session user

### Dashboard
- `GET /api/dashboard` - Get dashboard data (today's classes, notifications, events, activity)

### Timetable
- `POST /api/timetable` - Create timetable entry (admin only)
- `GET /api/timetable` - Get timetable entries (filtered by role)

### Reminders & Notifications
- `POST /api/test-reminder` - Manually trigger a test reminder
- `POST /api/reminders/accept` - Mark reminder as accepted
- `POST /api/reminders/dismiss` - Mark reminder as dismissed

### User Preferences
- `POST /api/preferences` - Update notification channel preferences

### Activity & History
- `GET /api/activity-log` - Get activity log entries
- `GET /api/history` - Get past timetables and notifications

## Data Model (JSON Structure)

The `server/db.json` file contains:

```json
{
  "users": [
    {
      "id": "uuid",
      "name": "string",
      "email": "string",
      "passwordHash": "bcrypt-hash",
      "role": "admin|faculty|student",
      "preferences": {
        "sms": true,
        "voice": false,
        "web": true
      }
    }
  ],
  "timetables": [
    {
      "id": "uuid",
      "userId": "uuid",
      "date": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "subject": "string",
      "location": "string",
      "lastReminderSentAt": "ISO timestamp or null"
    }
  ],
  "notifications": [
    {
      "id": "uuid",
      "userId": "uuid",
      "channels": { "sms": true, "voice": false, "web": true },
      "message": "string",
      "sentAt": "ISO timestamp",
      "acceptedAt": "ISO timestamp or undefined",
      "dismissedAt": "ISO timestamp or undefined",
      "timetableId": "uuid or undefined"
    }
  ],
  "activityLogs": [
    {
      "id": "uuid",
      "userId": "uuid",
      "type": "login|logout|register|preferences_update|reminder_sent|...",
      "details": "string",
      "timestamp": "ISO timestamp"
    }
  ],
  "events": [
    {
      "id": "uuid",
      "title": "string",
      "dateTime": "ISO timestamp",
      "userId": "uuid or null (for global events)",
      "global": true
    }
  ]
}
```

## Automated Reminder System

The backend runs a scheduler every 60 seconds:
1. Checks all timetable entries for **today**
2. If a class starts within the next **15 minutes** and no reminder has been sent yet:
   - Creates a notification entry in `db.json`
   - Sets `lastReminderSentAt` on the timetable entry to prevent duplicates
   - Logs `reminder_sent` activity
   - Uses the user's notification preferences (`sms`, `voice`, `web`)

**Next step**: Integrate external SMS/voice/web push APIs by modifying the scheduler in `server/index.js` (search for "Auto reminder generated for timetable entry").

## Integrating External APIs

Currently, notifications are stored in JSON. To send actual SMS/voice/web push:

1. **SMS via Email** (e.g., Twilio, AWS SNS):
   - In `server/index.js`, find where `db.notifications.push(notification)` is called
   - Add your SMS API call if `user.preferences.sms === true`

2. **Voice Call** (e.g., Twilio Voice):
   - Same location, add voice API call if `user.preferences.voice === true`

3. **Web Push** (e.g., Firebase Cloud Messaging, OneSignal):
   - Add web push logic if `user.preferences.web === true`

Example stub:
```javascript
if (user.preferences.sms) {
  // await sendSMS(user.phone, notification.message)
}
if (user.preferences.voice) {
  // await makeVoiceCall(user.phone, notification.message)
}
if (user.preferences.web) {
  // await sendWebPush(user.id, notification.message)
}
```

## Deployment

### Option 1: Traditional Server
1. Deploy backend on any Node.js host (Heroku, AWS EC2, DigitalOcean, Railway, etc.)
2. Build frontend: `cd client && npm run build`
3. Serve `client/dist` via the backend or a CDN

### Option 2: Docker
Create a `Dockerfile` for both `client` and `server`, use Docker Compose to orchestrate.

### Option 3: Serverless
- Backend: AWS Lambda + API Gateway or Vercel serverless functions
- Frontend: Deploy static `client/dist` to Vercel, Netlify, or Cloudflare Pages
- Database: Migrate from JSON to MongoDB Atlas, Supabase, or Firestore

## Future Enhancements

- [ ] User management UI (list all users, edit roles, view user details)
- [ ] Full history page with filters and search
- [ ] Event creation UI for admins
- [ ] Bulk timetable import (CSV/Excel upload)
- [ ] Real-time web socket notifications
- [ ] Calendar view for timetable
- [ ] Mobile app (React Native or PWA)
- [ ] Email templates for SMS notifications
- [ ] Analytics dashboard (attendance, reminder acceptance rates)

## Troubleshooting

**Backend won't start**:
- Check if port 4000 is available: `lsof -i :4000`
- Ensure all dependencies are installed: `cd server && npm install`

**Frontend shows CORS errors**:
- Verify backend is running on `http://localhost:4000`
- Check `server/index.js` CORS config matches your frontend URL

**Reminders not triggering**:
- Ensure timetable entries have `date` = today's date (YYYY-MM-DD format)
- Check `startTime` is within the next 15 minutes
- Look for "Auto reminder generated" logs in the backend terminal

**Tailwind classes not working**:
- Ensure `@tailwindcss/postcss` is installed: `cd client && npm install -D @tailwindcss/postcss`
- Restart the Vite dev server

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

ISC

## Support

For issues, questions, or feature requests, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for educational institutions that value beautiful, functional software.**
