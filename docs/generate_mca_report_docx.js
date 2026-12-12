const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  ImageRun,
  PageBreak,
  Header,
  Footer,
  PageNumber,
} = require(path.resolve(__dirname, '../node_modules/docx'));

// Borders
const borderThin = {
  top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
};

const borderHeader = {
  top: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
  bottom: { style: BorderStyle.SINGLE, size: 8, color: '0F172A' },
  left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
};

const borderAccentBox = {
  top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
  left: { style: BorderStyle.SINGLE, size: 18, color: '0F172A' },
  right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
};

// Helpers
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function titleText(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 140 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 40, // 20pt
        font: 'Segoe UI',
        color: '0F172A',
      }),
    ],
  });
}

function subtitleText(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 200 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 24, // 12pt
        font: 'Segoe UI',
        color: '475569',
      }),
    ],
  });
}

function chapterHeading(num, title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 120 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 10, color: '0F172A' },
    },
    children: [
      new TextRun({
        text: `${num}. ${title.toUpperCase()}`,
        bold: true,
        size: 28, // 14pt
        font: 'Segoe UI',
        color: '0F172A',
      }),
    ],
  });
}

function subHeading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 23, // 11.5pt
        font: 'Segoe UI',
        color: '1E293B',
      }),
    ],
  });
}

function subSubHeading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 160, after: 60 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 21, // 10.5pt
        font: 'Segoe UI',
        color: '334155',
      }),
    ],
  });
}

function para(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix + ' ',
        bold: true,
        size: 21, // 10.5pt
        font: 'Segoe UI',
        color: '0F172A',
      })
    );
  }
  children.push(
    new TextRun({
      text,
      size: 21,
      font: 'Segoe UI',
      color: '1E293B',
    })
  );
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 70, after: 90, line: 276 },
    children,
  });
}

function bullet(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix + ' ',
        bold: true,
        size: 21,
        font: 'Segoe UI',
        color: '0F172A',
      })
    );
  }
  children.push(
    new TextRun({
      text,
      size: 21,
      font: 'Segoe UI',
      color: '1E293B',
    })
  );
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 50, line: 260 },
    children,
  });
}

function codeBlock(lines) {
  const paras = lines.map(
    (line) =>
      new Paragraph({
        spacing: { before: 15, after: 15 },
        children: [
          new TextRun({
            text: line,
            font: 'Consolas',
            size: 17, // 8.5pt
            color: '0F172A',
          }),
        ],
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            children: paras,
            borders: borderAccentBox,
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 160, right: 140 },
          }),
        ],
      }),
    ],
  });
}

function dataTable(headers, rowsData, colWidths = []) {
  const headerCells = headers.map(
    (h, i) =>
      new TableCell({
        width: colWidths[i]
          ? { size: colWidths[i], type: WidthType.PERCENTAGE }
          : undefined,
        shading: { fill: '0F172A', type: ShadingType.CLEAR },
        borders: borderHeader,
        margins: { top: 90, bottom: 90, left: 100, right: 100 },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: h,
                bold: true,
                size: 19, // 9.5pt
                font: 'Segoe UI',
                color: 'FFFFFF',
              }),
            ],
          }),
        ],
      })
  );

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: headerCells,
    }),
  ];

  rowsData.forEach((row, rIdx) => {
    const bgColor = rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
    const cells = row.map(
      (cellText, i) =>
        new TableCell({
          width: colWidths[i]
            ? { size: colWidths[i], type: WidthType.PERCENTAGE }
            : undefined,
          borders: borderThin,
          shading: { fill: bgColor, type: ShadingType.CLEAR },
          margins: { top: 70, bottom: 70, left: 100, right: 100 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cellText,
                  size: 18, // 9pt
                  font: 'Segoe UI',
                  color: '1E293B',
                }),
              ],
            }),
          ],
        })
    );
    tableRows.push(new TableRow({ children: cells }));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

function embeddedImage(fileName, widthPx, heightPx, caption) {
  const imgPath = path.join(__dirname, fileName);
  const imgBuffer = fs.readFileSync(imgPath);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 140, after: 80 },
      children: [
        new ImageRun({
          type: 'png',
          data: imgBuffer,
          transformation: {
            width: widthPx,
            height: heightPx,
          },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 160 },
      children: [
        new TextRun({
          text: caption,
          italics: true,
          bold: true,
          size: 18,
          font: 'Segoe UI',
          color: '475569',
        }),
      ],
    }),
  ];
}

