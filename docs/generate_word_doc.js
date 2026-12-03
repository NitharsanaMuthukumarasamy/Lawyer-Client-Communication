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
  ShadingType
} = require('docx');

// Utility helpers for styling
const borderNone = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" }
};

const borderThin = {
  top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" }
};

const borderHeader = {
  top: { style: BorderStyle.SINGLE, size: 2, color: "000000" },
  bottom: { style: BorderStyle.SINGLE, size: 2, color: "000000" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" }
};

function createTitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 36, // 18pt
        font: "Segoe UI",
        color: "0F172A"
      })
    ]
  });
}

function createSubtitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 50, after: 300 },
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 22, // 11pt
        font: "Segoe UI",
        color: "475569"
      })
    ]
  });
}

function createHeading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 120 },
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 28, // 14pt
        font: "Segoe UI",
        color: "0F172A"
      })
    ]
  });
}

function createHeading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 80 },
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 24, // 12pt
        font: "Segoe UI",
        color: "1E293B"
      })
    ]
  });
}

function createHeading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 60 },
    children: [
      new TextRun({
        text: text,
        bold: true,
        size: 20, // 10pt
        font: "Segoe UI",
        color: "334155"
      })
    ]
  });
}

function createPara(text, boldPrefix = "") {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({
      text: boldPrefix + " ",
      bold: true,
      size: 20, // 10pt
      font: "Segoe UI",
      color: "0F172A"
    }));
  }
  children.push(new TextRun({
    text: text,
    size: 20,
    font: "Segoe UI",
    color: "1E293B"
  }));

  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: children
  });
}

function createBullet(text, boldPrefix = "") {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({
      text: boldPrefix + " ",
      bold: true,
      size: 20,
      font: "Segoe UI",
      color: "0F172A"
    }));
  }
  children.push(new TextRun({
    text: text,
    size: 20,
    font: "Segoe UI",
    color: "1E293B"
  }));

  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 40 },
    children: children
  });
}

function createSubBullet(text, boldPrefix = "") {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({
      text: boldPrefix + " ",
      bold: true,
      size: 19,
      font: "Segoe UI",
      color: "0F172A"
    }));
  }
  children.push(new TextRun({
    text: text,
    size: 19,
    font: "Segoe UI",
    color: "334155"
  }));

  return new Paragraph({
    bullet: { level: 1 },
    spacing: { before: 30, after: 30 },
    children: children
  });
}

function createCodeBlock(lines) {
  const paras = lines.map(line => new Paragraph({
    spacing: { before: 20, after: 20 },
    children: [
      new TextRun({
        text: line,
        font: "Consolas",
        size: 16, // 8pt
        color: "0F172A"
      })
    ]
  }));

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: borderThin,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            children: paras,
            shading: { fill: "F8FAFC", type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 160, right: 160 }
          })
        ]
      })
    ]
  });
}

function createTable(headers, rowsData, colWidths = []) {
  const headerCells = headers.map((h, i) => new TableCell({
    width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
    shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
    borders: borderHeader,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({
            text: h,
            bold: true,
            size: 19,
            font: "Segoe UI",
            color: "0F172A"
          })
        ]
      })
    ]
  }));

  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: headerCells
    })
  ];

  rowsData.forEach(row => {
    const cells = row.map((cellText, i) => new TableCell({
      width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
      borders: borderThin,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: cellText,
              size: 18, // 9pt
              font: "Segoe UI",
              color: "1E293B"
            })
          ]
        })
      ]
    }));
    tableRows.push(new TableRow({ children: cells }));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows
  });
}

console.log("Building comprehensive Word document...");

