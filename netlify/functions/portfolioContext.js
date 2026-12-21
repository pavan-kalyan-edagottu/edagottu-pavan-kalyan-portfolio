// Centralized portfolio context for Pavan AI. Keep in sync with the resume.
// Client names are deliberately never stated: describe projects by domain only.
const portfolioContext = {
  personalInfo: {
    name: "Pavan Kalyan Edagottu",
    shortName: "Pavan Kalyan",
    title: "Full Stack AI Engineer (SDE-1)",
    company: "CoffeeBeans Consulting",
    location: "India",
    openTo: "Full Stack AI Engineer, SDE-1, Full Stack, Backend and GenAI roles",
    email: "epavan162@gmail.com",
    phone: "+91 9490131185",
    portfolioUrl: "https://pavan-kalyan-edagottu.netlify.app/",
    githubUrl: "https://github.com/pavan-kalyan-edagottu",
    linkedinUrl: "https://www.linkedin.com/in/pavan-kalyan-edagottu/",
    resumeUrl: "https://pavan-kalyan-edagottu.netlify.app/assets/Pavan_Kalyan_Edagottu_Resume.pdf",
    experienceYears: "1.8+ years (including a 3-month internship; full-time since May 2025)",
    summary:
      "Full Stack AI Engineer shipping React/TypeScript, FastAPI and Node.js products with LLM features in production. Extended LangGraph agents, LLM fallback and evals for an enterprise learning platform and built a grounded RAG assistant. Owns features end to end, from APIs and integrations to production fixes."
  },
  skills: {
    genAI: ["LangGraph", "LangChain", "RAG", "pgvector", "Embeddings", "OpenAI API (structured outputs, Whisper)", "Gemini API", "LLM provider switching and fallback", "LLM evals and guardrails", "PII masking", "SSE streaming"],
    frontend: ["JavaScript", "TypeScript", "React", "React Native (Expo)", "Next.js", "Tailwind CSS", "shadcn/ui", "Zustand"],
    backend: ["Python", "FastAPI", "Django", "Node.js", "Express", "NestJS", "Go (Gin)", "REST APIs"],
    databaseAndOrm: ["PostgreSQL", "SQL", "SQLAlchemy", "Alembic", "Drizzle ORM", "Prisma", "GORM"],
    integrations: ["Google Calendar, Meet, Drive and Sheets APIs", "SendGrid", "Slack API", "Zoho People API", "AWS S3"],
    devopsAndTesting: ["Docker", "GitHub Actions", "CI/CD", "Git", "Vitest", "Jest", "HashiCorp Vault", "Working exposure (not independent ownership): Kubernetes, Helm, ArgoCD"],
    aiAssistedDevelopment: ["Claude Code", "Cursor", "Codex", "GitHub Copilot", "Antigravity"]
  },
  experience: [
    {
      company: "CoffeeBeans Consulting",
      role: "SDE-1 (full-time)",
      period: "May 2025 – Present",
      location: "India",
      projects: [
        {
          project: "Enterprise Learning & Performance Platform (pharma client)",
          stack: "React, TypeScript, FastAPI, LangGraph, LangChain, PostgreSQL",
          details: [
            "Orchestrated a sequential pipeline of four LangGraph agents (needs, learning pathways, skills passport, career pathing) that runs automatically with a live progress bar, replacing manual triggers.",
            "Extended LangGraph StateGraph agents for the learning and performance modules (nodes, conditional edges, FastAPI request/response schemas), aligned with the backend API contract.",
            "Added an OpenAI fallback for the agents via a custom LangChain chat model that masks PII in outgoing data.",
            "Wrote code-based evals and guardrails (source citations, no unsourced answers, no cross-learner data), requiring a 100% pass on critical checks to go live.",
            "Built the AI Learning Buddy chat: a FastAPI SSE endpoint gathers learner context from PostgreSQL, calls the agent and streams replies to a React chat UI.",
            "Rebuilt Manager and Talent & Learning views with an Approve / Not now flow for AI-regenerated learning plans.",
            "Mocked SuccessFactors, Cornerstone and LinkedIn Learning APIs in Node.js so development continued without client access. Live integrations with those systems are not claimed as complete."
          ]
        },
        {
          project: "Employee Onboarding Platform & AI Policy Assistant (internal)",
          stack: "React, Express, Drizzle ORM, PostgreSQL, pgvector, AWS S3, Google Drive API",
          details: [
            "Engineered a RAG policy assistant: paragraph-aware chunking, PDF table-to-key-value extraction, pgvector search, HR synonym expansion and two-stage similarity thresholds, so it cites source PDFs and declines unsupported questions.",
            "Designed an env-driven LLM provider switch (Gemini locally, OpenAI in production) and a TTL cache for repeat questions.",
            "Shipped an AI Quiz Generator that turns PDFs, slides and video/audio (Whisper transcription) into schema-validated, auto-scored quizzes.",
            "Built onboarding screens, forms and REST APIs for progress tracking and document storage on AWS S3 and Google Drive."
          ]
        },
        {
          project: "Applicant Tracking System (internal)",
          stack: "React, FastAPI, PostgreSQL, Alembic, Google Calendar/Meet, SendGrid, HashiCorp Vault",
          details: [
            "Owned interview scheduling end to end: schedule, reschedule and cancel with auto-created Calendar events, Meet links and attendee sync, used daily by the recruiting team (5–7 people).",
            "Integrated the ATS with the company's Rewards app (panelist points; Rewards failures never block interview or feedback flows), Zoho People employee sync and Slack feedback reminders.",
            "Implemented 7 SendGrid email flows and in-app alerts for scheduling, feedback, mentions and candidate updates.",
            "Secured sensitive documents with HashiCorp Vault Transit envelope encryption (AES-256-GCM)."
          ]
        },
        {
          project: "EV Fleet & Charging Platform (client)",
          stack: "React Native (Expo Router), Next.js, NestJS, Prisma, PostgreSQL",
          details: [
            "Developed the Driver and B2C flows of the mobile app: battery dashboards, AI station-recommendation screens, slot booking, live charging sessions, credits and vehicle-to-grid.",
            "Built the Next.js station-owner dashboard for charger status, revenue, energy use and dynamic pricing.",
            "Automated Android APK builds and distribution on every push through CI/CD; resolved Prisma relation bugs in the NestJS API."
          ]
        },
        {
          project: "Slack Lunch Bot (internal)",
          stack: "Node.js, Slack API, Google Sheets API",
          details: [
            "Reworked the message lifecycle: buttons expire at the cutoff or when a newer reminder arrives, duplicate cron jobs removed, Google Sheets sync fixed.",
            "Worked directly with the Operations team on live production issues."
          ]
        },
        {
          project: "Truck Predictive-Maintenance Platform (client)",
          stack: "OutSystems, JavaScript, CSS, REST APIs, FastAPI",
          details: [
            "Learned OutSystems on the job and delivered UI screens for maintenance, work orders, contracts and invoices, with custom JavaScript and CSS where the platform fell short.",
            "Integrated REST APIs, fixed FastAPI backend issues and wrote the project documentation."
          ]
        }
      ]
    },
    {
      company: "CoffeeBeans Consulting",
      role: "SDE (Intern)",
      period: "Feb 2025 – May 2025",
      location: "India",
      projects: [
        {
          project: "Staffing & Resource-Management Platform (internal)",
          stack: "React, Vite, Zustand, Nx monorepo, Django, PostgreSQL, Vitest",
          details: [
            "Created role-based React screens for Super Admin, Admin, Viewer and Requester users.",
            "Fixed Django/PostgreSQL backend bugs and wrote Vitest component tests in a SonarQube-checked codebase."
          ]
        }
      ]
    }
  ],
  personalProjects: [
    {
      name: "Stashlog — AI developer work logger",
      stack: "React 19, Go (Gin), PostgreSQL, GORM, Gemini, Docker, GitHub Actions",
      description: "Turns daily work logs into Gemini-generated standup and weekly summaries on a cron schedule, with exponential-backoff retries and a raw-log fallback, plus streaks, reminders and email digests.",
      github: "https://github.com/pavan-kalyan-edagottu/stashlog"
    },
    {
      name: "Nestify — multi-tenant apartment management SaaS",
      stack: "React, TypeScript, FastAPI, SQLAlchemy, Alembic, PostgreSQL, Docker",
      description: "Admin, Resident, Security and Treasurer roles; billing, complaints, visitors, notices, facility booking and polls. Each society's data is isolated by society ID.",
      github: "https://github.com/pavan-kalyan-edagottu/NESTIFY"
    },
    {
      name: "Google OAuth login system",
      stack: "React, TypeScript, Go (Gin), PostgreSQL, Docker Compose, Nginx",
      description: "Google sign-in with JWTs in HTTP-only cookies, public and private profile URLs, login stats, account deletion and automatic migrations.",
      github: "https://github.com/pavan-kalyan-edagottu/Google-OAuth-Login-System"
    },
    {
      name: "The Atelier — mobile learning app",
      stack: "React Native, Expo, TypeScript, Jest, GitHub Actions",
      description: "Course browsing, search, bookmarks and enrolment with offline caching, SecureStore and AsyncStorage persistence, LegendList virtualisation and reminder notifications.",
      github: "https://github.com/pavan-kalyan-edagottu/edtech-lms-app"
    },
    { name: "Amazon web scraper", stack: "Python, BeautifulSoup", description: "Collects product title, price, rating and reviews for analysis." },
    { name: "Image search app", stack: "JavaScript, Unsplash API", description: "Search and download high-resolution images." },
    { name: "Social media data retrieval", stack: "Python, Instaloader", description: "Fetches public Instagram profile and post data." },
    { name: "Job application portal", stack: "HTML, CSS", description: "A responsive job application front end." },
    { name: "Content management tool", stack: "HTML, CSS, JavaScript", description: "Static-site content updates." },
    { name: "Todo app", stack: "HTML, CSS, JavaScript", description: "Tasks saved in local storage." }
  ],
  education: [
    { degree: "B.Tech, Computer Science & Engineering", institution: "Sree Vidyanikethan Engineering College, Tirupati", period: "2021 – 2024", score: "82.27%" },
    { degree: "Diploma, Computer Science", institution: "Sri Venkateswara Government Polytechnic, Tirupati", period: "2018 – 2021", score: "76.86%" }
  ],
  certifications: [
    { name: "Claude 101", provider: "Anthropic", date: "May 2026", url: "https://verify.skilljar.com/c/rj9h3sja9pzs" },
    { name: "Claude Code 101", provider: "Anthropic", date: "May 2026", url: "https://verify.skilljar.com/c/bindhfgp3d8q" },
    { name: "Claude Code in Action", provider: "Anthropic", date: "May 2026", url: "https://verify.skilljar.com/c/4uugb5czh8bi" },
    { name: "Python For Beginners", provider: "Udemy", date: "Nov 2022" },
    { name: "HTML, CSS, JavaScript", provider: "Udemy", date: "Jul 2024" },
    { name: "Python 101 for Data Science", provider: "Cognitive Class", date: "Oct 2022" }
  ],
  recognition: [
    "TCS NQT qualified (2024): cleared the TCS National Qualifier Test and was selected for the Ninja role at TCS.",
    "Letter of Merit from Cisco, signed by Cisco's CEO, for scoring over 76% in the CCNA final exam at Cisco Networking Academy.",
    "250+ coding problems solved across HackerRank, LeetCode and CodeChef."
  ]
};

module.exports = portfolioContext;
exports.portfolioContext = portfolioContext;
exports.default = portfolioContext;
