<<<<<<< HEAD
# Healthcare Appointment & Follow-up Manager

A full-stack healthcare appointment management platform with role-based portals for **Patients**, **Doctors**, and **Admins**. Features AI-powered symptom analysis, post-visit summaries, email notifications, Google Calendar integration, and automated medication reminders.

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React 18, TypeScript, Vite, Tailwind CSS        |
| Backend    | Node.js, Express, TypeScript                    |
| Database   | MongoDB with Mongoose ODM                       |
| Auth       | JWT (JSON Web Tokens) with role-based access    |
| LLM        | OpenAI GPT-4o-mini (fallback-safe)              |
| Email      | Nodemailer (SendGrid/Mailgun-compatible)        |
| Calendar   | Google Calendar API with OAuth 2.0              |
| Scheduler  | node-cron for background jobs                    |

## Project Structure

```
healthcare-appointment-manager/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, env config
│   │   ├── controllers/     # Route handlers
│   │   ├── jobs/            # Background job scheduler
│   │   ├── middleware/       # Auth, validation
│   │   ├── models/          # Mongoose schemas
│   │   ├── prompts/         # LLM prompt templates
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic (LLM, Email, Calendar, Slots)
│   │   ├── types/           # TypeScript definitions
│   │   └── app.ts           # Express app entry
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared UI components
│   │   ├── context/         # Auth context provider
│   │   ├── pages/           # Page components by role
│   │   ├── services/        # API client services
│   │   ├── types/           # TypeScript definitions
│   │   ├── App.tsx          # Router setup
│   │   └── main.tsx         # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── README.md
└── package.json             # Root workspace scripts
```

## Setup Guide

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key
- Google Cloud project with Calendar API enabled
- Gmail app password (for emails)

### 1. Clone & Install

```bash
cd healthcare-appointment-manager
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..
```

### 2. Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values:

```bash
cp backend/.env.example backend/.env
```

Key variables:
| Variable | Description |
| -------- | ----------- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `OPENAI_API_KEY` | OpenAI API key for LLM features |
| `EMAIL_USER` / `EMAIL_PASS` | Gmail credentials (app password) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `GOOGLE_REFRESH_TOKEN` | Refresh token for Calendar API |

### 3. Run Development

```bash
npm run dev
```

This starts:
- Backend on `http://localhost:5000`
- Frontend on `http://localhost:5173`

### 4. Seed Admin User

Run the seed script to create the initial admin:

```bash
cd backend && npx ts-node src/scripts/seed.ts
```

Default admin: `admin@healthcare.com` / `admin123`

## API Documentation

### Authentication

| Method | Endpoint           | Description      | Auth Required |
| ------ | ------------------ | ---------------- | ------------- |
| POST   | `/api/auth/register` | Register user    | No            |
| POST   | `/api/auth/login`    | Login            | No            |
| GET    | `/api/auth/me`       | Get current user | Yes           |

### Appointments

| Method | Endpoint                          | Description         | Role    |
| ------ | --------------------------------- | ------------------- | ------- |
| POST   | `/api/appointments`                 | Book appointment    | Patient |
| GET    | `/api/appointments/my`              | List my appointments | Any     |
| GET    | `/api/appointments/:id`             | Get appointment     | Any*    |
| PUT    | `/api/appointments/:id/cancel`      | Cancel appointment  | Any*    |

*Access restricted to the patient, doctor, or admin involved.

### Doctors (Public)

| Method | Endpoint                    | Description           | Auth |
| ------ | --------------------------- | --------------------- | ---- |
| GET    | `/api/doctors`                | List doctors          | No   |
| GET    | `/api/doctors/:id`           | Get doctor profile    | No   |
| GET    | `/api/doctors/specializations` | List specializations  | No   |
| GET    | `/api/doctors/slots/available` | Get available slots | No   |

### Doctors (Protected)

| Method | Endpoint                               | Description             | Role   |
| ------ | -------------------------------------- | ----------------------- | ------ |
| GET    | `/api/doctors/me/profile`               | Get my profile          | Doctor |
| GET    | `/api/doctors/me/appointments`          | Get my appointments     | Doctor |
| POST   | `/api/doctors/appointments/post-visit`  | Submit post-visit notes | Doctor |

### Admin

| Method | Endpoint                     | Description          | Role  |
| ------ | ---------------------------- | -------------------- | ----- |
| GET    | `/api/admin/dashboard/stats`   | Get system stats     | Admin |
| GET    | `/api/admin/doctors`          | List all doctors     | Admin |
| POST   | `/api/admin/doctors`          | Create doctor        | Admin |
| PUT    | `/api/admin/doctors/:id`      | Update doctor        | Admin |
| DELETE | `/api/admin/doctors/:id`      | Delete doctor        | Admin |
| PUT    | `/api/admin/doctors/leave`    | Set doctor leave days| Admin |

### Request/Response Examples

