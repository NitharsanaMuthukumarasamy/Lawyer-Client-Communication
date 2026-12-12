# JurisLink: AI-Based Lawyer–Client Communication and Consultation Management System

> 🌐 **Live Website:** https://jurislink-lawyer-client.onrender.com  
> 🗄️ **Cloud Database:** MongoDB Atlas (`JurisLinkCluster` &rarr; `lawyer_client_db`)  
> **Academic MCA Major Project**  
> An enterprise-grade, full-stack legal technology platform connecting clients with specialized, Bar-verified legal practitioners. Features AI-grounded lawyer comparison, complaint response workflows, atomic consultation slot booking, real-time notifications, and dedicated role-based portals for **Clients**, **Lawyers**, and **Administrators**.

---

## 🌐 Live Cloud Deployment & Website Links

- **Live Website URL**: https://jurislink-lawyer-client.onrender.com
- **API & Cloud Database Health Check**: https://jurislink-lawyer-client.onrender.com/api/health
- **How to View Stored Cloud Data Regularly**:
  1. Log into [MongoDB Atlas (`cloud.mongodb.com`)](https://cloud.mongodb.com/) &rarr; **JurisLinkCluster &rarr; Browse Collections &rarr; `lawyer_client_db`** to inspect live `users`, `lawyerprofiles`, `complaints`, `caseresponses`, `appointments`, `notifications`, `chatsessions`, and `auditlogs`.
  2. Or sign into the **Administrator Portal** on the live website (`admin@lawyerclient.local` / `Admin@123456`) to monitor users, Bar verifications, complaints, appointments, and audit logs directly.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/NitharsanaMuthukumarasamy/Lawyer-Client-Communication)

### Step 1: Set Up Free Cloud Database (MongoDB Atlas) & View Stored Data Regularly
1. Create a free **M0 Cluster** on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Under **Database Access**, create a database user (save username & password).
3. Under **Network Access**, click **Add IP Address** &rarr; **Allow Access from Anywhere (`0.0.0.0/0`)** so the cloud server can connect.
4. Click **Connect &rarr; Drivers** and copy your connection string:
   ```text
   mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/lawyer_client_db?retryWrites=true&w=majority
   ```
