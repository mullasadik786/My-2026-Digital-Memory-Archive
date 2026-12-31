# My 2026 – Digital Memory Archive

**Owner:** Shaik Mulla Sadik  
**Tagline:** My Journey. My Achievements. My Future.  
**GitHub:** https://github.com/mullasadik786

An interactive personal digital museum and time capsule capturing verified 2026 learning milestones, deployed AI applications, quarterly progress, personal memories, and ambitions for 2027.

---

## Key Features

- **Home Dashboard:** Editorial split hero, verified animated counters (`148` Google Cloud Arcade 2026 points, deployed AI builds, learning milestones, mapped technologies), highlights, project showcase, and 2027 preview.
- **2026 Achievements:** Verified entries for Google Cloud Arcade 2026 (148 points, Legend Category), Google Cloud Gen AI Academy APAC, Build with Google Gemini (*BharatSathi AI*), and Build with Codex (*AI Scam Shield* + Evidence Pack).
- **Project Portfolio:** Filterable showcase with modal details, tech stacks, GitHub repositories, live demos, and evidence links.
- **Interactive 2026 Timeline:** Vertical quarter-based journey (`January – March` through `October – December`) without fabricated exact dates.
- **Digital Memory Vault:** Searchable gallery organized by category (`Photograph`, `Certificate`, `Screenshot`, `Moment`, `Milestone`) and month, with fullscreen lightbox preview and Firebase Storage upload support.
- **Technology Journey:** Honestly categorized into *Used in Projects*, *Currently Learning*, and *Exploring Next*.
- **2027 Vision Board:** Interactive roadmap spanning Career, Technology, Projects, and Personal Growth with progress bars, completion animations, and owner-only progress updates.
- **Global Search (`⌘K` / `Ctrl+K`):** Instant cross-archive search.
- **PDF Report Export:** Downloadable personal archive report generated client-side with `jsPDF`.
- **Shareable Archive Page & Contact Inbox:** Copyable link, native share support, and private contact form stored in Firestore (readable only by admin).
- **Protected Admin Dashboard:** Google Sign-In restricted to the verified owner account (`shaikmullasadik01@gmail.com`) or authorized `/admins/{uid}` documents.
- **Dual Theme (Dark / Light):** Persistent theme toggle with optical dark-mode styling.

---

## Verified External Links

- **GitHub Profile:** https://github.com/mullasadik786
- **BharatSathi AI:**
  - Repository: https://github.com/mullasadik786/BharatSathi-AI
  - Live Demo: https://bharatsathi-ai-631235075545.asia-east1.run.app
- **AI Scam Shield:**
  - Repository: https://github.com/mullasadik786/AI-Scam-Shield
  - Live Demo: https://ai-scam-shield-2.ai.studio
  - Evidence Pack: https://github.com/mullasadik786/AI-ScamShield/blob/main/docs/CODEX_EVIDENCE_PACK.md

---

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend & Persistence:** Firebase Firestore (Enterprise), Firebase Authentication (Google Sign-In), Firebase Storage
- **PDF Export:** `jspdf`
- **Security:** Hardened `firestore.rules` audited with `@firebase/eslint-plugin-security-rules`

---

## Security & Firestore Rules

- Public reads on archive collections (`profile`, `projects`, `achievements`, `timeline`, `memories`, `goals`, `technologies`) strictly enforce `resource.data.isPublic == true || isAdmin()`.
- Writes require verified Google owner authentication (`shaikmullasadik01@gmail.com` with `email_verified == true`) or membership in `/admins/{uid}`.
- Contact messages (`/messages`) allow strictly validated visitor creation (`read == false`) and restrict all reads, updates, and deletions to admins.
- Please review and harden `firestore.rules` before sharing the project broadly.

---

## Installation & Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Validate TypeScript types:

```bash
npm run lint
```

Lint Firestore security rules:

```bash
npx eslint firestore.rules
```

---

## Challenge Submission Summary

*My 2026 – Digital Memory Archive* transforms a year of cloud learning and AI building into a living, persistent web museum. Visitors can explore verified 2026 milestones, launch live demos of *BharatSathi AI* and *AI Scam Shield*, browse the Memory Vault, search across the archive, and download a formatted PDF capsule. Behind Google Sign-In, the owner can sync, upload, edit, and track 2027 goals in real time using Firebase Firestore and Storage.