**POST /api/auth/login**
```json
{ "email": "patient@test.com", "password": "password123" }
```
```json
{ "message": "Login successful", "token": "eyJ...", "user": { "id": "...", "name": "John", "role": "patient" } }
```

**POST /api/appointments**
```json
{ "doctorId": "...", "date": "2026-07-15", "startTime": "10:00", "endTime": "10:30", "symptoms": "Persistent headache for 3 days" }
```

**POST /api/doctors/appointments/post-visit**
```json
{ "appointmentId": "...", "notes": "Patient diagnosed with acute sinusitis...", "prescription": { "medications": [{ "name": "Amoxicillin", "dosage": "500mg", "frequency": "3 times daily" }] } }
```

## Database Schema

### User
| Field    | Type   | Description                |
| -------- | ------ | -------------------------- |
| _id      | ObjectId | Primary key                |
| name     | String | Full name                  |
| email    | String | Unique email (indexed)     |
| password | String | BCrypt-hashed (select:false)|
| role     | String | `patient` / `doctor` / `admin` |
| phone    | String | Optional phone number      |
| createdAt| Date   | Auto-managed               |

### DoctorProfile
| Field         | Type     | Description                          |
| ------------- | -------- | ------------------------------------ |
| _id           | ObjectId | Primary key                          |
| userId        | ObjectId | Ref → User (unique)                  |
| specialization| String   | Medical specialization               |
| qualification | String   | Medical qualifications               |
| experience    | Number   | Years of experience                  |
| workingHours  | Object   | Per-day start/end times              |
| slotDuration  | Number   | Minutes per slot (default 30)        |
| leaveDays     | [String] | Array of "YYYY-MM-DD" leave dates   |

### Appointment
| Field              | Type     | Description                       |
| ------------------ | -------- | --------------------------------- |
| _id                | ObjectId | Primary key                       |
| patientId          | ObjectId | Ref → User (patient)              |
| doctorId           | ObjectId | Ref → User (doctor)               |
| doctorProfileId    | ObjectId | Ref → DoctorProfile               |
| date               | String   | "YYYY-MM-DD"                      |
| startTime          | String   | "HH:mm"                           |
| endTime            | String   | "HH:mm"                           |
| status             | String   | scheduled/confirmed/completed/cancelled |
| symptoms           | String   | Patient symptom description       |
| preVisitSummary    | Object   | LLM-generated urgency/complaint/questions |
| postVisitNotes     | String   | Doctor's clinical notes           |
| postVisitSummary   | Object   | LLM-generated patient-friendly summary |
| googleCalendarEventId | String | Calendar event reference          |
| cancellationReason | String   | Reason if cancelled               |

**Compound unique index:** `(doctorId, date, startTime)` — prevents double-booking.

### Notification
| Field         | Type     | Description                     |
| ------------- | -------- | ------------------------------- |
| userId        | ObjectId | Ref → User                      |
| type          | String   | "email"                         |
| channel       | String   | booking_confirmation / reminder / cancellation / leave_notification / medication_reminder |
| status        | String   | pending / sent / failed         |
| retryCount    | Number   | Current retry attempt           |
| maxRetries    | Number   | Max retries (default 3)         |

### MedicationReminder
| Field          | Type     | Description               |
| -------------- | -------- | ------------------------- |
| appointmentId  | ObjectId | Ref → Appointment         |
| patientId      | ObjectId | Ref → User (patient)      |
| medicationName | String   | Drug name                 |
| dosage         | String   | Dosage instruction        |
| frequency      | String   | How often to take         |
| startDate      | Date     | When to start             |
| endDate        | Date     | When to stop              |
| active         | Boolean  | Whether reminder is active|

## LLM Prompts

### Pre-Visit Summary Prompt

```text
Analyse these symptoms and return a JSON object with:
- urgencyLevel: "Low", "Medium", or "High"
- chiefComplaint: brief summary of the main issue
- suggestedQuestions: array of 3 questions the patient should ask the doctor

Symptoms: <symptoms>

Return ONLY valid JSON with these three keys.
```

### Post-Visit Summary Prompt

```text
Convert these clinical notes into a patient-friendly summary. Return a JSON object with:
- diagnosis: simple explanation of the diagnosis
- medicationSchedule: clear medication instructions
- followUpSteps: what the patient should do next

Clinical Notes: <notes>

Return ONLY valid JSON.
```

### LLM Failure Handling

- LLM calls are wrapped in try/catch
- If the LLM fails, the appointment is still created/updated
- A `llmWarning` field is returned in the API response
- The system continues without interruption
- Stored as `success: false` with error message instead of summary data

## Google Calendar Setup

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing

2. **Enable Calendar API**
   - Navigate to APIs & Services → Library
   - Search for "Google Calendar API" and enable

3. **Create OAuth 2.0 Credentials**
   - Go to APIs & Services → Credentials
   - Create OAuth client ID (Desktop application)
   - Note your Client ID and Client Secret