5. **How to see stored data regularly:** Log into [cloud.mongodb.com](https://cloud.mongodb.com/) &rarr; **Database &rarr; Browse Collections** to view live `users`, `lawyerprofiles`, `complaints`, `caseresponses`, `appointments`, `notifications`, `chatsessions`, and `auditlogs` in real time. You can also log into the **Admin Portal** on the live website (`admin@lawyerclient.local` / `Admin@123456`) to view all users, complaints, appointments, and audit logs regularly.

### Step 2: Deploy Full-Stack App on Render (1-Click Blueprint)
1. Click the **Deploy to Render** button above (or go to [dashboard.render.com](https://dashboard.render.com/) &rarr; **New + &rarr; Blueprint** and select `NitharsanaMuthukumarasamy/Lawyer-Client-Communication`).
2. Paste your **MongoDB Atlas** URI into the **`MONGODB_URI`** environment variable.
3. Click **Apply**. Render automatically runs `npm run build` (builds React `client/dist` + installs `server`) and `npm start` (serves both the React website and Express/Socket.IO backend at `https://<your-app>.onrender.com`). On an empty Atlas database, the backend automatically seeds the initial Admin and demo accounts once on first boot.
4. *(Note on uploaded files)*: Free-tier cloud containers use ephemeral local disk for `/uploads`; structured complaint records, user profiles, responses, appointments, and logs persist permanently in MongoDB Atlas.

### Step 3: Link Your Live Website URL to GitHub
1. Open your GitHub repository: `https://github.com/NitharsanaMuthukumarasamy/Lawyer-Client-Communication`.
2. On the top-right **About** panel, click the **⚙️ (Settings gear)** icon.
3. Paste your live Render URL (`https://<your-app>.onrender.com`) into the **Website** field and click **Save changes**. Clicking the repository URL link now opens the live website directly.

---

## 1. Project Overview & Architecture

JurisLink addresses information asymmetry and access barriers in the legal domain by establishing an objective, transparent framework. Clients submit legal grievances privately, receive structured representation proposals from verified advocates in relevant practice areas, compare accepted proposals using a database-grounded AI assistant, and reserve guaranteed consultation slots.

## 2. Key Features by Role

### 1. Client Portal
- **Dashboard Overview**: Metrics tracking total filed complaints, pending reviews, responses received, upcoming consultations, and completed sessions.
- **Private Complaint Submission**: Detailed case filing with practice area selection, urgency level pills, jurisdiction (city/state), incident date, document uploads (PDF, DOCX, PNG up to 5MB), and statutory consent.
- **Reference Tracking**: Auto-generates unique tracking reference IDs (`CMP-YYYYMMDD-XXXX`).
- **Advocate Responses**: Review individual proposals with strategy notes from lawyers who accepted the case.
- **AI Lawyer Comparison**: Database-grounded comparative analysis evaluating specialization match, trial practice years, consultation fees, and jurisdictional proximity with a structured shortlist.
- **Lawyer Selection & Rejection**: Select a preferred counsel (opens slot reservation) or decline candidates (keeping case open for other lawyers).
- **Atomic Slot Booking**: Guarantees zero double booking by using atomic conditional reservation logic.
- **Appointment Management**: View video room credentials, reschedule to alternate slots, cancel with recorded reasons, or mark consultations concluded.
- **AI Triage Chatbot**: Interactive conversational assistant helping clients categorize grievances, assemble evidence, and formulate key questions.
- **Real-Time Notifications**: Instant alert badge and dropdown upon proposal receipts and status changes.

### 2. Lawyer Portal (Chambers)
- **Bar Council Verification Guard**: Enforces mandatory Bar registration number review (`MAH/1042/2010`, `D/741/2008`, etc.). Pending lawyers are prevented from reviewing complaints until administrative approval.
- **Incoming Case Queue**: Filters open complaints matching the advocate's certified specialization and jurisdiction.
- **Accept / Reject Workflow**: Accept case with a strategic case note or decline representation. Compound unique constraints prevent duplicate submissions.
- **Accepted Portfolio**: Monitor cases accepted by the chambers and track client selection decisions.
- **Availability Slot Manager**: Publish calendar windows (date, start time, end time). Open slots are displayed to clients; confirmed slots are locked to prevent accidental deletion.
- **Consultation Schedule**: View confirmed sessions, access virtual meeting rooms, review client notes, and mark consultations as completed.
- **Practice Settings**: Update biography, qualifications, practice areas, consultation fee, and active availability status.

### 3. Administrator Portal
- **Executive Metrics**: Aggregate counts of users, clients, advocates, pending Bar verifications, platform complaints, and appointments.
- **Lawyer Verification**: Review submitted Bar Council enrollment numbers, trial experience, and degrees. One-click **Approve** or **Reject** with recorded justification.
- **Complaints Oversight**: Platform-wide monitor for all filed cases with category and status filters.
- **Appointments Oversight**: Real-time schedule of all consultation bookings, meeting types, and fee settlements.
- **User Governance**: Search user registry and execute account **Suspensions** or **Reactivations** with mandatory administrative reasoning.
- **Security Audit Logs**: Immutable chronological journal recording actors, actions, target entity IDs, and IP addresses.

---

## 3. The 18-Step Complaint-to-Consultation Workflow

1. **Client Registration & Login**: Client authenticates with secure JWT.
2. **Complaint Submission**: Client submits statement of facts, urgency, and optional documents.
3. **Reference Generation**: System assigns `CMP-YYYYMMDD-XXXX` tracking reference.
4. **Advocate Matching**: Backend identifies approved, active lawyers matching specialization/jurisdiction.
5. **Real-Time Notification**: Matching lawyers receive push alerts in their chambers queue.
6. **Advocate Evaluation**: Lawyers inspect the grievance brief and submit **Accept** (with strategy note) or **Reject**.
7. **Response Accounting**: `CaseResponse` is created; duplicate responses are rejected; complaint `responseCount` increments.
8. **Client Alert**: Client receives real-time notification of advocate proposals.
9. **Accepted Candidates Review**: Client views accepted advocate profiles and fee schedules.
10. **AI Grounded Comparison**: Client launches AI comparison; engine evaluates verified DB metrics.
11. **Selection or Rejection**: Client selects a preferred counsel or declines candidates.
12. **Lawyer Notification**: Chosen advocate is notified of selection.
13. **Slot Publishing**: Advocate publishes consultation slots via Availability Manager.
14. **Slot Choice**: Client selects a convenient consultation slot and meeting mode (Video / Phone / In-person).
15. **Atomic Slot Reservation**: Backend executes conditional update (`isBooked: false -> true`) preventing race conditions.
16. **Appointment Confirmation**: Reference ID `APT-YYYYMMDD-XXXX` and meeting credentials generated.
17. **Dashboard Sync**: Both Client and Lawyer dashboards update with confirmed status.
18. **Consultation Lifecycle**: Sessions can be cancelled, rescheduled, or manually marked completed.

---

## 4. Technology Stack & Directory Structure

- **Frontend**: React 18, Vite, Tailwind CSS v3, React Router DOM v6, Axios, Lucide React, Socket.IO Client.
- **Backend**: Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, Multer, Socket.IO, Helmet, Express Rate Limit.
- **Database**: MongoDB (Local instance on `127.0.0.1:27017` or MongoDB Atlas).
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`) with automatic, clearly-labelled rule-based **Demo Mode** fallback.

```
Mini-Project-MCA/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/        # Badge, Modal, LoadingSpinner, EmptyState, ProtectedRoute, Navbar, Footer
│   │   │   └── layout/        # PublicLayout, DashboardLayout
│   │   ├── context/           # AuthContext, NotificationContext, SocketContext
│   │   ├── pages/
│   │   │   ├── public/        # Home, About, HowItWorks, BrowseLawyers, Login, Registers, Contact, etc.
│   │   │   ├── client/        # ClientDashboard, SubmitComplaint, Details, CompareSelect, Appointments, Chatbot
│   │   │   ├── lawyer/        # LawyerDashboard, Incoming, AcceptedCases, Availability, Appointments, Profile
│   │   │   └── admin/         # AdminDashboard, LawyerVerification, Complaints, Appointments, Users, AuditLogs
│   │   ├── services/          # api.js (Axios instance with JWT interceptors)
│   │   ├── App.jsx            # Master routing hierarchy
│   │   ├── main.jsx           # React DOM root
│   │   └── index.css          # Tailwind CSS directives & typography
│   ├── vite.config.js         # Vite config with /api and /uploads proxy to port 5000
│   ├── tailwind.config.js     # Navy & Gold legal theme palette
│   └── package.json
│
├── server/
│   ├── config/                # db.js (Mongoose connection)
│   ├── controllers/           # auth, complaint, lawyer, availability, appointment, ai, notification, admin
│   ├── middleware/            # auth (protect, authorize, requireVerifiedLawyer), upload (Multer), errorHandler
│   ├── models/                # 10 Mongoose models
│   ├── routes/                # Express API routes
│   ├── services/              # aiService (Gemini + Demo), socketService (WebSockets)
│   ├── tests/                 # api.test.js (Jest + Supertest suite)
│   ├── utils/                 # seed.js, auditLogger.js
│   ├── uploads/               # Case attachments storage
│   ├── app.js                 # Express app configuration
│   ├── server.js              # Server entrypoint with HTTP + Socket.IO
│   └── package.json
│
├── package.json               # Root workspace scripts
├── README.md                  # Comprehensive documentation
└── .gitignore
```

---

## 5. Database Schema & Models

| Model | Purpose | Key Attributes & Constraints |
| :--- | :--- | :--- |
| **User** | Authentication & RBAC | `email` (unique), `password` (bcrypt hash), `role` (`client`/`lawyer`/`admin`), `status` (`active`/`suspended`), `suspensionReason` |
| **LawyerProfile** | Bar credentials & practice | `user` (ref), `barRegistrationNumber` (unique), `specialization`, `yearsOfExperience`, `consultationFee`, `location`, `verificationStatus` (`pending`/`approved`/`rejected`) |
| **Complaint** | Client legal grievances | `referenceId` (unique), `client` (ref), `legalCategory`, `description`, `city`, `state`, `urgency`, `status`, `selectedLawyer` (ref), `responseCount` |
| **CaseResponse** | Advocate case evaluations | `complaint` (ref), `lawyer` (ref), `status` (`accepted`/`rejected`), `note`. **Compound unique index on (complaint, lawyer)** |
| **LawyerSelection** | Client counsel selections | `complaint` (ref), `client` (ref), `lawyer` (ref), `status` (`active`/`rejected_by_client`/`superseded`) |
| **AvailabilitySlot** | Consultation calendar | `lawyer` (ref), `date` (YYYY-MM-DD), `startTime`, `endTime`, `isBooked` (boolean), `bookedByAppointment` (ref) |
| **Appointment** | Reserved sessions | `referenceId` (unique), `client` (ref), `lawyer` (ref), `complaint` (ref), `slot` (ref), `meetingType`, `meetingLink`, `status` (`confirmed`/`completed`/`cancelled`/`rescheduled`) |
| **Notification** | Real-time & persistent alerts| `user` (ref), `title`, `message`, `type`, `isRead` (boolean), `data` (metadata object) |
| **ChatSession** | AI triage history | `client` (ref), `complaint` (ref), `messages` array with sender, text, and triage metadata |
| **AuditLog** | Security & administrative trail| `performedBy` (ref), `action`, `targetType`, `targetId`, `details`, `ipAddress` |

---

## 6. Installation & Execution Guide

### Prerequisites
- **Node.js**: v18.0.0 or later (Tested on Node v24)
- **npm**: v9.0.0 or later
- **MongoDB**: Running locally on port `27017` or a MongoDB Atlas URI

### Step 1: Install Dependencies
```bash
# In server directory
cd server
npm install

# In client directory
cd ../client
npm install
```

### Step 2: Configure Environment Variables
Verify or create `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/lawyer_client_db
JWT_SECRET=jurislink_super_secret_jwt_key_2025
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# AI Configuration: Set Gemini key or keep 'demo' for structured demo mode
GEMINI_API_KEY=demo
AI_MODEL=gemini-1.5-flash
```

Verify `client/.env`:
```env
VITE_API_URL=/api
```

### Step 3: Populate Database with Seed Data
Populates the database with realistic approved lawyers, pending lawyers, test clients, active complaints, responses, and calendar slots:
```bash
npm run seed
# or: cd server && npm run seed
```

### Step 4: Run Automated Tests
Execute the 14-point backend integration test suite verifying authorization, duplicate response rejection, atomic slot booking, and Bar verification:
```bash
npm run test:server
# or: cd server && npm test
```

### Step 5: Start Development Servers

**Option A — Run separately in two terminals:**
```bash
# Terminal 1: Start Backend API (Port 5000)
cd server
npm run dev

# Terminal 2: Start Frontend Application (Port 5173)
cd client
npm run dev
```

**Option B — Run from root:**
```bash
# Terminal 1:
npm run server:dev

# Terminal 2:
npm run client
```

Open your browser at: **`http://localhost:5173`**

---

## 7. Pre-Configured Seed Accounts

For instant testing, use the pre-populated credentials (all passwords: see below):

| Portal Role | Email Address | Password | Profile Notes |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@lawyerclient.local` | `Admin@123456` | Master administration, lawyer verification, user governance |
| **Client** | `sunita.client@gmail.com` | `Client@123456` | Has active property dispute with 2 accepted advocate responses |
| **Client** | `amit.client@gmail.com` | `Client@123456` | Has cybercrime refund complaint |
| **Lawyer (Approved)** | `vikram.lawyer@jurislink.legal` | `Lawyer@123456` | Property Disputes Specialist (16 yrs exp, Bar: D/741/2008) |
| **Lawyer (Approved)** | `rajesh.lawyer@jurislink.legal` | `Lawyer@123456` | Criminal Defense Specialist (14 yrs exp, Bar: MAH/1042/2010) |
| **Lawyer (Approved)** | `meera.lawyer@jurislink.legal` | `Lawyer@123456` | Family & Matrimonial Advocate (9 yrs exp, Bar: KAR/589/2015) |
| **Lawyer (Approved)** | `priya.lawyer@jurislink.legal` | `Lawyer@123456` | Cybercrime & IT Law Advocate (7 yrs exp, Bar: MAH/2034/2017) |
| **Lawyer (Pending)** | `rohan.lawyer@jurislink.legal` | `Lawyer@123456` | Consumer Law Advocate awaiting Bar verification by admin |

> 💡 **Quick Login Buttons:** On the Login page (`/login`), click any of the **Quick Fill Demo Credentials** buttons (Client, Lawyer, Admin) to instantly test any role without manual typing.

---

## 8. AI Integration & Safe Fallback Mode

1. **Live Gemini Integration**: When `GEMINI_API_KEY` is provided in `server/.env`, JurisLink communicates securely with Google Gemini (`gemini-1.5-flash`) via the backend only. System prompts enforce strict legal boundaries (informational only, no promise of case outcome, no invented facts).
2. **Clearly-Labelled Demo Mode**: When `GEMINI_API_KEY=demo` or omitted, the application runs in a clearly marked **Demo Simulation Mode**. It does not fake external AI; it evaluates the actual database attributes of the candidates (specialization alignment, experience, fee comparison, and jurisdiction match) and presents a transparent, structured analysis.

---

## 9. Automated Test Verification Results

All 14 integration test suites executed successfully against MongoDB:

```
PASS server/tests/api.test.js
  1. Authentication & Role-Based Access Control
    ✓ should reject unauthenticated access to protected client routes (13 ms)
    ✓ should prevent clients from accessing lawyer incoming complaints (13 ms)
    ✓ should prevent non-admins from accessing admin dashboard (13 ms)
    ✓ should allow admin to access dashboard metrics (97 ms)
  2. Lawyer Registration & Pending Verification Workflow
    ✓ should register a new lawyer with pending verification status (103 ms)
    ✓ should prevent pending lawyer from responding to client complaints (13 ms)
    ✓ should allow admin to approve lawyer verification (35 ms)
  3. Complaint Lifecycle & Lawyer Responses
    ✓ should allow client to submit a new complaint with generated referenceId (54 ms)
    ✓ should allow verified lawyer to accept the complaint (49 ms)
    ✓ should PREVENT duplicate response from the same lawyer to the same complaint (19 ms)
  4. AI Lawyer Comparison & Grounded Selection
    ✓ should compare accepted lawyers using database-grounded records (48 ms)
    ✓ should allow client to select the accepted lawyer (41 ms)
  5. Appointment Booking & Double-Booking Prevention
    ✓ should atomically book an available slot (68 ms)
    ✓ should REJECT concurrent/subsequent booking attempts for the already booked slot (26 ms)

Test Suites: 1 passed, 1 total
Tests:       14 passed, 14 total
```

---

## 10. Statutory & Ethical Compliance

JurisLink complies with **Rule 36 of the Bar Council of India Rules**:
- Advocates do not advertise or solicit work; clients submit complaints voluntarily.
- No public star ratings, win percentages, or promotional reviews are displayed.
- Profile details are restricted to factual Bar enrollment numbers, degrees, and certified practice locations.
- All consultation bookings represent independent professional engagements.

---

## 11. Troubleshooting & FAQ

1. **MongoDB Connection Fails:** Ensure MongoDB is running locally (`net start MongoDB` on Windows) or update `MONGODB_URI` in `server/.env`.
2. **File Upload Limit Exceeded:** The system restricts uploads to 5 files per complaint and 5MB per file (PDF, DOCX, JPG, PNG).
3. **Double Booking Error (HTTP 409):** If two clients attempt to book the same slot simultaneously, the atomic lock grants the reservation to the first client and safely returns HTTP 409 Conflict to the other.

---

*Engineered with precision for Master of Computer Applications (MCA) Project Evaluation.*