// Build Document Content
const children = [
  // ================= COVER / HEADER BLOCK =================
  titleText('JURISLINK'),
  subtitleText(
    'AI-Based Lawyer–Client Communication and Consultation Management System'
  ),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 40, after: 180 },
    children: [
      new TextRun({
        text: 'MASTER OF COMPUTER APPLICATIONS (MCA) ACADEMIC PROJECT REPORT',
        bold: true,
        size: 20,
        font: 'Segoe UI',
        color: '0F172A',
      }),
    ],
  }),
  dataTable(
    ['Project Attribute', 'Specification'],
    [
      ['Project Title', 'JurisLink: AI-Based Lawyer–Client Communication and Consultation Management System'],
      ['Technology Stack', 'MERN Stack (MongoDB, Express.js, React.js 18, Node.js) + Socket.IO + Google Gemini AI'],
      ['User Roles', 'Client (Citizen), Lawyer (Bar-Verified Advocate), Administrator'],
      ['Communication Channels', 'REST APIs (HTTPS/JSON), Real-Time Socket.IO Alerts, WhatsApp Video Call (9361115086)'],
      ['Document Scope', 'Abstract, Introduction, Literature Review, Methodology, Requirements, Diagrams, Backend Tables & Connection, Conclusion & References'],
    ],
    [30, 70]
  ),
  new Paragraph({ spacing: { before: 100, after: 120 } }),

  // ================= 1. ABSTRACT =================
  chapterHeading('1', 'Abstract'),
  para(
    'Access to timely, trustworthy legal guidance remains a major challenge for citizens due to fragmented lawyer discovery, lack of verified advocate credentials, absence of structured case triage, and inefficient appointment scheduling. Traditional offline legal consultation requires physical visits and repeated follow-ups without an organized mechanism for clients to compare legal specialists or receive preliminary guidance before committing to representation.'
  ),
  para(
    'JurisLink is a centralized, full-stack web platform engineered on the MERN stack (MongoDB, Express.js, React.js, Node.js) with real-time WebSocket notifications (Socket.IO) and backend-driven Generative AI integration (Google Gemini 1.5 Flash with a deterministic grounded fallback mode). The platform serves three strictly segregated user roles: Clients, Lawyers, and Administrators. Clients can register securely, chat with an AI legal triage assistant, submit structured legal complaints with supporting evidence documents (PDF, DOC, DOCX, JPG, PNG via Multer), receive case evaluations from Bar-verified lawyers, run an AI-powered multi-attribute advocate comparison grounded strictly on database records, lock in a chosen lawyer, and book consultation slots atomically to prevent double-booking.'
  ),
  para(
    'Lawyers undergo mandatory Bar Council registration verification by platform Administrators before gaining access to incoming complaints matching their specialization and state jurisdiction. Confirmed video consultations seamlessly integrate with WhatsApp Video Call (9361115086), while Socket.IO delivers instant alerts to private user rooms. Every administrative, case evaluation, selection, and booking action is recorded in an immutable security audit log, producing a transparent, production-oriented digital legal consultancy platform.'
  ),

  // ================= 2. INTRODUCTION =================
  chapterHeading('2', 'Introduction'),
  subHeading('2.1 Background and Motivation'),
  para(
    'Modern citizens frequently encounter legal disputes involving property boundaries, employment termination, cybercrime fraud, consumer deficiencies, family law matters, and business contracts. However, most individuals do not know which legal category governs their dispute, what supporting evidence is required, or how to verify whether an advocate holds an active State Bar Council registration. Simultaneously, qualified practicing lawyers face difficulties finding genuine, pre-structured case briefs within their specific legal domain.'
  ),
  subHeading('2.2 Problem Statement'),
  bullet('Clients lack preliminary guidance to identify the relevant legal domain and required supporting documents before approaching a lawyer.', 'Lack of Legal Triage:'),
  bullet('Unverified public listings expose citizens to unvetted practitioners without administrative credential auditing.', 'Credential Verification Gap:'),
  bullet('Standard directories only list static phone numbers without allowing clients to submit a formal brief and compare proposals from multiple interested advocates.', 'No Multi-Lawyer Proposal Evaluation:'),
  bullet('Concurrent booking requests can lead to double-booked appointment slots if reservation is not handled atomically at the database level.', 'Scheduling Conflicts:'),
  bullet('Clients and lawyers lack instant real-time updates when complaints are accepted, advocates are selected, or consultations are scheduled.', 'Delayed Communication:'),

  subHeading('2.3 Objectives of the Project'),
  bullet('Design and develop a responsive, role-based web application supporting Client, Lawyer, and Administrator workflows.', 'Unified Platform:'),
  bullet('Implement secure authentication using 10-round Bcrypt password hashing, HMAC SHA-256 JWT tokens, and Express RBAC middleware.', 'Role-Based Security:'),
  bullet('Enable clients to upload supporting case files securely via Multer and let verified lawyers view and download them on their incoming complaints dashboard.', 'Evidence-Backed Complaints:'),
  bullet('Provide a backend-only AI Legal Assistant and DB-grounded Lawyer Comparison Engine powered by Google Gemini 1.5 Flash with a clearly labelled Demo Mode fallback.', 'AI Assistance Without Hallucinations:'),
  bullet('Prevent double-booking using MongoDB atomic conditional updates (findOneAndUpdate) and integrate WhatsApp Video Call (9361115086) for video consultations.', 'Atomic Booking & Video Consultation:'),

  // ================= 3. LITERATURE REVIEW =================
  chapterHeading('3', 'Literature Review'),
  para(
    'A structured review of existing legal technology platforms, academic e-governance portals, and AI legal assistant studies was conducted to establish design benchmarks and identify functional gaps addressed by JurisLink.'
  ),
  subHeading('3.1 Analysis of Existing Systems & Studies'),
  bullet(
    'Online lawyer directories (e.g., Vakilsearch, LawRato, Justdial Legal) primarily act as static lead-generation catalogs. Clients can browse profiles and call numbers directly, but these platforms lack a structured case-brief submission flow where multiple Bar-verified advocates review supporting documents and submit formal case-acceptance proposals.',
    '1. Traditional Online Legal Directories:'
  ),
  bullet(
    'Government portals such as India’s e-Courts Services and NALSA Tele-Law provide case status lookups and free legal aid scheduling through Common Service Centres. While highly impactful for public courts, they do not offer private multi-advocate comparison, AI-assisted dispute categorization, or self-service slot reservation.',
    '2. Public E-Governance Legal Portals:'
  ),
  bullet(
    'Recent academic research on Large Language Models (LLMs) in legal informatics highlights the risk of "hallucination"—where standalone chatbots invent fake case citations, success percentages, or advocate credentials. Research recommends Retrieval/Database-Grounded Prompting, where the LLM receives verified structured JSON records from the application database and is constrained against fabricating metrics.',
    '3. AI Legal Chatbots & Grounding Research:'
  ),
  bullet(
    'Modern appointment-booking systems rely on optimistic or atomic database locks rather than application-level read-then-write checks to prevent race conditions when two users attempt to reserve the exact same consultation slot concurrently.',
    '4. Concurrent Scheduling Systems:'
  ),

  subHeading('3.2 Comparative Gap Analysis'),
  dataTable(
    ['Evaluation Criteria', 'Traditional Offline Process', 'Existing Legal Directories', 'JurisLink (Proposed System)'],
    [
      ['Bar Credential Verification', 'Manual / Unverified by citizen', 'Basic listing only', 'Mandatory Admin Bar Audit before case access'],
      ['Complaint & Document Intake', 'Physical paper files', 'Plain contact form / phone call', 'Structured brief + up to 5 uploaded files (Multer)'],
      ['Lawyer Proposal & Selection', 'Individual chamber visits', 'Directory call only', 'Multiple lawyers review & bid; client selects 1 lock'],
      ['AI Assistance', 'None', 'Generic FAQ bots', 'Backend Gemini AI + DB-grounded lawyer comparison'],
      ['Slot Double-Booking Protection', 'Manual diary errors', 'No live calendar', 'Atomic MongoDB lock (isBooked: false -> true)'],
      ['Real-Time Alerts & Video Call', 'Phone follow-ups', 'Email/SMS delays', 'Socket.IO push alerts + WhatsApp Video Call (9361115086)'],
    ],
    [22, 24, 24, 30]
  ),

  // ================= 4. METHODOLOGY =================
  chapterHeading('4', 'Methodology'),
  para(
    'JurisLink was developed using an Iterative Agile Software Development Life Cycle (SDLC) methodology organized into five systematic engineering phases, ensuring modular code quality, database integrity, and end-to-end testability.'
  ),
  subHeading('4.1 Phase-Wise Development Methodology'),
  bullet('Identified the three actor roles (Client, Lawyer, Administrator), drafted functional specifications for complaint lifecycle states (submitted, responses_pending, lawyer_selected, in_consultation, closed), and established security constraints.', 'Phase 1 — Requirement Analysis & RBAC Modeling:'),
  bullet('Designed 10 normalized MongoDB collections using Mongoose ODM with foreign ObjectId references, unique compound indexes (e.g., preventing duplicate CaseResponses per lawyer/complaint), and pre-save bcrypt password hooks.', 'Phase 2 — Database Schema & Integrity Design:'),
  bullet('Built the Node.js + Express REST API server featuring JWT authentication, role-based middleware, Multer file upload validation, atomic slot locking, Socket.IO real-time room emitters, and WhatsApp video link generation.', 'Phase 3 — Backend API & Services Engineering:'),
  bullet('Implemented the backend-only AI engine (server/services/aiService.js) integrating Google Gemini 1.5 Flash over Node HTTPS with strict legal disclaimers, plus a deterministic rule-based fallback mode when no API key is set.', 'Phase 4 — Grounded AI Integration & Fallback:'),
  bullet('Developed the responsive React 18 + Tailwind CSS frontend using Vite, Axios request interceptors, SocketContext real-time listeners, and protected dashboard routes tailored for each user role.', 'Phase 5 — Frontend SPA & Integration Verification:'),

  subHeading('4.2 Key Algorithmic Mechanisms Used'),
  bullet('CaseResponse uses a unique compound index { complaint: 1, lawyer: 1 } ensuring a lawyer can respond only once per complaint.', 'Duplicate Response Prevention:'),
  bullet('Appointment booking runs AvailabilitySlot.findOneAndUpdate({ _id: slotId, lawyer: lawyerId, isBooked: false }, { isBooked: true }, { new: true }), making concurrent double-booking mathematically impossible.', 'Atomic Slot Locking:'),
  bullet('When comparing accepted lawyers, the system computes a deterministic ranking score from specialization match (40 pts), trial experience (up to 30 pts), city/state proximity (15 pts), and Bar verification status (15 pts), feeding strictly verified database JSON into the AI prompt.', 'Database-Grounded AI Scoring:'),

  // ================= 5. SOFTWARE REQUIREMENTS =================
  chapterHeading('5', 'Software Requirements'),
  para(
    'The following software tools, frameworks, runtime environments, and libraries are required to develop, build, and execute the JurisLink full-stack platform:'
  ),
  dataTable(
    ['Category', 'Software / Library', 'Version / Specification', 'Purpose in Project'],
    [
      ['Operating System', 'Windows 10/11, Linux, or macOS', '64-bit OS', 'Host OS for development and execution'],
      ['Frontend Framework', 'React.js + Vite', 'React v18.3.1, Vite v5.4.x', 'Component-based SPA UI & fast ESM bundling'],
      ['Styling & Icons', 'Tailwind CSS + Lucide React', 'Tailwind v3.4.17, Lucide v1.16', 'Responsive utility-first styling & vector icons'],
      ['Routing & Forms', 'React Router DOM + React Hook Form', 'Router v6.29.0, RHF v7.54.2', 'Role-protected SPA routing & form handling'],
      ['HTTP & WebSocket Client', 'Axios + Socket.IO Client', 'Axios v1.8.2, Socket.IO v4.8.1', 'REST API calls with JWT interceptors & live alerts'],
      ['Backend Runtime', 'Node.js & Express.js', 'Node v20+ / v24, Express v4.21.2', 'Event-driven server & RESTful API routing'],
      ['Database & ODM', 'MongoDB + Mongoose', 'MongoDB v6.0+, Mongoose v8.13.0', 'NoSQL document storage & schema validation'],
      ['Security Middleware', 'JWT, Bcryptjs, Helmet, CORS, Rate Limit', 'JWT v9.0.2, Bcryptjs v3.0.3', 'Authentication, password hashing & HTTP protection'],
      ['File Upload Engine', 'Multer', 'v1.4.5-lts.1', 'Multipart evidence upload validation (5MB limit)'],
      ['AI & Video Call', 'Google Gemini API + WhatsApp', 'gemini-1.5-flash + wa.me/919361115086', 'Legal triage, lawyer comparison & video meetings'],
      ['Testing & IDE', 'Jest + Supertest + VS Code / Antigravity', 'Jest v29.7.0, Supertest v7.0.0', 'Automated API integration tests & code editing'],
    ],
    [20, 26, 22, 32]
  ),

  // ================= 6. HARDWARE REQUIREMENTS =================
  chapterHeading('6', 'Hardware Requirements'),
  para(
    'JurisLink is designed as a lightweight web application with minimal client hardware overhead, while supporting concurrent API requests, file uploads, and database indexing on the server.'
  ),
  subHeading('6.1 Developer / Server Machine Requirements'),
  dataTable(
    ['Hardware Component', 'Minimum Specification', 'Recommended Specification'],
    [
      ['Processor (CPU)', 'Intel Core i3 (8th Gen) / AMD Ryzen 3 (Quad-Core)', 'Intel Core i5 / i7 (11th Gen+) or AMD Ryzen 5+'],
      ['Memory (RAM)', '8 GB DDR4 RAM', '16 GB DDR4/DDR5 RAM (for IDE + Vite + Node + MongoDB)'],
      ['Storage (Disk)', '20 GB free HDD/SSD space', '50 GB+ NVMe SSD (fast MongoDB & upload I/O)'],
      ['Network Interface', 'Broadband Internet connection (10 Mbps)', 'High-speed Wi-Fi / Ethernet (50+ Mbps) for Gemini API & WhatsApp'],
      ['Display Resolution', '1366 x 768 pixels', '1920 x 1080 (Full HD) or higher'],
    ],
    [26, 37, 37]
  ),
  new Paragraph({ spacing: { before: 80, after: 40 } }),
  subHeading('6.2 End-User (Client / Lawyer / Admin) Requirements'),
  dataTable(
    ['Hardware Component', 'Minimum Requirement'],
    [
      ['Device Type', 'Desktop PC, Laptop, Tablet, or Smartphone'],
      ['Processor & RAM', 'Dual-Core 1.5 GHz+ Processor, 2 GB+ RAM'],
      ['Browser Support', 'Google Chrome 100+, Microsoft Edge, Mozilla Firefox, or Safari'],
      ['Peripherals (for Video Consult)', 'Webcam, Microphone, Speakers/Headset, and WhatsApp Desktop/Mobile App'],
    ],
    [32, 68]
  ),

  // ================= 7. SYSTEM FLOW DIAGRAM =================
  pageBreak(),
  chapterHeading('7', 'System Flow Diagram'),
  para(
    'The System Flow Diagram illustrates the end-to-end operational lifecycle across all four system lanes: Client Portal, Backend/AI/Socket.IO Engine, Lawyer Portal, and Admin/MongoDB Storage.'
  ),
  ...embeddedImage(
    'JurisLink_System_Flow_Diagram.png',
    590,
    455,
    'Figure 7.1: JurisLink End-to-End System Flow Diagram (Registration to Video Consultation & Completion)'
  ),
  subHeading('7.1 Step-by-Step Flow Explanation'),
  bullet('Clients and lawyers register through role-specific forms. Passwords are salted and hashed with Bcrypt (10 rounds). Lawyers submit Bar Registration Numbers and enter "pending" verification.', 'Steps 1–2 (Registration & Onboarding):'),
  bullet('Administrators review Bar credentials in the Admin Dashboard and approve eligible lawyers, logging an audit event.', 'Step 3 (Bar Verification):'),
  bullet('Authenticated clients file complaints with title, category, description, location, urgency, and up to 5 supporting evidence files saved via Multer to /uploads with a unique CMP-YYYYMMDD-XXXX ID.', 'Steps 4–5 (Complaint Filing & Multer):'),
  bullet('Socket.IO alerts verified lawyers matching the specialization. Lawyers inspect the brief and view/download uploaded client documents in Incoming Client Complaints, then Accept (with strategy note) or Reject.', 'Step 6 (Lawyer Evaluation):'),
  bullet('Clients consult the AI Legal Assistant and compare accepted advocates side-by-side via the DB-grounded AI comparison engine, then lock one preferred advocate in lawyerselections.', 'Steps 7–9 (AI Triage, Compare & Select):'),
  bullet('Lawyers publish open availability slots. Clients pick a slot and consultation mode (Video, Phone, or In-Person). The backend executes an atomic slot reservation (APT-YYYYMMDD-XXXX).', 'Steps 10–12 (Atomic Slot Booking):'),
  bullet('When Video mode is chosen, clients and lawyers launch a direct WhatsApp Video Call to 9361115086 (https://wa.me/919361115086). Afterward, the lawyer marks the consultation completed.', 'Steps 13–14 (WhatsApp Video Call & Completion):'),

  // ================= 8. SYSTEM ARCHITECTURE DIAGRAM =================
  pageBreak(),
  chapterHeading('8', 'System Architecture Diagram'),
  para(
    'JurisLink implements a clean 3-Tier Client-Server Architecture that separates user interface rendering, business logic & security enforcement, and data persistence & external cloud integrations.'
  ),
  ...embeddedImage(
    'JurisLink_System_Architecture_Diagram.png',
    590,
    430,
    'Figure 8.1: JurisLink 3-Tier Software System Architecture Diagram'
  ),
  subHeading('8.1 Architectural Layers Breakdown'),
  bullet(
    'Built with React 18, Vite, and Tailwind CSS. Divided into Public Portal, Client Dashboard, Lawyer Dashboard, Admin Dashboard, and shared Client Services (Axios JWT interceptors, AuthContext, SocketContext, and NotificationContext).',
    'Tier 1 — Presentation Layer (Frontend SPA):'
  ),
  bullet(
    'Powered by Node.js and Express.js, protected by Helmet security headers, CORS policy, express-rate-limit, JWT authentication middleware, and RBAC role guards. Houses controllers for Auth, Complaints/Multer uploads, Lawyer Evaluation, Availability, Atomic Appointments, AI Service, Socket.IO real-time rooms, Admin Oversight, and Audit Logging.',
    'Tier 2 — Application & Business Logic Layer (REST & WebSocket Server):'
  ),
  bullet(
    'Comprises MongoDB (10 collections managed via Mongoose ODM with compound indexes), local disk file storage (/uploads served statically via Express), Google Gemini API (gemini-1.5-flash over HTTPS with deterministic Demo Mode failover), and WhatsApp Click-to-Call integration (9361115086).',
    'Tier 3 — Data Persistence & External Cloud Services Layer:'
  ),

  // ================= 9. BACKEND TABLE =================
  pageBreak(),
  chapterHeading('9', 'Backend Table (Database Schema Design)'),
  para(
    'The MongoDB database (lawyer_client_db) consists of 10 structured Mongoose collections enforcing referential integrity, unique constraints, and performance indexes.'
  ),
  ...embeddedImage(
    'JurisLink_Table_Design.png',
    585,
    454,
    'Figure 9.1: JurisLink Backend Relational Table Schema & Foreign Key Diagram'
  ),
  subHeading('9.1 Summary of All 10 MongoDB Collections'),
  dataTable(
    ['Collection Name', 'Mongoose Model', 'Primary & Unique Keys', 'Foreign References', 'Core Fields & Purpose'],
    [
      ['users', 'User.js', '_id (PK), email (Unique)', 'None (Root Identity)', 'name, email, phone, password (bcrypt), role (client/lawyer/admin), status (active/suspended), suspensionReason'],
      ['lawyerprofiles', 'LawyerProfile.js', '_id (PK), user (Unique), barRegistrationNumber (Unique)', 'user -> User, verifiedBy -> User', 'qualifications, specialization, yearsOfExperience, location {city, state}, consultationFee, bio, verificationStatus, isAvailable'],
      ['complaints', 'Complaint.js', '_id (PK), referenceId (Unique, CMP-*)', 'client -> User, selectedLawyer -> LawyerProfile', 'title, legalCategory, description, city, state, urgency, incidentDate, supportingDocuments[], status, responseCount'],
      ['caseresponses', 'CaseResponse.js', '_id (PK), {complaint, lawyer} (Compound Unique)', 'complaint -> Complaint, lawyer -> LawyerProfile', 'status (accepted/rejected), note, respondedAt (prevents duplicate lawyer replies)'],
      ['lawyerselections', 'LawyerSelection.js', '_id (PK)', 'complaint -> Complaint, client -> User, lawyer -> LawyerProfile', 'status (active/rejected_by_client/superseded), selectedAt, rejectionReason'],
      ['availabilityslots', 'AvailabilitySlot.js', '_id (PK), {lawyer, date, isBooked} index', 'lawyer -> LawyerProfile, bookedByAppointment -> Appointment', 'date (YYYY-MM-DD), startTime, endTime, isBooked (atomic lock flag)'],
      ['appointments', 'Appointment.js', '_id (PK), referenceId (Unique, APT-*)', 'client -> User, lawyer -> LawyerProfile, complaint -> Complaint, slot -> AvailabilitySlot', 'appointmentDate, startTime, endTime, consultationFee, status, meetingType (video/in_person/phone), meetingLink, notes'],
      ['notifications', 'Notification.js', '_id (PK), {user, createdAt} index', 'user -> User', 'title, message, type (complaint_new, lawyer_accepted, appointment_booked, etc.), isRead, data'],
      ['auditlogs', 'AuditLog.js', '_id (PK), {createdAt} index', 'performedBy -> User', 'action, targetType, targetId, details (Mixed JSON), ipAddress (security audit trail)'],
      ['chatsessions', 'ChatSession.js', '_id (PK)', 'client -> User, complaint -> Complaint', 'title, messages[{sender, text, metadata, timestamp}] (AI conversation history)'],
    ],
    [15, 14, 19, 20, 32]
  ),

  new Paragraph({ spacing: { before: 100, after: 40 } }),
  subHeading('9.2 Key Schema Constraints & Field Specifications'),
  dataTable(
    ['Collection', 'Field Name', 'Data Type', 'Constraint / Index', 'Description'],
    [
      ['complaints', 'supportingDocuments', 'Array of Subdocs', 'Max 5 files, 5MB limit', 'Stores filename, originalName, path (/uploads/...), mimeType, size, uploadedAt'],
      ['complaints', 'status', 'String (Enum)', 'Indexed', 'submitted | responses_pending | lawyer_selected | in_consultation | closed'],
      ['caseresponses', 'complaint + lawyer', 'ObjectId Pair', 'Compound Unique Index', 'Enforces one response per advocate per complaint at database level'],
      ['availabilityslots', 'isBooked', 'Boolean', 'Indexed (default false)', 'Atomically flipped to true using findOneAndUpdate during booking'],
      ['appointments', 'meetingType / meetingLink', 'String', 'Enum: video, in_person, phone', 'Stores https://wa.me/919361115086?... for video meetings or chamber address'],
    ],
    [16, 20, 16, 20, 28]
  ),

  // ================= 10. BACKEND CONNECTION =================
  pageBreak(),
  chapterHeading('10', 'Backend Connection Architecture'),
  para(
    'The backend connection pipeline bridges the React frontend, Express REST controllers, MongoDB database, Socket.IO real-time channels, local file storage, Google Gemini AI, and WhatsApp Video Call.'
  ),

  subHeading('10.1 MongoDB Database Connection (server/config/db.js)'),
  para(
    'At application startup (server/server.js), dotenv loads environment variables and invokes connectDB(). Mongoose establishes a persistent connection pool to MongoDB using process.env.MONGODB_URI with a 5-second server selection timeout.'
  ),
  codeBlock([
    '// server/config/db.js',
    "const mongoose = require('mongoose');",
    'const connectDB = async () => {',
    '  const conn = await mongoose.connect(',
    "    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lawyer_client_db',",
    '    { serverSelectionTimeoutMS: 5000 }',
    '  );',
    '  console.log(`MongoDB Connected: ${conn.connection.host}`);',
    '};',
  ]),

  subHeading('10.2 Express App & Frontend Proxy Connection (app.js & vite.config.js)'),
  bullet('Vite development server runs on port 5173 and proxies both /api and /uploads requests to http://localhost:5000 (server/app.js), eliminating cross-origin cookie/path friction.', 'Vite Proxy Bridging:'),
  bullet('client/src/services/api.js configures Axios with baseURL: "/api" and a request interceptor that automatically attaches "Authorization: Bearer <jurislink_token>" from localStorage on every API call.', 'Axios JWT Interceptor:'),
  bullet('server/app.js applies Helmet security headers, CORS credentials, JSON body parsing (10MB limit), auth rate-limiting (100 req / 15 min), and static file serving via app.use("/uploads", express.static(...)).', 'Express Middleware Chain:'),

  subHeading('10.3 Real-Time Socket.IO & External API Connections'),
  bullet('server/server.js binds Socket.IO to the HTTP server (initSocket(server)). Authenticated clients emit "join_user_room" with their userId, subscribing to private room "user_<userId>" to receive instant "new_notification" push events.', 'Socket.IO WebSocket Connection:'),
  bullet('server/services/aiService.js initiates outbound TLS HTTPS POST requests to generativelanguage.googleapis.com (gemini-1.5-flash) using process.env.GEMINI_API_KEY (15-second timeout). If no API key is configured, it cleanly executes the deterministic Demo Mode engine.', 'Google Gemini AI HTTPS Connection:'),
  bullet('When booking or opening a Video consultation, appointmentController.js generates and frontend buttons launch https://wa.me/919361115086?text=..., initiating direct WhatsApp Video Call connectivity.', 'WhatsApp Video Call Integration:'),

  subHeading('10.4 Complete REST API Route Mapping'),
  dataTable(
    ['Route Prefix', 'Controller / Module', 'Key Endpoints', 'Access Control'],
    [
      ['/api/auth', 'authController.js', 'POST /register, POST /login, GET /me, PATCH /profile', 'Public (register/login) & Protected (JWT)'],
      ['/api/complaints', 'complaintController.js', 'POST /, GET /my, GET /:id, PATCH /:id/close, GET /:id/lawyers, POST /:id/select-lawyer', 'Client (Owner) & Admin'],
      ['/api/lawyer & /api/lawyers', 'lawyerController.js', 'GET /lawyers, GET /lawyer/complaints, POST /complaints/:id/responses, GET /lawyer/cases, PATCH /lawyer/profile', 'Public (/lawyers) & Verified Lawyer'],
      ['/api/availability', 'availabilityController.js', 'POST /, GET /lawyer/:lawyerId, DELETE /:id', 'Lawyer (manage) & Client (view)'],
      ['/api/appointments', 'appointmentController.js', 'POST /, GET /my, PATCH /:id/cancel, PATCH /:id/reschedule, PATCH /:id/complete', 'Client, Lawyer & Admin'],
      ['/api/ai', 'aiController.js', 'POST /chat, POST /compare-lawyers, GET /sessions', 'Authenticated Client'],
      ['/api/notifications', 'notificationController.js', 'GET /, PATCH /:id/read, PATCH /read-all', 'Authenticated User'],
      ['/api/admin', 'adminController.js', 'GET /dashboard, GET /lawyers, PATCH /lawyers/:id/verification, PATCH /users/:id/status, GET /audit-logs', 'Administrator Only'],
    ],
    [20, 22, 38, 20]
  ),

  // ================= 11. CONCLUSION =================
  chapterHeading('11', 'Conclusion'),
  para(
    'JurisLink successfully fulfills all objectives of an AI-Based Lawyer–Client Communication and Consultation Management System tailored for academic and real-world legal consultancy workflows. By integrating a React 18 frontend, Node.js/Express REST services, MongoDB persistence, Multer evidence handling, Socket.IO real-time notifications, WhatsApp video calling (9361115086), and backend-isolated Gemini AI integration, the platform eliminates key bottlenecks in legal service delivery.'
  ),
  subHeading('11.1 Key Achievements'),
  bullet('Strict role-based access control isolating Client, Verified Lawyer, and Administrator actions with Bcrypt password hashing and JWT security.', 'End-to-End Security:'),
  bullet('Seamless evidence document upload by clients and direct document viewing/downloading on the lawyer incoming complaints dashboard.', 'Complete Evidence Flow:'),
  bullet('Zero-hallucination AI lawyer comparison grounded exclusively on database records, backed by a resilient deterministic Demo Mode.', 'Reliable AI Assistance:'),
  bullet('Race-condition-proof consultation slot reservation combined with instant WhatsApp Video Call connectivity.', 'Atomic Scheduling & Live Communication:'),

  subHeading('11.2 Future Enhancements'),
  bullet('Integration of Razorpay/Stripe escrow payment gateways for optional online retainer settlement.', 'Digital Payment Gateway:'),
  bullet('Multilingual NLP translation (Tamil, Hindi, and regional Indian languages) in the AI Legal Assistant.', 'Regional Language Support:'),
  bullet('Digital e-Sign (Aadhaar eSign / DocuSign) integration for Vakalatnama and legal fee agreements.', 'Digital Signatures:'),

  // ================= 12. REFERENCE WEBSITES =================
  chapterHeading('12', 'Reference Websites'),
  para(
    'The following official technical documentation portals, legal governance sites, and developer references were consulted during the architecture, implementation, and verification of JurisLink:'
  ),
  dataTable(
    ['No.', 'Resource / Technology', 'Reference Website URL'],
    [
      ['1', 'React.js Official Documentation', 'https://react.dev/'],
      ['2', 'Vite Build Tool Guide', 'https://vite.dev/guide/'],
      ['3', 'Tailwind CSS Documentation', 'https://tailwindcss.com/docs'],
      ['4', 'Node.js Official Documentation', 'https://nodejs.org/en/docs/'],
      ['5', 'Express.js Web Framework', 'https://expressjs.com/'],
      ['6', 'MongoDB Manual & Aggregation', 'https://www.mongodb.com/docs/'],
      ['7', 'Mongoose ODM Documentation', 'https://mongoosejs.com/docs/'],
      ['8', 'Socket.IO Real-Time Engine', 'https://socket.io/docs/v4/'],
      ['9', 'JSON Web Tokens (RFC 7519)', 'https://jwt.io/introduction'],
      ['10', 'Multer File Upload Middleware', 'https://github.com/expressjs/multer'],
      ['11', 'Google Gemini API Documentation', 'https://ai.google.dev/gemini-api/docs'],
      ['12', 'WhatsApp Click to Chat API', 'https://faq.whatsapp.com/5913398998672934'],
      ['13', 'Bar Council of India', 'https://www.barcouncilofindia.org/'],
      ['14', 'e-Courts India Services Portal', 'https://ecourts.gov.in/ecourts_home/'],
    ],
    [8, 36, 56]
  ),
];