4. **Get Refresh Token**
   - Use the OAuth 2.0 Playground or a script:
     - Set redirect URI: `http://localhost:5000/api/auth/google/callback`
     - Authorize with scopes: `https://www.googleapis.com/auth/calendar`
     - Exchange authorization code for tokens
   - The refresh token does not expire unless revoked

5. **Configure .env**
   ```
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
   GOOGLE_REFRESH_TOKEN=your-refresh-token
   ```

## Seed Script

Create an initial admin user by running:

```bash
cd backend && npx ts-node src/scripts/seed.ts
```

This creates:
- **Admin:** `admin@healthcare.com` / `admin123`
- **Sample Doctor:** `doctor@test.com` / `doctor123`
- **Sample Patient:** `patient@test.com` / `patient123`
- Doctor profile with `Cardiology` specialization and default working hours
- Sample appointments

## Background Jobs

| Job                     | Schedule      | Description                                   |
| ----------------------- | ------------- | --------------------------------------------- |
| Email Retry             | Every 5 min   | Retries failed notifications (up to 3 times)  |
| Appointment Reminder    | Daily at 9 AM | Sends reminder for next day's appointments    |
| Medication Reminder     | 8 AM & 8 PM   | Sends medication reminders based on schedule  |

## Deployment

### Backend (Render/Railway)
1. Push to GitHub
2. Create a new Web Service on Render/Railway
3. Set build command: `cd backend && npm install && npm run build`
4. Set start command: `cd backend && npm start`
5. Add all environment variables from `.env`
6. Deploy

### Frontend (Vercel)
1. Connect GitHub repo to Vercel
2. Set root directory: `frontend`
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable: `VITE_API_URL=<backend-url>`
6. Deploy

---

## System Design Write-Up

### Double-Booking Prevention

Double-booking is prevented at two levels:

1. **Database-Level:** A compound unique index on `(doctorId, date, startTime)` ensures that no two appointments can share the same doctor, date, and start time simultaneously. MongoDB will reject any duplicate insertion with an `E11000` duplicate key error, which the application catches and returns as a `409 Conflict` response.

2. **Application-Level:** Before booking, the `SlotService.isSlotAvailable()` method queries for any existing appointment with matching `doctorId`, `date`, and `startTime` that is in `scheduled` or `confirmed` status. This pre-check runs inside a MongoDB transaction (session) to ensure atomicity.

For simultaneous booking attempts, the transaction ensures that only the first successful write commits; the second attempt hits the unique index conflict and is safely rolled back, returning an error message to the user.

### Doctor Leave Conflict Handling

When an admin marks a doctor on leave for specific dates:

1. The `AdminController.setDoctorLeave()` method first computes the **new** leave days (not already in the existing set).
2. For each new leave date, `handleDoctorLeave()` queries all scheduled/confirmed appointments on that date for the doctor.
3. Each affected appointment is:
   - Status updated to `cancelled` with reason "Doctor on leave"
   - The patient receives an email notification via `generateLeaveNotificationEmail()`
   - The notification is persisted to the `Notification` collection for audit
4. The leave days array on the doctor profile is updated atomically.
5. If Google Calendar events exist, they remain for historical reference but the status change is communicated via email.

### Slot Hold Mechanism

The `holdSlot()` method in `SlotService` provides a temporary hold mechanism:

1. When a patient begins the booking flow, a slot can be held for a configurable duration (default 10 minutes).
2. The hold verifies availability and returns an expiry timestamp.
3. During the hold period, the slot is considered unavailable for other patients.
4. The hold is **optimistic** — if the booking is not completed within the hold window, the slot is released.
5. The final booking still goes through the full availability check in `bookAppointment()` to handle race conditions.

This approach balances UX (preventing conflicting selections during the booking flow) with data integrity (ensuring the final transaction is always validated).

### Notification Failure Handling

Notifications are designed for reliability:

1. **Persistence:** Every notification is saved to the `Notification` collection with a `pending` status before the send attempt.
2. **Retry Logic:** A cron job (`retryFailedNotifications`) runs every 5 minutes, querying for notifications with `status: failed` and `retryCount < maxRetries` (default 3).
3. **Exponential Back-off:** Failed notifications record the error and increment `retryCount`. After reaching `maxRetries`, the notification is permanently marked as `failed` with the last error message preserved.
4. **Graceful Degradation:** Email failures do not block the booking flow. The appointment is created regardless, and the notification is queued for retry.
5. **Audit Trail:** All notifications (sent, failed, retried) remain in the database with timestamps, providing a complete audit trail for troubleshooting.
6. **Fallback:** When email/calendar services are not configured, the system logs a warning and continues without interruption, returning relevant warnings in the API response.
=======
# Healthcare-Appointment-and-Follow-up-Manager
A clinic needs more than basic booking form. Patients want to share symptoms in advance and get reminders, doctors wants quick summary before every visit
>>>>>>> e0bfabc369369ef742a1b8ae80526370a7338ac8
