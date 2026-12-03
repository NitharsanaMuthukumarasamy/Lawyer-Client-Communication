const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'JurisLink_Module_Design.svg');
const svgContent = fs.readFileSync(svgPath, 'utf8');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>System Module Design & Architectural Specification | JurisLink MCA Project</title>
  <style>
    @page {
      size: landscape A3;
      margin: 12mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #ffffff;
      color: #000000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
      margin-bottom: 25px;
    }
    .diagram-container {
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    svg {
      width: 100%;
      height: auto;
      max-height: 94vh;
      display: block;
    }

    /* Academic Specification Styles */
    .spec-page {
      padding: 10px 25px;
    }
    .spec-header {
      border-bottom: 2px solid #000000;
      padding-bottom: 6px;
      margin-bottom: 16px;
    }
    .spec-header h1 {
      font-size: 18px;
      font-weight: 900;
      margin: 0 0 4px 0;
      letter-spacing: 0.5px;
    }
    .spec-header p {
      font-size: 11px;
      font-weight: 600;
      margin: 0;
    }
    .section-title {
      font-size: 13px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin: 16px 0 8px 0;
      padding-bottom: 3px;
      border-bottom: 1.5px solid #000000;
      display: flex;
      justify-content: space-between;
    }
    .mod-spec-card {
      margin-bottom: 16px;
      border: 1.5px solid #000000;
      background: #ffffff;
    }
    .mod-spec-title {
      background: #f1f5f9;
      border-bottom: 1.5px solid #000000;
      padding: 6px 12px;
      font-size: 11.5px;
      font-weight: 800;
      display: flex;
      justify-content: space-between;
    }
    .mod-spec-badge {
      font-size: 10px;
      font-weight: 700;
      border: 1px solid #000000;
      padding: 1px 6px;
      background: #ffffff;
    }
    table.spec-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
    }
    table.spec-table th {
      background: #f8fafc;
      border-bottom: 1.5px solid #000000;
      border-right: 1px solid #cbd5e1;
      padding: 5px 8px;
      text-align: left;
      font-weight: 800;
    }
    table.spec-table td {
      border-bottom: 1px solid #e2e8f0;
      border-right: 1px solid #e2e8f0;
      padding: 4.5px 8px;
      color: #000000;
      vertical-align: top;
    }
    table.spec-table tr:last-child td {
      border-bottom: none;
    }
    table.spec-table td:last-child, table.spec-table th:last-child {
      border-right: none;
    }
    .metric-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      margin-bottom: 14px;
      border: 1.5px solid #000000;
    }
    .metric-table th {
      background: #f1f5f9;
      border-bottom: 1.5px solid #000000;
      border-right: 1px solid #000000;
      padding: 6px 8px;
      text-align: left;
      font-weight: 800;
    }
    .metric-table td {
      border-bottom: 1px solid #cbd5e1;
      border-right: 1px solid #cbd5e1;
      padding: 5px 8px;
    }
    .metric-table tr:last-child td {
      border-bottom: none;
    }
    .metric-table td:last-child, .metric-table th:last-child {
      border-right: none;
    }
    .code-tag {
      font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 9.5px;
      background: #f1f5f9;
      padding: 1px 4px;
      border: 1px solid #cbd5e1;
    }
  </style>