const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Segoe UI',
          size: 21,
          color: '1E293B',
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: 1150, // ~0.8 inch
            bottom: 1150,
            left: 1150,
            right: 1150,
          },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: 'JurisLink • AI-Based Lawyer–Client Consultation System (MCA Project Report)',
                  size: 16,
                  color: '64748B',
                  font: 'Segoe UI',
                }),
              ],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: 'Page ',
                  size: 16,
                  color: '64748B',
                  font: 'Segoe UI',
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  size: 16,
                  color: '64748B',
                  font: 'Segoe UI',
                }),
                new TextRun({
                  text: ' of ',
                  size: 16,
                  color: '64748B',
                  font: 'Segoe UI',
                }),
                new TextRun({
                  children: [PageNumber.TOTAL_PAGES],
                  size: 16,
                  color: '64748B',
                  font: 'Segoe UI',
                }),
              ],
            }),
          ],
        }),
      },
      children,
    },
  ],
});

const outPath = path.join(__dirname, 'JurisLink_Complete_Project_Report.docx');

Packer.toBuffer(doc)
  .then((buffer) => {
    fs.writeFileSync(outPath, buffer);
    console.log('Successfully generated:', outPath, 'Size:', buffer.length, 'bytes');
  })
  .catch((err) => {
    console.error('Failed to generate Word document:', err);
    process.exit(1);
  });