const docChildren = [
  // TITLE & METADATA
  createTitle("JURISLINK: AI-BASED LAWYER–CLIENT CONSULTATION SYSTEM"),
  createSubtitle("Comprehensive Technical Documentation, System Architecture, Modular Specifications & AI Pipeline Guide"),
  createPara("Master of Computer Applications (MCA) Major Academic Project | Full-Stack Architecture Dossier", "Academic Reference:"),
  new Paragraph({ spacing: { before: 100, after: 200 } }),

  // SECTION 1: EXECUTIVE SUMMARY & PROBLEM STATEMENT
  createHeading1("1. Project Executive Summary & Core Objective"),
  createPara(
    "JurisLink is an enterprise-grade, centralized online legal technology platform designed to bridge the accessibility, transparency, and communication gap between citizens needing legal help and qualified practicing advocates. In traditional legal systems, individuals facing disputes struggle to find certified lawyers with domain-specific competence, transparent fee models, and verified Bar Council credentials. At the same time, lawyers lack an organized digital workspace to review qualified case briefs and manage calendar availability.",
    "System Overview:"
  ),
  createPara(
    "JurisLink solves this multi-sided problem by combining a modern 3-Tier Web Architecture (React.js, Node.js, Express.js, MongoDB) with an advanced Generative AI advisory layer powered by Google Gemini. Clients can submit structured legal grievances with supporting evidence, obtain instant artificial intelligence legal rights analysis, receive evaluated proposals from multiple verified lawyers, compare advocates using multi-criteria matrix scoring, lock their representation, and atomically book confirmed consultation slots with real-time push notifications.",
    "Core Value Proposition:"
  ),

  // SECTION 2: SYSTEM ARCHITECTURE & 3-TIER WORKING STRUCTURE
  createHeading1("2. Full System Architecture & Working Structure"),
  createPara(
    "JurisLink is structured on an industry-standard 3-Tier Client-Server Architecture. This guarantees high cohesion within modules and loose coupling between system layers, ensuring scalability, security, and independent maintainability.",
    "Architectural Paradigm:"
  ),

  createCodeBlock([
    "+---------------------------------------------------------------------------------------------------+",
    "|                    TIER 1: PRESENTATION & CLIENT USER INTERFACE TIER                              |",
    "|                  (React 18 * Vite * Tailwind CSS * React Router v6 * Axios)                       |",
    "|                                                                                                   |",
    "|  +--------------------+  +--------------------+  +--------------------+  +--------------------+   |",
    "|  |   M1: Public Web   |  |  M2: Auth & RBAC   |  |  M3: Client Desk   |  |   M4: Lawyer Desk  |   |",
    "|  | Directory & Search |  |  Login & Register  |  | Complaints & Slots |  | Cases & Schedules  |   |",
    "|  +--------------------+  +--------------------+  +--------------------+  +--------------------+   |",
    "|  +--------------------------------------------+  +--------------------------------------------+   |",
    "|  |   M5: Admin Verification & Governance      |  |   M6: AI Assistant & Socket Push Alerts    |   |",
    "|  +--------------------------------------------+  +--------------------------------------------+   |",
    "+---------------------------------------------------------------------------------------------------+",
    "                                                  |                                                  ",
    "                  HTTPS REST API (JSON Payloads)  *  WebSocket Protocol (Socket.IO Events)           ",
    "                                                  v                                                  ",
    "+---------------------------------------------------------------------------------------------------+",
    "|                   TIER 2: APPLICATION & BUSINESS LOGIC ENGINE TIER                                |",
    "|               (Node.js * Express.js * Mongoose ODM * Multer Storage Engine)                       |",
    "|                                                                                                   |",
    "|  +--------------------+  +--------------------+  +--------------------+  +--------------------+   |",
    "|  |   M7: Auth Engine  |  |   M8: Complaint    |  |  M9: Case Review   |  |   M10: Scheduling  |   |",
    "|  | JWT & Bcrypt Salts |  | RefId & Uploads    |  | Single-Lawyer Lock |  | Atomic Slot Locks  |   |",
    "|  +--------------------+  +--------------------+  +--------------------+  +--------------------+   |",
    "|  +--------------------------------------------+  +--------------------------------------------+   |",
    "|  |   M11: Google Gemini AI Advisor Service    |  |   M12: Socket.IO Real-Time Dispatcher      |   |",
    "|  +--------------------------------------------+  +--------------------------------------------+   |",
    "+---------------------------------------------------------------------------------------------------+",
    "                                                  |                                                  ",
    "                   Mongoose ODM Data Mapping Bus  *  Secure External HTTPS Outbound                 ",
    "                                                  v                                                  ",
    "+---------------------------------------------------------------------------------------------------+",
    "|                     TIER 3: DATA STORAGE & EXTERNAL SERVICES TIER                                 |",
    "|                (MongoDB BSON Clusters * Local File Vault * Google Cloud AI)                       |",
    "|                                                                                                   |",
    "|  [users]   [lawyerprofiles]   [complaints]   [caseresponses]   [lawyerselections]                 |",
    "|  [availabilityslots]   [appointments]   [notifications]   [auditlogs]   [chatsessions]            |",
    "|                                                                                                   |",
    "|  * Multer Local Document Storage (/uploads)     * Google Gemini API (gemini-2.5-flash)            |",
    "+---------------------------------------------------------------------------------------------------+"
  ]),

  createHeading2("How the Tiers Interact (Step-by-Step Flow)"),
  createBullet("The user enters data through modern React 18 functional components styled with Tailwind CSS.", "1. Presentation Layer:"),
  createBullet("Axios intercepts HTTP requests, attaches JWT Bearer authorization headers, and sends structured JSON or multipart/form-data to Express REST endpoints.", "2. Network Transmission:"),
  createBullet("Express routers validate data, invoke cryptographic hashing (Bcrypt) or file validation (Multer), and execute business rules (conflict prevention, slot concurrency).", "3. Logic Execution:"),
  createBullet("Mongoose models enforce strict BSON schemas, compound indexes, and referential integrity inside MongoDB.", "4. Data Persistence:"),
  createBullet("When actions occur (e.g., case response or appointment booked), Socket.IO server pushes real-time events to user-isolated socket rooms.", "5. Real-Time Feedback:"),

  // SECTION 3: MAIN MODULES AND SUBMODULES
  createHeading1("3. Comprehensive Main Modules & Submodules Breakdown"),
  createPara(
    "The JurisLink architecture is decomposed into 7 primary functional modules, encompassing 24 specialized submodules. Each module operates with high cohesion and strictly defined interfaces.",
    "Modular Decomposition:"
  ),

  createHeading2("Module 1: Authentication & Role-Based Access Control (RBAC)"),
  createBullet("Handles client registration, captures user contact info, enforces email uniqueness, and initializes account state.", "Submodule 1.1: Client Registration:"),
  createBullet("Captures advocate credentials, Bar Council enrollment number, practice specializations, qualifications, and sets verification status to Pending.", "Submodule 1.2: Lawyer Onboarding:"),
  createBullet("Authenticates credentials via 10-round salted Bcrypt hashes, issues signed HMAC SHA-256 JWT tokens, and returns sanitized profile payloads.", "Submodule 1.3: Secure Login Controller:"),
  createBullet("Client-side React router guard that inspects JWT validity and role claims ('client', 'lawyer', 'admin') to block unauthorized route access.", "Submodule 1.4: PrivateRoute Guard:"),
  createBullet("Synchronizes token state with localStorage, configures Axios request interceptors, and gracefully logs out users upon token expiry.", "Submodule 1.5: AuthContext Provider:"),

  createHeading2("Module 2: Client Complaint & Evidence Management Subsystem"),
  createBullet("Multi-step wizard capturing dispute title, legal category (Criminal, Civil, Corporate, Cyber, Family, etc.), detailed incident narrative, and location.", "Submodule 2.1: Dispute Submission Wizard:"),
  createBullet("Multer pipeline validating file mime types (.pdf, .png, .jpg) and enforcing a 10MB limit before persisting documents to the secure /uploads directory.", "Submodule 2.2: Evidence Upload Handler:"),
  createBullet("Generates unique human-readable tracking identifiers (e.g. CMP-20261105-7F2A) for legal docket reference.", "Submodule 2.3: Tracking ID Generator:"),
  createBullet("Interactive dashboard displaying dispute status tags ('Submitted', 'In Review', 'Lawyer Selected', 'Resolved') and real-time response counters.", "Submodule 2.4: Grievance Status Dashboard:"),
  createBullet("Detailed view showing incident facts, attached documents, and a live feed of proposals submitted by interested advocates.", "Submodule 2.5: Case Review & Feed Viewer:"),

  createHeading2("Module 3: Lawyer Case Evaluation & Response Management"),
  createBullet("Displays pending legal complaints matching the lawyer's primary legal practice category, filtering out unverified advocates.", "Submodule 3.1: Specialization Feed:"),
  createBullet("Prevents conflict of interest and validates that the lawyer has not already responded to the same dispute.", "Submodule 3.2: Eligibility & Conflict Engine:"),
  createBullet("Enables the advocate to review dispute facts, inspect evidence, and submit a formal 'Accepted' or 'Rejected' proposal with legal guidance remarks.", "Submodule 3.3: Case Review & Response Modal:"),
  createBullet("Consolidated calendar tracking cases where the lawyer's representation proposal was accepted by the client.", "Submodule 3.4: Active Cases Portfolio:"),

  createHeading2("Module 4: AI Legal Assistant & Multi-Criteria Lawyer Comparison"),
  createBullet("24/7 interactive legal chatbot providing preliminary procedural explanations, legal terminology definitions, and statutory guidance under Indian law.", "Submodule 4.1: Conversational AI Legal Assistant:"),
  createBullet("Analyzes user natural language complaint descriptions and automatically predicts the relevant legal practice category (e.g. Consumer Protection vs. Cyber Law).", "Submodule 4.2: Legal Domain Classifier:"),
  createBullet("Evaluates competing lawyer bids against dispute requirements, ranking candidates based on years of courtroom experience, consultation fees, user ratings, and verified status.", "Submodule 4.3: Lawyer Comparison Matrix:"),
  createBullet("Allows the client to formally select one preferred lawyer from the bid pool, atomically locking the choice in the database to prevent duplicate representation.", "Submodule 4.4: Single-Lawyer Selection Lock:"),
  createBullet("An intelligent offline fallback engine that generates deterministic legal responses and algorithmic match scores when external AI APIs are unconfigured or offline.", "Submodule 4.5: Grounded Demo Fallback Engine:"),

  createHeading2("Module 5: Consultation Scheduling & Booking Engine"),
  createBullet("Enables advocates to define available consultation time blocks (date, start time, end time, and meeting modality: In-Person, Video, or Phone).", "Submodule 5.1: Availability Slot Allocator:"),
  createBullet("Allows clients with selected lawyers to browse available calendar slots and trigger a booking request.", "Submodule 5.2: Client Slot Reservation UI:"),
  createBullet("Database-level findOneAndUpdate query ensuring two clients cannot book the same time slot simultaneously.", "Submodule 5.3: Atomic Concurrency Lock:"),
  createBullet("Permanently records the agreed consultation fee at the exact time of booking, protecting both parties against retroactive price modifications.", "Submodule 5.4: Immutable Fee Snapshotting:"),
  createBullet("Generates official appointment tokens (e.g. APT-20261105-88C1) containing meeting credentials and calendar ICS invites.", "Submodule 5.5: Booking Reference Engine:"),

  createHeading2("Module 6: Real-Time Event & WebSocket Notification Engine"),
  createBullet("Socket.IO WebSocket gateway managing authenticated client connections and assigning sockets to private user rooms ('user_<id>').", "Submodule 6.1: Socket Room Manager:"),
  createBullet("Dispatches non-blocking instant toast alerts when: a lawyer evaluates a case, a client selects a lawyer, or a consultation slot is booked.", "Submodule 6.2: Event Dispatcher:"),
  createBullet("Header bell dropdown tracking unread notification counts, timestamps, and providing one-click mark-as-read updates.", "Submodule 6.3: In-App Notification Center:"),

  createHeading2("Module 7: Administrator Governance & System Oversight"),
  createBullet("Administrative portal where bar council registration numbers, credentials, and state council affiliations are reviewed and verified.", "Submodule 7.1: Lawyer Verification Desk:"),
  createBullet("Enables platform administrators to inspect user lists, view roles, and suspend or reactivate accounts in cases of policy violation.", "Submodule 7.2: User Management Subsystem:"),
  createBullet("High-level oversight panel providing real-time metrics on total complaints filed, lawyer response latency, and appointment completion rates.", "Submodule 7.3: System Analytics Dashboard:"),
  createBullet("Tamper-resistant append-only logging system recording user IP addresses, request user-agents, authentication events, and administrative overrides.", "Submodule 7.4: Security Audit Logger:"),

  // SECTION 4: TOOLS AND TECHNOLOGIES USED
  createHeading1("4. Complete List of Tools, Technologies & Libraries Used"),
  createPara(
    "JurisLink was engineered using modern, open-source, industry-standard full-stack technologies selected for performance, type safety, security, and developer productivity.",
    "Technology Stack Selection:"
  ),

  createTable(
    ["Layer / Category", "Tool / Library", "Version / Role", "Key Purpose & Why It Was Chosen"],
    [
      ["Frontend UI", "React.js", "v18.2.0 (SPA)", "Component-driven reactive UI, Virtual DOM rendering for lightning-fast state transitions."],
      ["Frontend Build", "Vite", "v5.x (ESM Bundler)", "Sub-second Hot Module Replacement (HMR) and optimized rollup production bundles."],
      ["Styling & CSS", "Tailwind CSS", "v3.x (Utility-First)", "Rapid responsive styling with zero runtime overhead and unified design tokens."],
      ["Routing", "React Router DOM", "v6.x", "Client-side declarative routing, URL state management, and protected RBAC routes."],
      ["HTTP Client", "Axios", "v1.x", "Promise-based HTTP client featuring request interceptors for automatic JWT token injection."],
      ["Icons & UI", "Lucide React", "v0.x", "High-clarity, accessible SVG iconography with zero layout shift."],
      ["Real-Time Client", "Socket.IO Client", "v4.x", "Low-latency persistent WebSocket client for immediate push notification delivery."],
      ["Backend Runtime", "Node.js", "v20+ (LTS)", "Asynchronous, event-driven, non-blocking I/O runtime optimal for data-intensive APIs."],
      ["API Framework", "Express.js", "v4.18.x", "Fast, unopinionated minimalist web framework for routing RESTful microservices."],
      ["Database Engine", "MongoDB", "v6.0+ (NoSQL)", "Scalable document store storing complex hierarchical data (dockets, arrays of files)."],
      ["Database ODM", "Mongoose", "v8.x (ODM)", "Enforces strict schemas, validation constraints, compound indexes, and foreign references."],
      ["File Uploads", "Multer", "v1.4.x", "Handles multipart/form-data with disk storage and mime-type whitelisting for legal PDFs."],
      ["Cryptography", "Bcrypt.js", "v2.4.x (10 Rounds)", "Irreversible cryptographic salt hashing preventing credential leakage."],
      ["Authentication", "JsonWebToken (JWT)", "v9.x", "Stateless, digitally-signed Bearer tokens for secure, scalable session authorization."],
      ["Real-Time Server", "Socket.IO", "v4.x", "Bidirectional WebSocket engine enabling private room targeting and live broadcast events."],
      ["AI SDK", "Google GenAI SDK", "@google/genai", "Official modern SDK accessing Google Gemini 2.5 Flash for legal inference."],
      ["Environment", "Dotenv", "v16.x", "Loads sensitive credentials (database URIs, API keys) from isolated .env files."],
      ["Security Middleware", "Cors", "v2.8.x", "Enforces strict Cross-Origin Resource Sharing boundaries between client and API."]
    ],
    [20, 22, 20, 38]
  ),

  // SECTION 5: HOW THE AI MODEL IS TRAINED AND HOW IT WORKS
  createHeading1("5. How the AI Model is 'Trained' & How It Works"),
  createPara(
    "In MCA project evaluations and viva voce examinations, one of the most common questions is: 'Did you train your own deep learning model from scratch, or how does your AI actually work?' This section provides the exact technical and conceptual answer in clear, simple English.",
    "Academic Clarification:"
  ),

  createHeading2("The Architecture: Foundation Models + In-Context Grounding"),
  createPara(
    "Building an AI system for legal applications does not require training a multi-billion-parameter neural network from scratch on local machines. In modern software engineering, doing so is computationally prohibitive and counter-productive. Instead, JurisLink employs the industry-standard paradigm: utilizing a pre-trained Foundation Large Language Model (Google Gemini 2.5 Flash) combined with In-Context Domain Grounding, System Prompt Engineering, and Algorithmic Multi-Factor Scoring.",
    "Modern AI Strategy:"
  ),

  createHeading2("Phase 1: Pre-Training of the Base Model (Google Gemini)"),
  createBullet("Google pre-trained Gemini across thousands of high-performance Tensor Processing Units (TPUs) using self-supervised learning on hundreds of billions of text tokens.", "1. Deep Pre-Training:"),
  createBullet("The training corpus included world legal codes, constitutional statutes, judicial rulings, encyclopedias, and academic papers.", "2. Legal Vocabulary:"),
  createBullet("As a result, the base model naturally possesses deep comprehension of legal concepts (such as tort, bail, injunction, jurisdiction, arbitration, and breach of contract) and logical reasoning capabilities.", "3. Emergent Reasoning:"),

  createHeading2("Phase 2: In-Context Grounding & Prompt Engineering (Our Project's Contribution)"),
  createPara(
    "To make the general-purpose Gemini model an expert in Indian Jurisprudence within JurisLink, our backend engineering layer injects specialized legal system prompts and contextual parameters before any user prompt is sent to the LLM.",
    "Domain Adaptation:"
  ),
  createCodeBlock([
    "// System Directive injected into Gemini API Session",
    "const SYSTEM_PROMPT = `",
    "You are JurisLink AI, an expert legal advisory assistant specializing in the Indian Legal System.",
    "When a client describes a dispute:",
    "1. Classify the problem into the correct legal domain (e.g. Criminal, Consumer, Cyber, Family).",
    "2. Cite relevant statutory provisions (e.g., Bharatiya Nyaya Sanhita, Consumer Protection Act 2019,",
    "   Information Technology Act 2000, Section 138 NI Act).",
    "3. Explain their procedural options in simple, non-intimidating plain English.",
    "4. State clearly: 'This is educational legal information, not formal attorney-client advice.'",
    "`;"
  ]),

  createHeading2("Phase 3: The Multi-Attribute Lawyer Comparison Pipeline"),
  createPara(
    "When a client clicks 'Compare Responding Lawyers' in their dashboard, our AI engine does not just produce generic text. It executes a hybrid pipeline combining LLM contextual analysis with deterministic mathematical weighting:",
    "Hybrid Matching Algorithm:"
  ),
  createBullet("Our backend extracts the client's complaint facts and combines them with the profiles of all advocates who submitted bids on that case (years of courtroom experience, consultation fees, user rating, and Bar Council verification status).", "Step A: Context Gathering:"),
  createBullet("The engine sends the combined dossier to Gemini 2.5 Flash requesting structured JSON output with strengths, suitability analysis, and estimated complexity.", "Step B: LLM Evaluation:"),
  createBullet("Our backend computes an objective mathematical Match Score (0 to 100) using normalized formula weights:", "Step C: Weighted Scoring:"),

  createCodeBlock([
    "Match_Score = (0.40 * Norm_Experience) + (0.35 * Norm_Affordability) + (0.25 * Verification_Bonus)",
    "",
    "Where:",
    "- Norm_Experience   = min(YearsOfExperience / 20, 1.0) * 100",
    "- Norm_Affordability = max(0, 1 - (ConsultationFee / MaxCategoryFee)) * 100",
    "- Verification_Bonus = (isBarVerified ? 100 : 40)"
  ]),

  createHeading2("Phase 4: Deterministic Grounded Fallback Engine (Zero-Crash Failover)"),
  createPara(
    "In college viva demonstrations or offline environments where internet access is unavailable or API quotas are exceeded, external AI endpoints can fail. JurisLink incorporates a dedicated Fallback Demo Engine inside 'services/aiService.js'. If the Gemini API call encounters a timeout or missing key, the system automatically falls back to an internal heuristic rule engine. It parses the legal category, generates structured advice based on statutory templates, and computes candidate rankings without crashing. This delivers 100% demo reliability.",
    "High-Availability Engineering:"
  ),

  // SECTION 6: STEP-BY-STEP PROJECT WORKING EXPLANATION
  createHeading1("6. Step-by-Step Project Working Workflow"),
  createPara(
    "The complete lifecycle of a legal dispute on JurisLink follows an intuitive 7-step journey, explained below in clear, accessible English:",
    "End-to-End Workflow:"
  ),

  createCodeBlock([
    "  [STEP 1: REGISTRATION]           [STEP 2: FILING]                [STEP 3: EVALUATION]      ",
    "+------------------------+     +------------------------+     +------------------------+     ",
    "| Client & Lawyer Sign Up| --> | Client Files Complaint | --> | Lawyers Review Dossier |     ",
    "| Bar Council ID Checked |     | Documents Uploaded     |     | Accept / Reject Case   |     ",
    "+------------------------+     +------------------------+     +------------------------+     ",
    "                                                                          |                  ",
    "                                                                          v                  ",
    "  [STEP 6: CONSULTATION]           [STEP 5: BOOKING]               [STEP 4: AI MATCHING]     ",
    "+------------------------+     +------------------------+     +------------------------+     ",
    "| Real-time Alerts Sent  | <-- | Client Picks Date/Time | <-- | AI Ranks Responding    |     ",
    "| Consultation Executed  |     | Slot Locked Atomically |     | Lawyers & Compares     |     ",
    "+------------------------+     +------------------------+     +------------------------+     ",
    "            |                                                                                ",
    "            +------------> [STEP 7: ADMIN AUDIT & OVERSIGHT MONITORING]                      "
  ]),

  createHeading2("Step 1: User Registration & Role Onboarding"),
  createBullet("A citizen creates a 'Client' account with name, email, phone, and password.", "Client Onboarding:"),
  createBullet("A legal professional creates a 'Lawyer' account providing their State Bar Council Registration Number, legal specializations, years of experience, and standard consultation fee. Their profile is initially flagged as 'Pending Verification'.", "Lawyer Onboarding:"),
  createBullet("Passwords are automatically hashed with 10 salt rounds of Bcrypt before storage in MongoDB.", "Security:"),

  createHeading2("Step 2: Client Files a Legal Complaint & Evidence"),
  createBullet("The logged-in client opens the 'Submit Complaint' wizard.", "Dispute Details:"),
  createBullet("They enter the dispute title, select a legal category (e.g., Cyber Crime), describe the timeline of events, and set the urgency level.", "Form Inputs:"),
  createBullet("The client attaches evidence files (PDF agreements, screenshots). Multer validates the files and securely saves them in the '/uploads' directory.", "Evidence Attachment:"),
  createBullet("The system generates a unique docket tracking reference ID (e.g. 'CMP-20261105-9B1C') and sets the complaint status to 'Submitted'.", "Docket Creation:"),

  createHeading2("Step 3: Lawyer Evaluates the Case & Responds"),
  createBullet("Lawyers whose verified specialization matches the complaint category see the dispute appear in their 'Incoming Cases Feed'.", "Specialization Match:"),
  createBullet("The lawyer reviews the client's problem statement and evidence files without seeing private personal contact details.", "Confidential Review:"),
  createBullet("The lawyer clicks 'Accept' (submitting preliminary legal notes and their willingness to consult) or 'Reject'.", "Evaluation Decision:"),
  createBullet("The backend creates a 'CaseResponse' record and Socket.IO pushes an instant alert to the client.", "Real-time Notification:"),

  createHeading2("Step 4: AI Legal Consultation & Lawyer Comparison"),
  createBullet("The client chats with the built-in AI Legal Assistant to understand what legal sections apply to their case.", "Preliminary Guidance:"),
  createBullet("The client opens the 'Compare Responding Lawyers' modal.", "Comparison Trigger:"),
  createBullet("The AI compares all responding lawyers side-by-side on experience, fee affordability, client ratings, and case relevance, providing an objective recommendation.", "Objective Matrix:"),

  createHeading2("Step 5: Client Locks In Lawyer Representation"),
  createBullet("After comparing the bids, the client clicks 'Select Lawyer' on their preferred candidate.", "Lawyer Selection:"),
  createBullet("The system atomically creates a 'LawyerSelection' document and updates the complaint status to 'Lawyer Selected'.", "Exclusive Lock:"),
  createBullet("This single-lawyer lock prevents multiple advocates from taking contradictory action on the same case file.", "Conflict Prevention:"),

  createHeading2("Step 6: Consultation Slot Scheduling & Booking"),
  createBullet("The selected lawyer configures their weekly consultation calendar with available time blocks.", "Slot Management:"),
  createBullet("The client views the lawyer's open slots and picks a convenient date, time, and meeting modality (In-Person, Video, Phone).", "Slot Selection:"),
  createBullet("The system executes an atomic reservation: it verifies that the slot is not already booked, marks it as booked, locks in the agreed fee, and creates an official appointment record ('APT-20261105-4D7A').", "Atomic Concurrency:"),
  createBullet("Both client and lawyer receive real-time push alerts and in-app notifications with booking details.", "Confirmation:"),

  createHeading2("Step 7: Administrator Governance & System Oversight"),
  createBullet("Platform administrators audit the lawyer's Bar Council registration credentials.", "Bar Verification:"),
  createBullet("Upon verifying credentials with the official bar registry, the admin approves the lawyer, granting them the verified badge.", "Badge Issuance:"),
  createBullet("The admin monitors complaint resolution metrics, identifies high-demand legal categories, and reviews security audit logs.", "Platform Telemetry:"),

  // SECTION 7: MODULARITY QUALITY METRICS & CONCLUSION
  createHeading1("7. Software Modularity Metrics & Academic Evaluation"),
  createPara(
    "Under Software Engineering principles (Roger Pressman and Ian Sommerville standards applicable to MCA major projects), a successful system must demonstrate High Cohesion and Loose Coupling.",
    "Software Engineering Quality:"
  ),

  createTable(
    ["Module ID & Name", "Cohesion Level", "Cohesion Justification", "Coupling Level", "Coupling Justification"],
    [
      ["M1.0 Public Web", "High (Functional)", "All sub-elements render public directories and search views.", "Loose (Data)", "Communicates via URL params and public JSON endpoints."],
      ["M2.0 Auth & RBAC", "High (Functional)", "Dedicated entirely to identity verification and access tokens.", "Loose (Token)", "Shares only signed JWT bearer tokens with other modules."],
      ["M3.0 Client Desk", "High (Sequential)", "File validation feeds directly into complaint persistence.", "Loose (REST)", "Interacts via standard POST/GET REST payloads."],
      ["M4.0 Lawyer Desk", "High (Functional)", "Exclusively manages advocate case review and calendar slots.", "Loose (Event)", "Notifies other modules via decoupled Socket.IO events."],
      ["M5.0 AI Assistant", "High (Functional)", "Isolated strictly to prompt assembly and LLM reasoning.", "Loose (Service)", "Exposes a clean backend API; zero client-side AI SDK bloat."],
      ["M6.0 Real-Time", "High (Communicational)", "All operations distribute system event payloads to user rooms.", "Loose (Pub/Sub)", "WebSocket publishers do not block the HTTP lifecycle."],
      ["M7.0 Admin Desk", "High (Functional)", "Dedicated to platform audit, verification, and telemetry.", "Loose (Data)", "Reads aggregated data without altering business workflows."]
    ],
    [18, 16, 26, 16, 24]
  ),

  createHeading2("Summary for MCA Project Viva Voce"),
  createPara(
    "JurisLink successfully demonstrates the practical implementation of full-stack software development principles combined with state-of-the-art generative AI. By adhering to a clean 3-tier architecture, strict REST APIs, atomic concurrency control in database transactions, and an in-context grounded AI advisory pipeline, the platform provides a robust, reliable, and academically rigorous solution for digital legal consultation management.",
    "Conclusion:"
  )
];

const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: "Segoe UI",
          size: 20
        }
      }
    }
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: 1440, // 1 inch
            bottom: 1440,
            left: 1440,
            right: 1440
          }
        }
      },
      children: docChildren
    }
  ]
});

const outputPath = path.join(__dirname, 'JurisLink_Project_Architecture_and_Modules.docx');

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(outputPath, buffer);
  console.log("Successfully generated:", outputPath, "Size:", buffer.length, "bytes");
}).catch(err => {
  console.error("Error generating docx:", err);
  process.exit(1);
});