</head>
<body>

  <!-- ==================================================== -->
  <!-- PAGE 1: 3-TIER MODULAR ARCHITECTURE DIAGRAM          -->
  <!-- ==================================================== -->
  <div class="diagram-container page-break">
    ${svgContent}
  </div>

  <!-- ==================================================== -->
  <!-- PAGE 2: PRESENTATION TIER MODULE SPECIFICATIONS      -->
  <!-- ==================================================== -->
  <div class="spec-page page-break">
    <div class="spec-header">
      <h1>JURISLINK &bull; SYSTEM MODULE SPECIFICATION (TIER 1: PRESENTATION)</h1>
      <p>ACADEMIC MODULE DECOMPOSITION &bull; CLIENT-SIDE INTERACTION LAYER (REACT 18 &bull; VITE &bull; TAILWIND CSS)</p>
    </div>

    <div class="section-title">
      <span>Tier 1: Presentation & User Interface Subsystems (Modules M1.0 to M6.0)</span>
      <span>Technology: React 18, React Router v6, Axios, Lucide Icons, Socket.IO Client</span>
    </div>

    <!-- M1.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M1.0: PUBLIC WEBSITE &amp; ADVOCATE DIRECTORY SUBSYSTEM</span>
        <span class="mod-spec-badge">Cohesion: High (Functional) | Coupling: Loose (Data)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 14%;">Component Name</th>
          <th style="width: 22%;">Responsibilities &amp; Views</th>
          <th style="width: 20%;">Inputs &amp; State Triggers</th>
          <th style="width: 22%;">Outputs &amp; Dispatches</th>
          <th style="width: 22%;">Dependencies &amp; Interfaces</th>
        </tr>
        <tr>
          <td><span class="code-tag">M1.1: HomePage</span><br><span class="code-tag">M1.2: BrowseLawyers</span><br><span class="code-tag">M1.3: StaticViews</span></td>
          <td>Renders responsive hero landing page, 8 legal domain category cards, public workflow visualizer, and lawyer search directory with multi-criteria filtration (specialization, experience, location, fee range).</td>
          <td>User search query parameters, specialization filter dropdowns, fee slider adjustments, sorting controls, navigation route changes.</td>
          <td>Rendered DOM view hierarchy, filtered advocate dossier cards, category deep-link redirects, public inquiry modal triggers.</td>
          <td>React Router DOM (<span class="code-tag">&lt;Routes&gt;</span>), Axios GET to <span class="code-tag">/api/lawyers/public</span>, Lucide React Icon library.</td>
        </tr>
      </table>
    </div>

    <!-- M2.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M2.0: AUTHENTICATION &amp; ROLE-BASED ACCESS CONTROL (RBAC) SUBSYSTEM</span>
        <span class="mod-spec-badge">Cohesion: High (Functional) | Coupling: Loose (Token-Based)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 14%;">Component Name</th>
          <th style="width: 22%;">Responsibilities &amp; Views</th>
          <th style="width: 20%;">Inputs &amp; State Triggers</th>
          <th style="width: 22%;">Outputs &amp; Dispatches</th>
          <th style="width: 22%;">Dependencies &amp; Interfaces</th>
        </tr>
        <tr>
          <td><span class="code-tag">M2.1: LoginPage</span><br><span class="code-tag">M2.2: ClientRegister</span><br><span class="code-tag">M2.3: LawyerRegister</span><br><span class="code-tag">M2.4: PrivateRoute</span></td>
          <td>Manages credential entry, multi-step lawyer onboarding with Bar Council registration number validation, JWT session persistence, token renewal, and declarative RBAC route gating.</td>
          <td>User form input (email, password, role credentials, bar council registration ID, fees, location), logout button click, expired token event.</td>
          <td>Encrypted JWT Bearer token stored in localStorage/session, populated <span class="code-tag">AuthContext</span>, role-based dashboard redirects (<span class="code-tag">/client/*</span>, <span class="code-tag">/lawyer/*</span>, <span class="code-tag">/admin/*</span>).</td>
          <td>POST to <span class="code-tag">/api/auth/login</span>, POST to <span class="code-tag">/api/auth/register</span>, React Context API (<span class="code-tag">AuthContext</span>), Axios Interceptors.</td>
        </tr>
      </table>
    </div>

    <!-- M3.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M3.0: CLIENT DASHBOARD &amp; DISPUTE MANAGEMENT SUBSYSTEM</span>
        <span class="mod-spec-badge">Cohesion: High (Sequential) | Coupling: Loose (REST / JSON)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 14%;">Component Name</th>
          <th style="width: 22%;">Responsibilities &amp; Views</th>
          <th style="width: 20%;">Inputs &amp; State Triggers</th>
          <th style="width: 22%;">Outputs &amp; Dispatches</th>
          <th style="width: 22%;">Dependencies &amp; Interfaces</th>
        </tr>
        <tr>
          <td><span class="code-tag">M3.1: SubmitComplaint</span><br><span class="code-tag">M3.2: MyComplaintsList</span><br><span class="code-tag">M3.3: CaseDetailsView</span><br><span class="code-tag">M3.4: LawyerCompareModal</span></td>
          <td>Provides complaint submission wizard with Multer file attachment, tracking table with status tags, lawyer bid comparison matrix, single-lawyer selection lock, and appointment booking trigger.</td>
          <td>Legal category selection, dispute title, narrative description, incident date, uploaded PDFs/images, advocate selection button click, slot picker.</td>
          <td>Multipart/form-data payload dispatch, complaint reference ID display (<span class="code-tag">CMP-XXXX</span>), updated complaint state, confirmed booking token (<span class="code-tag">APT-XXXX</span>).</td>
          <td>POST/GET <span class="code-tag">/api/complaints</span>, POST <span class="code-tag">/api/complaints/:id/select</span>, POST <span class="code-tag">/api/appointments/book</span>, Multer file handler.</td>
        </tr>
      </table>
    </div>

    <!-- M4.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M4.0: LAWYER DESK &amp; CASE EVALUATION SUBSYSTEM</span>
        <span class="mod-spec-badge">Cohesion: High (Functional) | Coupling: Loose (REST / JSON)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 14%;">Component Name</th>
          <th style="width: 22%;">Responsibilities &amp; Views</th>
          <th style="width: 20%;">Inputs &amp; State Triggers</th>
          <th style="width: 22%;">Outputs &amp; Dispatches</th>
          <th style="width: 22%;">Dependencies &amp; Interfaces</th>
        </tr>
        <tr>
          <td><span class="code-tag">M4.1: IncomingRequests</span><br><span class="code-tag">M4.2: CaseEvaluationModal</span><br><span class="code-tag">M4.3: SlotManagerGrid</span><br><span class="code-tag">M4.4: ConsultationRoster</span></td>
          <td>Displays authorized legal complaints matching specialization, provides one-click Accept/Reject case review modal, manages weekly consultation calendar slots, and lists confirmed client bookings.</td>
          <td>Incoming case filter triggers, Accept/Reject button clicks with optional legal remarks, slot creation parameters (date, time range, modality).</td>
          <td>Case evaluation response dispatch, real-time client notification trigger, atomic slot availability calendar updates, consultation status updates.</td>
          <td>GET <span class="code-tag">/api/lawyer/incoming</span>, POST <span class="code-tag">/api/lawyer/respond</span>, POST/GET <span class="code-tag">/api/availability/slots</span>, GET <span class="code-tag">/api/appointments/lawyer</span>.</td>
        </tr>
      </table>
    </div>

    <!-- M5.0 & M6.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M5.0 &amp; M6.0: ADMINISTRATOR DESK &amp; REAL-TIME AI ASSISTANT SUBSYSTEMS</span>
        <span class="mod-spec-badge">Cohesion: High (Functional) | Coupling: Loose (WebSocket / Event Bus)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 14%;">Component Name</th>
          <th style="width: 22%;">Responsibilities &amp; Views</th>
          <th style="width: 20%;">Inputs &amp; State Triggers</th>
          <th style="width: 22%;">Outputs &amp; Dispatches</th>
          <th style="width: 22%;">Dependencies &amp; Interfaces</th>
        </tr>
        <tr>
          <td><span class="code-tag">M5.0: AdminVerification</span><br><span class="code-tag">M6.1: AIChatbotWidget</span><br><span class="code-tag">M6.2: RealtimeToast</span></td>
          <td>Performs Bar Council enrollment audits, user suspension/reactivation, system-wide analytics, floating AI legal consultation assistant, and real-time push notification toaster with unread badges.</td>
          <td>Verification decision clicks, natural language legal inquiries, incoming Socket.IO events (<span class="code-tag">notification:new</span>), notification mark-read clicks.</td>
          <td>Verified lawyer status badges, streaming AI guidance messages, dynamic advocate recommendation cards, real-time audio/visual alert badges.</td>
          <td>PATCH <span class="code-tag">/api/admin/verify-lawyer</span>, POST <span class="code-tag">/api/ai/chat</span>, Socket.IO client room subscription, Axios interceptors.</td>
        </tr>
      </table>
    </div>
  </div>

  <!-- ==================================================== -->
  <!-- PAGE 3: APPLICATION TIER MODULE SPECIFICATIONS       -->
  <!-- ==================================================== -->
  <div class="spec-page page-break">
    <div class="spec-header">
      <h1>JURISLINK &bull; SYSTEM MODULE SPECIFICATION (TIER 2: APPLICATION LOGIC)</h1>
      <p>ACADEMIC MODULE DECOMPOSITION &bull; BACKEND SERVICES &amp; API ENGINES (NODE.JS &bull; EXPRESS.JS &bull; MONGOOSE)</p>
    </div>

    <div class="section-title">
      <span>Tier 2: Application & Business Logic Controllers (Modules M7.0 to M12.0)</span>
      <span>Technology: Node.js, Express.js Router, Bcrypt, JsonWebToken, Multer, Socket.IO, Google GenAI SDK</span>
    </div>

    <!-- M7.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M7.0: AUTHENTICATION &amp; ACCESS CONTROL ENGINE</span>
        <span class="mod-spec-badge">Controller: authController.js | Middleware: authMiddleware.js</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 18%;">Exposed Endpoints</th>
          <th style="width: 24%;">Internal Business Logic &amp; Algorithms</th>
          <th style="width: 20%;">Input Parameters</th>
          <th style="width: 18%;">Output Response</th>
          <th style="width: 20%;">Error Handling &amp; Security</th>
        </tr>
        <tr>
          <td><span class="code-tag">POST /api/auth/register</span><br><span class="code-tag">POST /api/auth/login</span><br><span class="code-tag">GET /api/auth/me</span></td>
          <td>Bcrypt cryptographic salt hashing (10 rounds), HMAC SHA-256 JWT signature generation, role assertion, lawyer profile atomic document initialization with pending verification state.</td>
          <td><span class="code-tag">{ fullName, email, password, role, barRegNumber, specialization, fee }</span></td>
          <td><span class="code-tag">{ success: true, token, user: { id, name, role, isVerified } }</span></td>
          <td>Duplicate email conflict (409), invalid credentials (401), unauthorized role escalation prevention (403), sanitized password exclusion.</td>
        </tr>
      </table>
    </div>

    <!-- M8.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M8.0: COMPLAINT LIFECYCLE &amp; DOCUMENT UPLOAD ENGINE</span>
        <span class="mod-spec-badge">Controller: complaintController.js | Storage: multerConfig.js</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 18%;">Exposed Endpoints</th>
          <th style="width: 24%;">Internal Business Logic &amp; Algorithms</th>
          <th style="width: 20%;">Input Parameters</th>
          <th style="width: 18%;">Output Response</th>
          <th style="width: 20%;">Error Handling &amp; Security</th>
        </tr>
        <tr>
          <td><span class="code-tag">POST /api/complaints</span><br><span class="code-tag">GET /api/complaints/my</span><br><span class="code-tag">GET /api/complaints/:id</span></td>
          <td>Unique alphanumeric tracking reference generator (<span class="code-tag">CMP-YYYYMMDD-XXXX</span>), Multer disk storage pipeline, MIME type whitelist validation, dispute state transition engine.</td>
          <td>Multipart/form-data: <span class="code-tag">{ title, legalCategory, description, state, city, urgency, documents[] }</span></td>
          <td><span class="code-tag">{ success: true, complaintId, referenceId, status: "Submitted" }</span></td>
          <td>File extension whitelist check (.pdf, .jpg, .png only), maximum file size enforcement (10MB limit), unauthenticated access barrier.</td>
        </tr>
      </table>
    </div>

    <!-- M9.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M9.0: CASE EVALUATION &amp; LAWYER SELECTION CONTROLLER</span>
        <span class="mod-spec-badge">Controller: lawyerCaseController.js | Events: notificationService.js</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 18%;">Exposed Endpoints</th>
          <th style="width: 24%;">Internal Business Logic &amp; Algorithms</th>
          <th style="width: 20%;">Input Parameters</th>
          <th style="width: 18%;">Output Response</th>
          <th style="width: 20%;">Error Handling &amp; Security</th>
        </tr>
        <tr>
          <td><span class="code-tag">GET /api/lawyer/incoming</span><br><span class="code-tag">POST /api/lawyer/respond</span><br><span class="code-tag">POST /api/complaints/:id/select</span></td>
          <td>Specialization-based complaint matching, compound uniqueness enforcement (lawyer cannot respond twice to same complaint), atomic single-lawyer exclusive lock, notification dispatch.</td>
          <td><span class="code-tag">{ complaintId, responseStatus: "Accepted"|"Rejected", remarks, lawyerId }</span></td>
          <td><span class="code-tag">{ success: true, caseResponseId, selectionLockId, status }</span></td>
          <td>Unverified lawyer response block (403), double-response conflict (409), unauthorized complaint selection attempt (403).</td>
        </tr>
      </table>
    </div>

    <!-- M10.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M10.0: SLOT ALLOCATION &amp; APPOINTMENT SCHEDULING ENGINE</span>
        <span class="mod-spec-badge">Controller: appointmentController.js | Engine: slotScheduler.js</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 18%;">Exposed Endpoints</th>
          <th style="width: 24%;">Internal Business Logic &amp; Algorithms</th>
          <th style="width: 20%;">Input Parameters</th>
          <th style="width: 18%;">Output Response</th>
          <th style="width: 20%;">Error Handling &amp; Security</th>
        </tr>
        <tr>
          <td><span class="code-tag">POST /api/availability/slots</span><br><span class="code-tag">GET /api/availability/:lawyerId</span><br><span class="code-tag">POST /api/appointments/book</span></td>
          <td>Time-range overlap validation, atomic double-booking lock (<span class="code-tag">isBooked: true</span>), immutable consultation fee snapshotting, booking reference generator (<span class="code-tag">APT-YYYYMMDD-XXXX</span>).</td>
          <td><span class="code-tag">{ date, startTime, endTime, slotId, complaintId, lawyerId, modality }</span></td>
          <td><span class="code-tag">{ success: true, appointment: { referenceId, slotTime, fee, status } }</span></td>
          <td>Slot concurrency race condition prevention (atomic <span class="code-tag">findOneAndUpdate</span>), attempting to book already booked slot (400), past date validation.</td>
        </tr>
      </table>
    </div>

    <!-- M11.0 & M12.0 -->
    <div class="mod-spec-card">
      <div class="mod-spec-title">
        <span>MODULE M11.0 &amp; M12.0: AI LEGAL ENGINE &amp; WEBSOCKET NOTIFICATION DISPATCHER</span>
        <span class="mod-spec-badge">Engine: aiService.js (@google/genai) | Dispatcher: socketServer.js (Socket.IO)</span>
      </div>
      <table class="spec-table">
        <tr>
          <th style="width: 18%;">Exposed Endpoints</th>
          <th style="width: 24%;">Internal Business Logic &amp; Algorithms</th>
          <th style="width: 20%;">Input Parameters</th>
          <th style="width: 18%;">Output Response</th>
          <th style="width: 20%;">Error Handling &amp; Security</th>
        </tr>
        <tr>
          <td><span class="code-tag">POST /api/ai/chat</span><br><span class="code-tag">POST /api/ai/compare-lawyers</span><br><span class="code-tag">Socket: 'notification:new'</span></td>
          <td>System prompt engineering for Indian legal jurisprudence, multi-attribute lawyer scoring algorithm (experience, fee, verified status), deterministic demo fallback engine, private room socket routing.</td>
          <td><span class="code-tag">{ prompt, category, complaintId, candidateLawyerIds[] }</span></td>
          <td><span class="code-tag">{ reply, recommendations: [...], isDemoMode: boolean }</span></td>
          <td>Missing <span class="code-tag">GEMINI_API_KEY</span> fallback to deterministic simulation without crash, rate limit backoff, sanitized socket room authentication.</td>
        </tr>
      </table>
    </div>
  </div>

  <!-- ==================================================== -->
  <!-- PAGE 4: DATA PERSISTENCE & MODULAR QUALITY METRICS   -->
  <!-- ==================================================== -->
  <div class="spec-page page-break">
    <div class="spec-header">
      <h1>JURISLINK &bull; SYSTEM MODULE SPECIFICATION (TIER 3: DATA PERSISTENCE &amp; QUALITY METRICS)</h1>
      <p>ACADEMIC MODULE DECOMPOSITION &bull; DATABASE PERSISTENCE SCHEMAS &amp; ARCHITECTURAL COUPLING/COHESION ANALYSIS</p>
    </div>

    <div class="section-title">
      <span>Tier 3: Persistence Subsystems (Modules M13.0 to M18.0) &amp; Cohesion-Coupling Matrix</span>
      <span>Technology: MongoDB 6+, Mongoose ODM, Local File System, Google Gemini API Endpoint</span>
    </div>

    <!-- M13-M18 Summary Table -->
    <table class="metric-table">
      <thead>
        <tr>
          <th style="width: 12%;">Module ID</th>
          <th style="width: 22%;">Target Storage Repository</th>
          <th style="width: 28%;">Primary Schemas &amp; Field Constraints</th>
          <th style="width: 22%;">Referential Integrity &amp; Indexes</th>
          <th style="width: 16%;">Storage Engine</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>M13.0</strong></td>
          <td>User &amp; Lawyer Profiles</td>
          <td><span class="code-tag">User.js</span> (email, passwordHash, role)<br><span class="code-tag">LawyerProfile.js</span> (barRegNum, exp, fee)</td>
          <td>Unique index on <span class="code-tag">email</span> and <span class="code-tag">barRegNumber</span>; 1:1 user-to-profile foreign key.</td>
          <td>MongoDB BSON Engine</td>
        </tr>
        <tr>
          <td><strong>M14.0</strong></td>
          <td>Complaints &amp; Documents</td>
          <td><span class="code-tag">Complaint.js</span> (refId, title, category, docs[])</td>
          <td>Unique index on <span class="code-tag">referenceId</span>; Compound text index on title &amp; description.</td>
          <td>MongoDB + Multer Disk</td>
        </tr>
        <tr>
          <td><strong>M15.0</strong></td>
          <td>Case Evaluations &amp; Locks</td>
          <td><span class="code-tag">CaseResponse.js</span> (status, remarks)<br><span class="code-tag">LawyerSelection.js</span> (selectedAt, lock)</td>
          <td>Compound unique index on <span class="code-tag">{ complaintId, lawyerId }</span>; 1:1 case selection lock constraint.</td>
          <td>MongoDB BSON Engine</td>
        </tr>
        <tr>
          <td><strong>M16.0</strong></td>
          <td>Slots &amp; Appointments</td>
          <td><span class="code-tag">AvailabilitySlot.js</span> (date, time, isBooked)<br><span class="code-tag">Appointment.js</span> (refId, fee, status)</td>
          <td>Unique index on <span class="code-tag">referenceId</span>; Foreign keys linking client, lawyer, and slot.</td>
          <td>MongoDB BSON Engine</td>
        </tr>
        <tr>
          <td><strong>M17.0</strong></td>
          <td>Auditing &amp; Notifications</td>
          <td><span class="code-tag">Notification.js</span> (title, readStatus)<br><span class="code-tag">AuditLog.js</span> (action, ip, userAgent)</td>
          <td>Index on <span class="code-tag">recipient</span> and <span class="code-tag">createdAt</span>; Append-only audit trail collection.</td>
          <td>MongoDB BSON Engine</td>
        </tr>
        <tr>
          <td><strong>M18.0</strong></td>
          <td>External AI Cloud Service</td>
          <td>Google Gemini API Endpoint (<span class="code-tag">gemini-2.5-flash</span>) via <span class="code-tag">@google/genai</span></td>
          <td>Zero client-side credential exposure; server-side API key proxy with fallback to demo mode.</td>
          <td>External Cloud HTTPS</td>
        </tr>
      </tbody>
    </table>

    <!-- Cohesion and Coupling Analysis -->
    <div class="section-title">
      <span>Architectural Modularity Quality Analysis (MCA Major Project Standard)</span>
      <span>Target Criteria: High Cohesion (&gt;85%) &bull; Loose Coupling (&lt;20%)</span>
    </div>

    <table class="metric-table">
      <thead>
        <tr>
          <th style="width: 14%;">Subsystem / Module</th>
          <th style="width: 16%;">Cohesion Classification</th>
          <th style="width: 25%;">Cohesion Architectural Justification</th>
          <th style="width: 16%;">Coupling Classification</th>
          <th style="width: 29%;">Coupling Architectural Justification</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>M2.0 / M7.0</strong><br>Auth Subsystem</td>
          <td><strong>Functional Cohesion</strong> (Highest Quality)</td>
          <td>Every sub-element in this module executes towards a single, unified purpose: cryptographic user identity verification and credential authorization.</td>
          <td><strong>Loose (Data Coupling)</strong></td>
          <td>Communicates with all other modules exclusively through standardized JSON payloads containing user IDs and unforgeable signed JWT bearer tokens.</td>
        </tr>
        <tr>
          <td><strong>M3.0 / M8.0</strong><br>Complaint Subsystem</td>
          <td><strong>Sequential Cohesion</strong> (High Quality)</td>
          <td>The output of the file validator serves as the direct input to Multer disk persister, which subsequently feeds into the complaint document creator.</td>
          <td><strong>Loose (Data Coupling)</strong></td>
          <td>Exposes clean RESTful endpoints (<span class="code-tag">POST /api/complaints</span>) consuming JSON and multipart data without leaking internal repository state.</td>
        </tr>
        <tr>
          <td><strong>M4.0 / M9.0</strong><br>Case Evaluation Subsystem</td>
          <td><strong>Functional Cohesion</strong> (Highest Quality)</td>
          <td>All procedures are strictly focused on advocate bid evaluation, eligibility checking, conflict mitigation, and selection lock finalization.</td>
          <td><strong>Loose (Event / Message Coupling)</strong></td>
          <td>Interacts with notification and appointment modules through decoupled event emitters and state flags without direct structural dependencies.</td>
        </tr>
        <tr>
          <td><strong>M10.0 / M16.0</strong><br>Scheduling Subsystem</td>
          <td><strong>Sequential &amp; Functional Cohesion</strong></td>
          <td>Slot allocation leads directly into atomic reservation locking, fee snapshotting, and appointment token dispatch in a predictable lifecycle.</td>
          <td><strong>Loose (Data Coupling)</strong></td>
          <td>Encapsulates calendar concurrency logic; external caller components merely receive immutable confirmation tokens (<span class="code-tag">APT-XXXX</span>).</td>
        </tr>
        <tr>
          <td><strong>M11.0 / M18.0</strong><br>AI Legal Subsystem</td>
          <td><strong>Functional Cohesion</strong> (Highest Quality)</td>
          <td>Isolated solely to legal domain categorization, prompt assembly, and scoring analysis. Contains internal deterministic simulator fallback.</td>
          <td><strong>Loose (Service-Oriented Coupling)</strong></td>
          <td>Entire AI integration resides strictly behind a backend API facade; zero external cloud client SDK dependencies in the frontend presentation tier.</td>
        </tr>
        <tr>
          <td><strong>M6.0 / M12.0</strong><br>Real-Time Subsystem</td>
          <td><strong>Communicational Cohesion</strong> (High Quality)</td>
          <td>All notification handlers operate on the same data resource (system events and alert payloads) distributed across targeted user rooms.</td>
          <td><strong>Loose (Publish/Subscribe Coupling)</strong></td>
          <td>WebSocket architecture decouples message publishers from subscribers, preventing blocking operations across the HTTP request lifecycle.</td>
        </tr>
      </tbody>
    </table>
  </div>

</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'export_module_design.html'), htmlContent, 'utf8');
console.log('Successfully generated export_module_design.html');
