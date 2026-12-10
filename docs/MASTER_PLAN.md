# BriefReady — Project Master Planning Document

> Exported to Markdown for task J-01 from `BriefReady - Project Master Planning Document.docx` (Word). Formatting was auto-converted and may differ from the original. The BriefReady Round 1 Project Plan (PDF) remains the authoritative source where the two disagree.

Team AKATSUKI · Version 1.0 · December 10, 2026
Status: Planning only. No application code has been written, and none should be generated from this document until a specific task ID is started.
Primary source: the BriefReady Round 1 Project Plan (PDF, 18 pages). Where this document and the PDF disagree, the PDF wins.
### Contents

How to use this document
Complete project understanding
Complete functional requirements
Complete technical architecture
Complete folder structure
Three-developer team structure and task division
Parallel development strategy
Common contracts and integration planning
GitHub collaboration and branching strategy
Complete development roadmap
Integration and testing strategy
Final expected deliverables
Risks and problem prevention
Final master execution plan
Appendix A: Open questions for the team

### 0. How to Use This Document

#### 0.1 Purpose

This is the single source of truth for building BriefReady with exactly three developers. It combines the product requirements, technical architecture, folder structure, work allocation, contracts, Git workflow, roadmap, testing plan and deliverables. It is written so that it can be pasted into a brand-new AI chat or handed to a new developer, who should then understand the whole project without further explanation.
#### 0.2 Operating rules for any AI assistant or developer reading this

Source precedence. PDF requirements first, then this document’s proposed decisions (PD-xx), then anything else. Never silently change a PDF requirement.
No invented features. Everything in PDF Section 12 (advanced change requests, design studio, agreements, payments, WhatsApp/Gmail integrations, in-app calling, analytics) is out of scope.
Ownership. Every folder, file and database table has one owning developer (Sections 4 and 7). Work inside the owner’s area. Request changes elsewhere through a Pull Request or a contract change.
Contracts freeze at checkpoint CP0. Database schema, API contract, AI JSON, permission matrix and shared types change only through the contract-change process (Section 7.10).
Trust rules are non-negotiable (Section 1.5): no quote, no Confirmed; people decide; the AI never approves, publishes or sends anything.
Do not write code unless asked to start a named task ID. Then write only what that task’s completion criteria require.
Security is enforced twice: server-side checks and Row Level Security. Hiding a button is not security.
When uncertain, ask which developer (A, B or C) and which task ID the question concerns, and check Appendix A before guessing.
#### 0.3 Legend and terminology

| Term | Meaning |
| --- | --- |
| [PDF] | Stated in the provided Round 1 plan. |
| [PROPOSED PD-xx] | A decision this document proposes because the PDF leaves it open. See 0.5. |
| [FUTURE] | Outside this build (PDF Section 12). |
| P0 / P1 / P2 / P3 | PDF priorities. P0 never cut. P1 reduce scope inside the feature, not the feature. P2 cut to the minimal version first. P3 dropped first. |
| Dev A / Dev B / Dev C | The three engineers building BriefReady. Names are not assigned in this document. |
| Team-side user | A BriefReady user with the Owner, Admin, Project Manager, Developer, Designer or Viewer role. “Developer (role)” is a product role, not one of the three builders. |
| Client | An external user invited to one or more projects. Never has a workspace role. |
| Slot | One block of roughly 3–4 focused hours. D1-S1 means Day 1, Slot 1. The plan has 9 slots (3 days). |
| CP0 to CP6 | Integration checkpoints (Section 7.12). |
| J-xx, A-xx, B-xx, C-xx | Task IDs: joint tasks, then tasks owned by Dev A, B, C (Section 9). |
| DEP-xx | Dependency IDs (Section 6.4). |

#### 0.4 Scope versus time: reality check

The PDF describes 29 features across three competition rounds. The team has about 3 days (9 slots). That is very tight for three developers. This plan does not remove any requirement. It applies the PDF’s own cut rules (PDF Section 10):
| PDF priority | Features | Treatment in this plan |
| --- | --- | --- |
| P0 Must ship | F1–F11 (AI analysis, labels, quotes, vague terms, brief, checklist, questions, copy), F13 authentication, personal workspace (F14), saved projects | Built in full. Working by CP2 (end of Day 2, slot 1). |
| P1 Should ship | F12 re-analysis, F14 team workspace, F15 team invitations, F16 roles, F17 project assignment, F18 client invitation and portal, F19 question and answer, F20 brief versions, F21 scope approval | Built as thin vertical slices. Working by CP3 (end of Day 2). This is the Day-2 fallback release. |
| P2 Nice to have | F22 tasks, F23 progress, F24 documents, F25 activity history | Minimal versions on Day 3. UI prototypes on fixtures start earlier. Cut first if CP3 slips. |
| P3 Polish | F26 dark theme, F27 realtime, F28 Google sign-in | Dropped unless every CP5 condition passes early. Responsive layout is still required (PDF Stage 3). |
| Future | F29 | Not built. |

#### 0.5 Proposed decisions register

These are not in the PDF. They are proposed so that nobody has to guess. Any of them can be changed before CP0 by agreement of all three developers.
| ID | Proposed decision | Why |
| --- | --- | --- |
| PD-01 | Three builders split by vertical slice (Dev A Platform, Access and Security; Dev B AI Intelligence and Requirements; Dev C Collaboration, Delivery and Release), not by frontend/backend/AI layer. The PDF’s four members and five work packages are mapped in Section 5.6. | Each slice has its own UI, logic and tables, so three people can work without waiting for a separate “frontend” or “backend” layer. |
| PD-02 | Time-box: 3 working days = 9 slots, with a Day-2 fallback release (P0 and P1). | Matches the stated 2–3 day window. |
| PD-03 | API JSON uses snake_case (same as database columns) and a standard envelope. | Removes a mapping layer and a class of mismatch bugs. |
| PD-04 | Route Handlers are the cross-module contract. Server Actions are allowed only as thin wrappers that call the same service function. No module imports another module’s internals. | Keeps contracts testable with plain HTTP and fixtures. |
| PD-05 | Re-analysis starts when a person clicks a button, never automatically when a client answers. | PDF: the AI never acts by itself; also limits AI cost. |
| PD-06 | A brief version becomes locked when at least one developer-side approval and the client approval exist for that same version. A “changes requested” decision returns work to a new draft version. | PDF says both sides approve and the approved version is immutable; the exact trigger is not specified. |
| PD-07 | Items the developer adds are labelled “Added by you.” They count as Confirmed only if they carry a quote that verifies against the request or a client answer. Otherwise the brief shows “To be confirmed.” | Keeps trust rules 2 and 6 intact. |
| PD-08 | The client progress view shows aggregates (percent, completed count, pending count, stage) and a milestone list, computed on the server. Clients have no direct read access to the tasks table. | Prevents internal task details leaking to clients. |
| PD-09 | Project “stage” is derived: Requirements, Clarifying, Scope approved, In delivery, Completed. | PDF shows “stage” but does not define it. |
| PD-10 | Files upload straight to Supabase Storage using a signed upload URL, followed by a confirm call. | Serverless request bodies are limited (about 4.5 MB on Vercel; verify) while the planned file limit is 10 MB. |
| PD-11 | Invitation links are always copyable in the UI. Invitation emails are sent through an SMTP or transactional provider configured by Dev A. Supabase Auth email covers verification and password reset. | PDF names Supabase Auth email, but custom invitation tokens likely need a separate sender. Verify on Day 1. |
| PD-12 | Rate limits count recent rows per user per time window (analyses, invitations, uploads). Per-IP limits are best-effort and P2. | No extra infrastructure needed in 3 days. |
| PD-13 | The six file categories are: Requirements, Design references, Content and assets, Client materials, Deliverables, Other. | PDF says “six categories” without naming them. |
| PD-14 | “Internal notes” are a developer-only text field on requirements. Clients cannot read the requirements or analysis tables at all. | The PDF role table mentions internal notes without a data model. |
| PD-15 | Each developer runs a local Supabase (CLI with Docker). Shared staging and production Supabase projects exist. If Docker is unavailable, each developer uses a personal Supabase dev project. | Isolates migrations during parallel work. |
| PD-16 | npm as package manager, current Node LTS, Next.js App Router, ESLint import-boundary rules. | Lowest-friction tooling. |
| PD-17 | Playwright for end-to-end tests, Vitest for unit and integration tests. | PDF names Vitest and “end-to-end tests” only. |
| PD-18 | The Anthropic model id comes from an environment variable. Dev B picks and verifies the Sonnet-class model on Day 1. Temperature is set low. | PDF says Sonnet-class, no exact id. |
| PD-19 | The MVP UI supports one active original request per project. The schema allows more. | PDF: “paste one request.” |
| PD-20 | The analysis endpoint always returns an analysis record with a status. The UI can poll the status if the model call outlives a serverless time limit. | Protects the demo from timeout failures. |

### 1. Complete Project Understanding

#### 1.1 What BriefReady is

BriefReady is an AI-powered requirement clarification and client–developer collaboration platform. A freelancer or small team pastes one vague client request. BriefReady returns a reviewed, evidence-backed draft brief that separates:
Confirmed: what the client explicitly said and that is concrete enough to act on.
Unclear: what the client mentioned but left open to interpretation (for example “modern”, “quickly”).
Missing: decisions the request never settles (for example the number of pages).
The team then publishes a short list of plain-language questions, the client answers in a portal, the AI re-analyzes, the brief is edited and versioned, and both sides approve the scope. Tasks, progress and shared files keep everyone aligned after approval.
Tagline: From one vague client request to a clear, agreed project scope. Principle: No guessing. No hidden assumptions. Clear requirements. Shared understanding.
The value is not writing a brief. It is refusing to guess. Every line of output either traces back to the client’s own words or is clearly shown as unresolved.
#### 1.2 The problem

Freelancers and small teams receive project requests by chat, email or calls. Requests often omit pages, features, content, deadline or the definition of done.
When the builder guesses, builder and client expect different results. Example: “Build a modern website quickly” does not say how many pages, what the site must do, who supplies content, or what “quickly” means.
Those details should be clarified before work begins, not silently invented by a tool.
Evidence [PDF]. PMI (2014): 47% of unsuccessful projects missed goals because of inaccurate requirements management. PMI (2017): inaccurate requirements were the second leading cause of failure (39%). iHire freelance report (2026, via SelfEmployed.com): unclear expectations or scope was the top freelancer challenge (36.1%), then poor client communication (35.6%). Limits: PMI figures describe organizations in general, and the freelancer figure is a secondary report.
Team’s own validation (planned, not done) [PDF]. 5–8 short interviews, a short survey, and tests on anonymised real requests comparing BriefReady’s labels with the interviewee’s judgement. No results may be claimed until they exist.
#### 1.3 Target users and setting [PDF]

| User | Needs | How BriefReady serves them |
| --- | --- | --- |
| Independent freelancers and individual developers | Decide quickly what to ask; keep a record if expectations differ; includes less experienced builders | Personal workspace, structured review, ready question list, saved briefs and approvals |
| Small teams and software agencies | Same reading of a request across people; parallel projects; clear ownership | Team workspace with roles, per-project assignment, shared brief, tasks, documents |
| Project managers | Turn requests into clear scope, assign work, keep client informed | Review and approve analysis, assign members, client progress view |
| Designers | Know confirmed visual requirements and references without reading chat threads | Access to assigned projects: requirements, design references, shared files |
| Clients (often non-technical) | Know what details to give, understand questions, see what was agreed and progress | Plain-language questions, own portal, progress, approvals, shared files |

Setting: small organisations or individuals without a business analyst; informal requests; remote work; one team runs several client projects; one person may be in several workspaces; one client may have several projects; clients are not technical, so the tool must not require technical knowledge from them.
#### 1.4 Proposed solution and core concept

Three pillars [PDF]:
AI Project Intelligence (the original problem statement): evidence-based extraction, Confirmed/Unclear/Missing labels, questions, re-analysis, editable brief and checklist.
Team and Client Collaboration: individual and team workspaces, roles, project assignment, client invitation and portal, answers and scope approval.
Basic Project Delivery: tasks and progress, shared documents, activity history, locked approved scope.
The five-step method [PDF]: Analyze (AI extracts structured items; a local scanner flags vague terms) → Review (each item labelled and linked to its quote; the developer checks) → Clarify (developer publishes plain-language questions; client answers; AI re-analyzes) → Agree (brief edited and versioned; both sides approve; locked version) → Deliver (tasks, progress, files; task completion is not deliverable approval).
Key design idea [PDF]: extract once, render by code. The AI produces only structured items. The brief, checklist and question list are rendered from those items by templates. This keeps the brief consistent with the labels, avoids a second AI call, and stops the brief from containing text the client never said.
Client-friendly clarification [PDF]. Clients get simple, non-technical questions. Technical recommendations (for example, for “I want a fast website”: performance targets, hosting, image optimisation, caching) are shown only to the developer, always labelled suggestions, never as client requirements.
Custom requirement breakdown [PDF]. Long requests (300+ words) are organised into standard modules, custom modules, sub-features, dependencies and unresolved decisions, with original wording preserved. Example: a request mentioning accounts, cart, payments, loyalty and referrals becomes modules E-commerce (standard), Online payments (standard), Loyalty points (custom) and Referral rewards (custom), with unresolved decisions asked as questions, not assumed.
#### 1.5 The three labels and the ten trust rules [PDF]

| Label | Definition | Evidence | Example |
| --- | --- | --- | --- |
| Confirmed | Explicitly stated and concrete enough to act on without interpretation | Exact quote required and verified | “customer login” |
| Unclear | Mentioned but open to interpretation, hedged or incomplete | Exact quote required and verified | “modern”, “would be nice” |
| Missing | A decision the request does not settle | None. Shows what triggered it, never invented evidence | Number of pages |

Extract, don’t invent. Only what is in the request can become Confirmed.
No quote, no Confirmed. Every Confirmed item needs a verified quote from the client’s own words (request or answer).
Hedged wording stays Unclear (“would be nice”, “maybe”, “something like”).
Implied features are asked, not assumed. A cart in an online shop is a question.
An unclear answer never becomes Confirmed on its own.
Brief and checklist use Confirmed items only. Everything else reads “To be confirmed.”
The original request is read-only. Every analysis and brief version is preserved.
AI recommendations are suggestions for the developer, never client requirements.
The source is always shown: client portal, developer-recorded (WhatsApp, email, phone) or “Added by you.”
People decide. The AI never approves, publishes or sends anything by itself.
#### 1.6 Complete user journey [PDF Section 4]

| # | Step | Who | What happens | Features |
| --- | --- | --- | --- | --- |
| 1 | Sign up | Any user | Registers with email and password, verifies email, chooses Individual Developer or Small Team. An individual gets a personal workspace automatically; a team owner creates a team workspace. | F13, F14 |
| 2 | Create project | Owner, Admin, PM | Enters project and client details, assigns team members, sends the client an email invitation. | F17, F18 |
| 3 | Analyze | Developer, PM | Pastes the original request (saved unchanged). AI extracts items; local scan flags vague terms. | F1–F3, F6 |
| 4 | Verify and review | System, then developer | Quotes are checked; labels, vague terms, missing decisions and module breakdown shown; developer edits the result. | F4, F5, F7, F8, F11 |
| 5 | Ask the client | Developer, PM | Reviews and publishes selected plain-language questions. Technical recommendations stay developer-only. | F9, F19 |
| 6 | Client answers | Client, or developer recording | Client answers in the portal. WhatsApp, email or phone answers are recorded by the developer and labelled with their source. | F18, F19 |
| 7 | Re-analyze | System (started by a person, PD-05) | New analysis version saved, earlier versions kept, changes highlighted. Unclear answers stay Unclear. | F12 |
| 8 | Update brief | Developer, PM | Reviews changes and edits the brief. Every save is a new version. | F10, F20 |
| 9 | Approve scope | Developer side and client | Approvals recorded with user, time and version. The approved version becomes read-only. | F21 |
| 10 | Tasks | PM, developers | Create and assign tasks with priority, due date and status. | F22 |
| 11 | Progress and files | Everyone authorised | Client sees progress (completed ÷ total tasks), stage and upcoming milestones; authorised members share files. | F23, F24, F25 |
| 12 | Scope changes | Developer and client | After approval, extra work needs a new brief version and a fresh approval. The full Change Request workflow is [FUTURE]; the MVP only supports new version plus fresh approval. | F20, F21 |

Invitation flows [PDF]. Team member: Owner or Admin enters email and role → invitation sent → member logs in or registers → accepts → joins the workspace. Client: developer creates a project and enters client information → platform generates a secure invitation → client receives it → verifies email → registers or logs in → joins the assigned project → opens the project dashboard. Tokens are single-use, bound to the invited email, stored hashed, expire, and can be revoked. One client account can accept invitations to several projects.
#### 1.7 How developer, team members and client interact

One workspace architecture serves everyone: an individual’s personal workspace is a workspace with one member. Workspace membership and project membership are separate. The role sets what a person can do; project assignment sets where. Owner and Admin see all workspace projects (to manage assignments); no other role gets automatic access to every project. Clients never see internal notes or unrelated workspace data.
| Capability | Owner | Admin | PM | Dev | Designer | Viewer | Client |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Workspace settings; delete workspace | Yes | — | — | — | — | — | — |
| Invite or remove members; change roles | Yes | Yes | — | — | — | — | — |
| Create projects; invite clients | Yes | Yes | Yes | — | — | — | — |
| Assign members to a project | Yes | Yes | Own | — | — | — | — |
| See a project | All | All | Own | Own | Own | Own | Own |
| Run AI analysis; edit requirements and brief | Yes | Yes | Own | Own | — | — | — |
| Publish questions; record external answers | Yes | Yes | Own | Own | — | — | — |
| Answer questions in the portal | — | — | — | — | — | — | Yes |
| See internal notes and AI recommendations | Yes | Yes | Own | Own | Own | Read | No |
| Approve scope | Yes | Yes | Own | — | — | — | Client side |
| Create and assign tasks | Yes | Yes | Own | — | — | — | — |
| Update task status | Yes | Yes | Own | Own | Own | — | — |
| Upload files | Yes | Yes | Own | Own | Own | — | Own |
| View progress and shared files | Yes | Yes | Own | Own | Own | Own | Shared |

“Own” means projects the member is assigned to. Example [PDF, illustrative]: workspace ABC Development Team has Project 1 (E-commerce Website: Alex PM, Rahul backend developer, Sam designer, Client A) and Project 2 (College Management System: Alex PM, John developer, Client B). Rahul and Sam cannot open Project 2; John cannot open Project 1; Client A sees only Project 1.
Relationships [PDF]. A user (profile) can belong to many workspaces with one role in each. A workspace has many projects; a project belongs to exactly one workspace. Clients are profiles with no workspace membership; they reach a project only through a project membership row created when they accept a project invitation. Analysis chain: project → original request → analysis version → requirements → questions → responses. A new response leads to a new analysis version. Briefs reference an analysis version; approvals reference a specific brief version. Files live in Supabase Storage; PostgreSQL holds only metadata and permissions.
#### 1.8 Worked example: “Build a modern website quickly” [PDF]

| Label | Item | Evidence quoted | Why |
| --- | --- | --- | --- |
| Confirmed | Deliverable: a website | “website” | Explicitly requested |
| Unclear | Design style | “modern” | Vague term; needs examples or references |
| Unclear | Timeline | “quickly” | Vague term, not a date |
| Missing | Number and type of pages | none (not invented) | Not stated |
| Missing | What the site must do | none | No features named |
| Missing | Who provides text, images, logo | none | Content responsibility not stated |
| Missing | Definition of done | none | No acceptance condition |

When an Unclear item already covers a decision (“quickly” covers the deadline), no separate Missing item is created.
Client questions (excerpt). High: Which pages do you need, and what should visitors be able to do? High: Is there a date by which you need it ready? Medium: You mentioned “modern”. Can you share one or two websites whose look you like? Medium: Who will provide text, photos and logo? Medium: How will we know the site is finished?
Draft brief (excerpt). Project overview: A website is requested (“website”). Confirmed deliverables: Website. Features: To be confirmed. Pages: To be confirmed. Design requirements: To be confirmed (client wrote “modern”). Timeline: To be confirmed (client wrote “quickly”; no date). Content responsibility: To be confirmed. Definition of done: To be confirmed.
Fixed brief sections [PDF]: Project overview · Confirmed deliverables · Features · Design requirements · Constraints · Timeline and dates · Content and other responsibilities · Definition of done · Open decisions.
#### 1.9 How the product works from beginning to end, and the final output

A person registers and verifies their email. A workspace exists (personal or team). Team owners invite members by email with a role.
A project is created inside the workspace with client details. Team members are assigned to the project. The client receives a single-use invitation and, after verifying and logging in, sees only that project in a portal.
The developer pastes the client’s request. The server saves it unchanged, calls the AI once, validates the JSON, verifies every quote by exact match against the source text, merges the built-in vague-term scan, applies missing-decision rules, ranks and caps questions (max 8 per round), and saves a new analysis version.
The developer reviews, edits or overrides items, and the brief, checklist and questions are rendered by templates from Confirmed items. Everything else reads “To be confirmed.”
The developer publishes selected questions. The client answers in the portal, or the developer records answers received on WhatsApp, email or phone with the source label.
The developer clicks re-analyze. A new version is saved, earlier versions are kept and changes are highlighted. Vague answers stay Unclear.
The brief is edited (each save is a version) and submitted for approval. Developer-side and client approvals are recorded with user, time and version; the approved version is locked.
The PM creates and assigns tasks. The client sees progress, stage and milestones. Authorised members upload and download files through short-lived signed URLs. An append-only activity history records important actions.
Expected final product and output [PDF]. A deployed web application (Next.js on Vercel, Supabase backend) whose outputs are: saved analysis versions with verified quotes; a reviewed, editable brief and deliverables checklist (copyable as Markdown or plain text); a ranked client question list; recorded answers with sources; versioned briefs and a locked, approved scope; tasks and a client progress view; private shared documents; and an audit trail. An approved brief is a shared record of scope, not a legal contract.
Known limitations stated openly [PDF]. The AI can still mislabel an item (a verified quote proves the wording exists, not that intent was understood), so a person reviews. Quality is reported only for requests actually tested. Payments, agreements, advanced change requests and integrations are outside this build.

### 2. Complete Functional Requirements

Feature IDs F1–F29 and scope labels come from PDF Section 5. Priorities (P0–P3) come from PDF Section 10; the mapping of each feature to a priority is derived from the feature names in that table. The owner is the developer (A, B or C) who builds it in this plan. Every feature depends on authentication and project access (Dev A) unless stated otherwise, so that dependency is not repeated in every row.
#### 2.1 Pillar 1: AI Project Intelligence

| Feature (priority, owner) | What it does and why | Who and how they interact | Backend and data | Output | Depends on |
| --- | --- | --- | --- | --- | --- |
| F1 Request input (P0, B) | Paste one request or load a sample; saved unchanged. Needed so every analysis has a read-only source of truth. | Owner, Admin, PM, Developer. Text area with word count, Load sample menu, Analyze button. Empty or over-length input is rejected with a clear message. | Input check (trim, about 1,500 words, empty or non-request detection). Insert into original_requests; no update or delete is ever allowed. | original_request_id | A (project access) |
| F2 Original-request panel (P0, B) | Original wording always visible and read-only; quotes highlighted and linked to their items. Lets the reviewer see evidence in context. | Team-side users. Click an item to highlight its quote; click a highlight to jump to its item. | Quote positions are computed in code (not by the AI) and stored with each requirement. | Highlighted read-only panel | F1, F5 |
| F3 Extraction of stated details (P0, B) | Extracts deliverables, features, constraints, dates and responsibilities only when stated, each with ID, quote and explanation. | Developer clicks Analyze; sees items appear grouped by kind. | One LLM call returns structured JSON; Zod validates; one automatic retry on invalid output; result stored on the analysis version and as requirements rows. | Structured item list | F1, LLM wrapper |
| F4 Confirmed / Unclear / Missing (P0, B) | Colour plus text label per item. Quote cited for Confirmed and Unclear; Missing never gets invented evidence. | Filter by label; badge always shows the word, not only a colour. | requirements.label, quote, quote_verified, review_status. | Labelled items | F3, F5 |
| F5 Quote verification and de-duplication (P0, B) | Every quote is checked against the source text; duplicates merged (one decision, one item). Enforces “no quote, no Confirmed.” | Invisible when it passes. Failures show “quote not verified” and cannot be Confirmed. | Server-side exact match ignoring case and spacing against the request or the client answer it cites; failed items are downgraded. Pure functions, unit-tested. | Verified or downgraded items | F3 |
| F6 Vague-term detection (P0, B) | Built-in vague-term list (modern, simple, fast, ASAP, quickly, professional, user-friendly, secure and more) plus the AI’s reading; vague quantities such as “a few pages”. Explains why each term needs clarifying. | Highlighted terms with a short reason; each becomes or upgrades an Unclear item. | Code scan merged with AI findings, de-duplicated. | vague_terms list and Unclear items | F3 |
| F7 Missing decisions (P0, B) | Fixed checklist (pages, features, content, deadline, definition of done) plus decisions triggered by named features, ranked and capped. If an Unclear item already covers a decision, no Missing item is added. | Developer sees Missing items with what triggered them. | Rule engine in code; ranking High/Medium/Low. | Missing items | F3, F6 |
| F8 Custom requirement breakdown (P0, B) | Long requests are organised into standard modules, custom modules, sub-features, dependencies and unresolved decisions with original wording preserved. | Module view alongside the flat list. | modules array in the validated result; each requirement carries a module_key. | Module breakdown view | F3 |
| F9 Client-friendly questions (P0, B generates; C publishes) | Plain-language questions, High/Medium/Low, simple answer options. Developer-only technical recommendations are kept separate and labelled suggestions. One question may cover several items; at most 8 per round. | Developer reviews, edits and selects questions (Dev C’s Questions page). Client sees only published questions. | Ranked and capped in code; stored as questions rows with status draft, linked to item keys. | Ranked question list | F3–F7 |
| F10 Editable brief and checklist (P0, B) | Fixed sections built from Confirmed items; everything else reads “To be confirmed.” Edit, add, delete; copy as Markdown or plain text. | Developer edits sections inline and copies the result to send to the client. | Rendered by templates (no second AI call); stored as project_briefs content. | Brief, checklist, copy text | F4, F20 |
| F11 Trust labels (P0, B; C for response sources) | “Client said”, “Added by you”, “quote not verified”, and response source labels (portal, recorded WhatsApp, email or phone). | Visible beside every item and every answer. | requirements.trust_source and quote_verified; client_responses.source. | Labels in UI | F4, F19 |
| F12 AI re-analysis (P1, B engine; C trigger button) | New client information creates a new analysis version; changes highlighted; earlier versions kept. Vague answers stay Unclear; only explicit answers with a verified quote can become Confirmed. | Developer clicks Re-analyze after answers arrive (PD-05); reviews every change before it feeds the brief. | New analysis_versions row with trigger = reanalysis; the answer text is the quote source; diff computed against the previous version. | New version and change highlights | F3–F7, F19 |

#### 2.2 Pillar 2: Team and Client Collaboration

| Feature (priority, owner) | What it does and why | Who and how they interact | Backend and data | Output | Depends on |
| --- | --- | --- | --- | --- | --- |
| F13 User authentication (P0, A) | Email and password registration, login, logout, email verification, forgot password, profile management, secure sessions. | Any user. Standard forms with labels and error messages. After login: team-side users go to the dashboard, clients to the portal. | Supabase Auth; profile row created automatically at registration; sessions in secure HTTP-only cookies. | Session and profile | Supabase config, email delivery |
| F14 Individual and team workspaces (P0 personal, P1 team, A) | One architecture for both. Individuals get a personal workspace automatically; team owners create team workspaces. | First login asks Individual Developer or Small Team. Workspace switcher for people in several workspaces. | workspaces, workspace_members (role per member). | Workspace and Owner membership | F13 |
| F15 Email-based team invitations (P1, A) | Owner or Admin invites by email with a role; expiry and revocation. | Owner or Admin enters email and role; invitee opens the link, logs in or registers, accepts. | workspace_invitations: random token stored hashed, single use, bound to the invited email, expiry timestamp, status (pending, accepted, revoked, expired). Link always copyable (PD-11). | Workspace member | F13, F16 |
| F16 Workspace member management (P1, A) | Roles Owner, Admin, Project Manager, Developer, Designer, Viewer; change roles; remove members. Proposed safeguard: the last Owner cannot be removed or demoted. | Owner and Admin use a members table with role dropdown and remove button. | Server checks plus RLS; changes recorded to activity history. | Updated membership | F14 |
| F17 Project-level team assignment (P1, A) | Members are assigned per project; workspace membership alone opens no project. | Owner, Admin and PM (own projects) pick members when creating or editing a project. | project_members (team rows). Owner and Admin see all workspace projects without a row. | Assigned team | F14, F16 |
| F18 Client invitation and portal (P1, A invitation; C portal pages) | Email invitation, verification, registration or login. The client sees only assigned projects and published content, in a separate portal view. | Developer creates a project with client details; client opens the link, verifies, registers or logs in, lands on the portal. | project_invitations (hashed, single use, bound to email, expiry, revocable); on accept, a project_members row with the client kind is created. One client account may join many projects. | Client membership and portal | F13, F17 |
| F19 Client question and answer workflow (P1, C) | Developer publishes questions; client answers; every answer stored with its source; developer can record WhatsApp, email or phone answers. | Developer: publish selected questions, record external answers. Client: answer in the portal using simple options or free text. | questions (draft, published, answered, closed); client_responses (answer, source, submitted_by, recorded_by). Answers are append-only. | Answers with sources | F9, F18 |
| F20 Database-backed brief with versions (P1, B) | Every save is a new version; developer review status; original request preserved; requirement linking. | Developer sees version history and can open any earlier version read-only. | project_briefs (version_no, analysis_version_id, content, status draft or in review or approved). | Brief versions | F10 |
| F21 Requirement and scope approval (P1, C; A adds the DB lock) | Developer-side and client approvals recorded with user, time and version; the approved version is immutable. | Developer side clicks Submit for approval then Approve. Client reviews the brief in the portal and Approves or Requests changes. | approvals (decision, role, comment, version_id); project_briefs.status updated through one contract function; a database trigger blocks edits to approved versions. | Locked, approved scope | F20, F18 |

#### 2.3 Pillar 3 and polish

| Feature (priority, owner) | What it does and why | Who and how they interact | Backend and data | Output | Depends on |
| --- | --- | --- | --- | --- | --- |
| F22 Basic task management (P2, C) | Create, assign, priority, due date; statuses Not Started, In Progress, Under Review, Completed, Blocked; a milestone flag. Task completion is not deliverable approval. | PM creates and assigns; assignees update status (see role matrix). | tasks table; role rules enforced in service and RLS. | Task list and board | F17 |
| F23 Basic progress tracking (P2, C) | Client view: progress = completed ÷ total tasks × 100, completed and pending counts, stage, upcoming milestones (tasks flagged as milestones). | Client and team open a progress panel. | Server computes aggregates (PD-08, PD-09); clients never read tasks directly. | Progress view | F22 |
| F24 Shared document storage (P2, C) | Private storage; six categories; PDF, DOCX, XLSX, PPTX, PNG, JPG, WEBP; signed URLs; size and type validation (planned 10 MB). | Upload with category and visibility; download through a short-lived link. | resources, resource_permissions; bytes only in Supabase Storage; validation on the server (PD-10, PD-13). | File list and downloads | F17 |
| F25 Project activity history (P2, C) | Append-only record of important actions (who, what, when, which item and version). | Read-only feed on each project. | activity_logs written through one helper by every module; update and delete blocked. | Audit trail | all modules |
| F26 Responsive layout, light and dark theme (responsive required; dark theme P3; all) | Usable on laptop and phone. Dark theme only if time. | Every page. | Tailwind and shadcn/ui tokens. | Responsive UI | A shell |
| F27 Live updates (P3, C) | Open pages refresh when answers or tasks change; the app must work without it. | Passive. | Supabase Realtime notices only; database stays the source of truth. | Auto-refresh | F19, F22 |
| F28 Google sign-in (P3, A) | Optional sign-in. | Extra button on login. | Supabase Auth Google provider. | Session | F13 |
| F29 Section 12 items | [FUTURE] Design studio, advanced change requests and milestones, agreements, payments, integrations. | Not built. Tables for these are not created. | — | — | — |

#### 2.4 Cross-cutting requirements [PDF]

Responsible AI: AI proposes, people decide. The user is told on the page that text is processed by an AI provider. Only request text and client answers are sent, never contact details.
Reliability: each analysis has a status; one retry for invalid output; an idempotency key stops the same request being analysed twice; user input is kept on failure; saved sample requests and results act as a demo fallback.
Accessibility: status always text as well as colour; forms labelled; keyboard operable; contrast checked; results reported in Round 3.
Limits: about 1,500 words per request; at most 8 questions per round; per-user rate limits on analysis, invitations and uploads.

### 3. Complete Technical Architecture

#### 3.1 Summary [PDF]

BriefReady is a modular monolith: one Next.js codebase that contains the UI and the server logic. There are no microservices. PostgreSQL is the source of truth. Validated AI results are written to the database and the workspace reads from it. Supabase Realtime only notifies open pages and the app works without it. The AI key stays on the server.
| Layer | Technology [PDF] | Role |
| --- | --- | --- |
| Frontend | Next.js and React, TypeScript, Tailwind CSS, shadcn/ui | Developer, team and client views from one codebase |
| Backend | Next.js Route Handlers and Server Actions, Zod | Permission checks, validation, AI calls, business logic |
| Database | Supabase PostgreSQL with Row Level Security | Relational source of truth |
| Authentication | Supabase Auth | Email and password, verification, reset, sessions (Google optional) |
| File storage | Supabase Storage | Private buckets, signed URLs |
| Realtime | Supabase Realtime (optional) | Change notices |
| AI | Claude Sonnet-class model through the Anthropic API behind one wrapper function | One structured-JSON call per analysis |
| Hosting | Vercel | Deploy from Git; environment variables hold keys |
| Testing | Vitest and end-to-end tests | Unit and flow tests |

#### 3.2 System context

Browser: team-side user  |  client portal user        | HTTPS        v +------------------ Vercel: Next.js modular monolith ------------------+ |  React UI (shadcn/ui) -> Route Handlers / Server Actions -> Services  | |            Zod validation + permission checks on every write          | +-----+------------------+--------------------+-----------------+-----+       |                  |                    |                 |       v                  v                    v                 v Supabase Auth     Supabase Postgres     Supabase Storage    LLM API (sessions, mail)  (RLS on every table)  (private buckets)   (server only)                         ^                         +-- Supabase Realtime (optional notifications)
#### 3.3 Frontend architecture

Framework: Next.js App Router with TypeScript in strict mode. Pages are server components by default; interactive parts are client components.
Three views, one codebase: the team workspace under the authenticated app area, and a separate client portal area. After login the user is routed by role (team-side to the dashboard, client to the portal). Navigation shows only what the role can do, but this is cosmetic; the server and RLS enforce access.
UI kit: Tailwind CSS and shadcn/ui. All needed shadcn components are installed once in Phase 0 so nobody edits the shared UI folder concurrently.
Data access: reads happen in server components through services using the user-scoped Supabase client (RLS applies). Writes and AI calls go through Route Handlers that are the documented contract (PD-04). Client components call typed fetch functions that live in each module’s client folder.
State: local React state and server data; no global store. Long operations (analysis) show a pending status and poll the analysis record (PD-20).
Mock mode: a dev-only switch makes each module’s client functions return fixtures (Section 6.5). It is disabled in production builds.
Accessibility and responsiveness: status badges use text plus colour; forms have labels; layouts work on phone and laptop.
#### 3.4 Backend architecture

Every module uses the same three layers:
Route Handler (thin): parse and validate input with Zod, identify the user, call one service function, return the standard envelope.
Service (business logic): checks role and project membership (second layer behind RLS), applies business rules, writes activity log entries.
Repository (data access): the only place that builds Supabase queries. Uses the user-scoped client by default so RLS applies.
The service-role client (bypasses RLS) exists in one file in the shared server kernel and may be imported only by an allow-listed set of services: invitation acceptance, profile creation helpers, the client progress aggregate, the activity-log writer and storage confirmation. ESLint blocks other imports.
#### 3.5 Database architecture [PDF Section 7]

Six groups: Identity and workspace; Project management and access; AI and requirements; Collaboration; Document management; Future modules (not created). Full table list, columns and write ownership are in Section 7.2; the per-table access rules that become RLS policies are in Section 7.3. Principles: default-deny RLS on every table; versions are never overwritten; approved brief versions are immutable in the database; activity logs are append-only; file bytes never live in PostgreSQL.
#### 3.6 Authentication and authorization

Authentication: Supabase Auth with email verification required before joining a workspace or project. Sessions use secure, HTTP-only cookies. A middleware refreshes the session and redirects anonymous users.
Authorization, layer 1 (server): every Route Handler and Server Action calls the guard functions from the shared kernel: identify the user, then check the capability for the project (Section 7.8).
Authorization, layer 2 (database): RLS policies on every table allow access only to workspace members, assigned project members, or the specific client of that project.
Two separate questions: workspace role decides what a person can do; project assignment decides where. Clients have a project membership but no workspace membership.
#### 3.7 AI integration and processing [PDF Section 5]

All AI code lives in Dev B’s module. Only one file talks to the vendor, so the model or provider can be swapped by editing it.
| # | Stage | What happens | File (in the analysis module) |
| --- | --- | --- | --- |
| 1 | Input check | Trim, enforce about 1,500 words, detect empty or non-request input; original saved unchanged | ai/input-check.ts |
| 2 | Extraction | One LLM call returns JSON: items, modules, vague terms, questions, and a separate developer-only recommendations list | ai/llm-client.ts and ai/prompts/ |
| 3 | Schema check | Zod validates; one automatic retry if invalid | ai/pipeline.ts |
| 4 | Quote verification | Exact-match check against the request or the client answer; positions computed in code; failures downgraded | ai/verifier.ts |
| 5 | Vague-term scan and clean-up | Built-in list merged with AI findings; de-duplicate; missing-decision rules; rank and cap questions | ai/vague-scanner.ts, decisions.ts, ranker.ts |
| 6 | Save as a version | New analysis version with a status; earlier versions never overwritten | server/repository.ts |
| 7 | Compare | On re-analysis, differences from the previous version highlighted | ai/differ.ts |
| 8 | Render | Brief, checklist and questions built from Confirmed items by templates | brief/renderers.ts |

Supporting design: the model id and key come from environment variables (PD-18); a fake LLM returns saved sample results so development, tests and the demo fallback never need the network; prompts are versioned and the prompt version is stored with each result; the request text and client answers are sent, never contact details.
Edge cases handled [PDF]: very short request (most items Missing, still useful questions); long request (300+ words, one pass, grouped into modules); hedged or vague answers (stay Unclear, may trigger a follow-up question); contradictions such as “one simple page” versus “a full marketplace” (Unclear with both quotes shown); expired, revoked or reused invitation (rejected with a clear message and a way to request a new one); AI error or timeout (clear message, safe retry, saved-sample fallback).
#### 3.8 API communication

JSON over HTTPS between browser and Route Handlers; standard envelope and error codes (Section 7.4); shared Zod schemas in the shared folder validate both request bodies and AI output; the browser never talks to the LLM and never holds the service-role key.
#### 3.9 File storage

Private Supabase Storage bucket; object path convention workspace_id/project_id/resource_id/file_name. Upload and download use short-lived signed URLs that the server issues only after a permission check; no public links. The server validates type (PDF, DOCX, XLSX, PPTX, PNG, JPG, WEBP) and size (planned 10 MB) before issuing an upload URL and again when the upload is confirmed (PD-10).
#### 3.10 Security and data access [PDF Section 8]

| Control | Built by | Proved by |
| --- | --- | --- |
| Role-based and project-level access control | A (policies, guards) | A’s RLS test suite |
| Row Level Security default-deny on every table | A (all policies), reviewed by table owner | Role-matrix tests signing in as each role |
| Server-side permission checks | Every dev in own services using A’s guards | Route tests |
| Email verification, secure sessions, hashed single-use expiring invitation tokens | A | Auth and invitation tests |
| Private storage, signed URLs, type and size validation | C (A reviews policies) | File tests |
| AI key kept on the server; rate limits; Zod on every request and AI result; safe retry with idempotency key | B (A provides rate-limit helper) | AI and abuse tests |
| Append-only audit log; immutable approved versions | A (triggers), C (writer and feed) | Trigger and API tests |
| Backups and one restore test before the demo | C with A | Restore log |
| Error monitoring | C (Vercel logs; optional tool) | Deployment check |

#### 3.11 Deployment architecture

| Branch | Environment | Notes |
| --- | --- | --- |
| feature branches | Vercel preview per Pull Request | Uses the shared staging Supabase project or a personal dev project |
| develop | Staging (Vercel preview alias) with the staging Supabase project | Integration testing happens here |
| main | Production (Vercel) with the production Supabase project | Updated only at release checkpoints; if the plan allows only one cloud project, staging doubles as the demo environment |

Environment variables (names proposed; values never committed): NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (browser-safe); SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, ANTHROPIC_MODEL, EMAIL_FROM and SMTP or provider key (server only); APP_BASE_URL (builds invitation links); INVITE_TTL_HOURS (proposed default 168); MAX_REQUEST_WORDS (1500), MAX_FILE_MB (10), MAX_QUESTIONS_PER_ROUND (8); MOCK_MODE (comma list of platform, analysis, collab; ignored in production); USE_FAKE_LLM (demo and test fallback). Dev A maintains .env.example; any new variable is added there in the same Pull Request that introduces it.
#### 3.12 Data flows between frontend, backend, database and AI

Flow 1: analysis
Developer UI --paste--> POST /api/projects/{id}/analyses   |                        | requireUser + requireProjectAccess(analysis.run)   |                        | input check; save original_requests (read-only)   |                        | create analysis_versions (pending, idempotency key)   |                        v   |                 AI pipeline (server) --> LLM API (one call) --> raw JSON   |                        | Zod check (1 retry) -> quote verifier -> vague scan + rules   |                        | write requirements + questions (draft); status = succeeded   <---- AnalysisDto -------+   (on failure: status = failed, input kept, safe retry)   UI reads items; brief, checklist and questions are rendered from Confirmed items
Flow 2: clarify, re-analyze, approve
Developer publishes questions --> questions.status = published --> Client portal reads published onlyClient answers --> client_responses (source = portal) --+Developer records WhatsApp, email, phone --> client_responses (source = recorded_*) --+                                                                                      vDeveloper clicks Re-analyze --> POST analyses {trigger: reanalysis} --> new version, changes highlightedDeveloper edits brief (new brief version) --> submit for approval   --> developer-side approval + client approval --> brief version locked (DB trigger)
Flow 3: file upload
User --1--> POST /api/projects/{id}/resources/upload-url (name, type, size, category)     <--2-- server checks permission and validates; resources row (pending); signed upload URL     --3--> PUT file directly to the private bucket     --4--> POST /api/resources/{id}/confirm --> server verifies object, size --> status = activeDownload: GET /api/resources/{id}/download-url --> permission check --> short-lived signed URL
How modules talk. Dev A’s platform module provides guards, workspace and project data to everyone. Dev B’s analysis module writes analysis, requirements, questions (draft) and briefs. Dev C’s collaboration module publishes questions, stores answers, records approvals, tasks, progress, files and activity, and calls B’s analysis endpoint for re-analysis. Modules communicate only through the HTTP contracts (Section 7.5), the exported service functions in each module’s index file (Section 7.9) and the shared database tables under the write-ownership rules (Section 7.2).

### 4. Complete Folder Structure

#### 4.1 Design principles

One module per developer. Business logic, UI components, server code and tests for a slice live in one module folder owned by one developer.
The routing folder is thin. Files under src/app only wire URLs to module code, so three people can add pages without editing each other’s files.
Shared contracts are frozen. The shared folder, contract documents and database baseline are written together in Phase 0 and then changed only through a contract Pull Request.
Placeholders first. In Phase 0 every route folder gets a placeholder page. Nobody has to edit shared navigation later; they only fill their own folders.
Modules talk through public interfaces. A module may import another module only through its index file. An ESLint rule enforces this.
#### 4.2 Directory tree (owner in brackets)

briefready/|-- .github/|   |-- CODEOWNERS                    [A] auto-requests the owner as reviewer|   |-- pull_request_template.md      [A]|   +-- workflows/ci.yml              [A] lint, typecheck, unit tests on every PR|-- docs/|   |-- MASTER_PLAN.md                [shared] this document|   |-- architecture.md               [C] final architecture note|   |-- services-and-apis-used.md     [C] every API, model, library, service|   |-- contracts/                    [shared, frozen at CP0]|   |   |-- db-schema.md  db-access-matrix.md  api-contract.md|   |   |-- ai-json-contract.md  error-codes.md  module-interfaces.md|   |   +-- CONTRACT_CHANGELOG.md|   +-- reports/                      test results, AI evaluation, contribution log|-- supabase/|   |-- config.toml                   [A]|   |-- migrations/                   timestamp_owner_topic.sql|   +-- seed/                         [A] test users, workspaces, projects; B and C add own files|-- tests/|   |-- rls/                          [A] permission and isolation tests|   +-- e2e/                          [C] Playwright flows|-- src/|   |-- middleware.ts                 [A] session refresh, redirects|   |-- app/                          routing layer only|   |   |-- layout.tsx  globals.css  error.tsx  not-found.tsx        [A]|   |   |-- (auth)/login register verify-email forgot-password reset-password   [A]|   |   |-- invite/workspace/[token]/  invite/project/[token]/       [A]|   |   |-- (app)/layout.tsx          [A] authenticated shell and navigation|   |   |-- (app)/dashboard/          [A]|   |   |-- (app)/settings/           [A] profile, workspace, members|   |   |-- (app)/projects/new/       [A]|   |   |-- (app)/projects/[projectId]/|   |   |   |-- layout.tsx page.tsx   [A] project shell, tabs, overview|   |   |   |-- analysis/  brief/     [B]|   |   |   +-- questions/ approvals/ tasks/ files/ activity/   [C]|   |   |-- (portal)/portal/layout.tsx    [A] client shell|   |   |-- (portal)/portal/...           [C] project list, overview, questions, brief, progress, files|   |   +-- api/|   |       |-- workspaces/ workspace-invitations/ project-invitations/ invitations/   [A]|   |       |-- projects/route.ts  projects/[projectId]/route.ts  members  client-invitations   [A]|   |       |-- projects/[projectId]/analyses  requirements  briefs   [B]|   |       |-- requirements/[id]                                    [B]|   |       |-- projects/[projectId]/questions approvals tasks progress resources activity   [C]|   |       +-- questions/  tasks/  resources/                       [C]|   |-- modules/|   |   |-- platform/                 [A]  auth/ workspaces/ members/ invitations/ projects/ email/|   |   |                                  components/ client/ index.ts|   |   |-- analysis/                 [B]|   |   |   |-- ai/                   input-check llm-client prompts/ pipeline verifier|   |   |   |                         vague-scanner decisions ranker differ fake-llm/|   |   |   |-- brief/                renderers templates versioning|   |   |   |-- server/               services and repository|   |   |   |-- components/ client/ samples/ eval/ index.ts|   |   +-- collab/                   [C]  questions/ approvals/ tasks/ progress/ resources/|   |                                      activity/ portal/ components/ client/ index.ts|   |-- server-core/                  [A] shared server kernel (activity.ts is [C])|   |   |-- supabase/ (browser, server, service-role)|   |   +-- auth.ts permissions.ts api.ts errors.ts rate-limit.ts logging.ts activity.ts|   |-- shared/                       [frozen contracts] types/ schemas/ permissions/ errors/|   |                                 constants/ fixtures/|   +-- components/ui/                [A] shadcn primitives, all installed in Phase 0|-- package.json tsconfig.json next.config.ts eslint and tailwind config vitest.config.ts   [A]|-- playwright.config.ts              [C]|-- .env.example                      [A]+-- README.md                         [A] skeleton, [C] final
#### 4.3 What belongs where

| Path | Purpose and code that belongs there | Owner | May interact with | Shared or independent |
| --- | --- | --- | --- | --- |
| docs/contracts/ | Written contracts: schema, access matrix, API, AI JSON, errors, interfaces | All (frozen at CP0) | Everyone reads | Shared |
| supabase/migrations/ | SQL files. Baseline written jointly in Phase 0 (tables by owner, applied by A). Later files named by owner | A applies; B and C author own-table changes | Everyone | Shared, append-only |
| supabase/seed/ | Test users for every role, two workspaces, projects, sample answers | A (B and C add own files) | Tests, demos | Shared |
| src/shared/types | Generated database types and hand-written domain types | A generates; contract PR to change | Everyone | Shared, frozen |
| src/shared/schemas | Zod schemas for every request, response and AI output | Authors per module, frozen at CP0 | Everyone | Shared, frozen |
| src/shared/permissions | The capability matrix (single source for server checks and UI) | A | Everyone | Shared, frozen |
| src/shared/fixtures | One JSON fixture per endpoint response, used in mock mode and tests | Author of each endpoint | Consumers | Shared, frozen |
| src/server-core | Supabase clients, guards (requireUser, requireProjectAccess), API envelope, error mapping, rate-limit helper, logging | A (activity.ts: C) | All server code | Shared |
| src/components/ui | shadcn primitives only | A | All UI | Shared, frozen |
| src/modules/platform | Auth, workspace, member, invitation, project, email logic and UI | A | Exposes index.ts | Independent |
| src/modules/analysis | AI pipeline, requirement and brief logic, analysis UI | B | Exposes index.ts | Independent |
| src/modules/collab | Questions and answers, approvals, tasks, progress, files, activity, portal UI | C | Exposes index.ts | Independent |
| src/app/(app)/projects/[projectId]/analysis and brief | Thin pages that render B’s components | B | A’s project shell | Independent leaf |
| src/app/(app)/projects/[projectId]/questions, approvals, tasks, files, activity | Thin pages that render C’s components | C | A’s project shell | Independent leaf |
| src/app/(portal)/portal/... | Client-facing pages | C (layout A) | A’s client shell | Independent leaf |
| src/app/api/... | Route Handlers grouped by owner (see tree) | per folder | Shared envelope helpers | Independent leaves |
| tests/rls | Sign-in-as-role tests for isolation, invitations, locks | A | Everyone’s tables | Independent |
| tests/e2e | Playwright demo path and permission paths | C | Whole app | Independent |
| modules/analysis/samples and eval | Sample requests, saved results (demo fallback), evaluation set | B | C uses samples in demos | Independent |

#### 4.4 Rules that keep three developers apart

CODEOWNERS maps every folder above to its owner, so GitHub requests the right reviewer and flags edits to someone else’s files.
Shared-kernel exception: activity.ts is the only file in server-core owned by C. A creates it as a no-op stub in Phase 0 with the final signature.
Dependencies (package.json): Dev A owns the file. Anyone else needing a package opens a tiny Pull Request that changes only package.json and the lockfile; it is merged within the hour.
Migrations: never edit a migration that is already on the develop branch. Add a new one. File names start with a timestamp and carry the owner letter, so two developers never create the same file name.
Environment variables: added to .env.example in the same Pull Request that introduces them.
UI primitives: if a missing shadcn component is needed, ask A; do not add it in your own feature branch.

### 5. Three-Developer Team Structure and Task Division

#### 5.1 How the split was decided

The architecture has three natural centres of gravity:
Identity, tenancy and security. Everything depends on knowing who the user is, which workspace they belong to, which project they may open and what the database allows. It is also where the most serious failure (data exposure) can happen.
The AI and requirement engine. This is the P0 core of the problem statement. Most of it is pure logic (quote verification, vague scanning, rules, ranking, rendering) that can be built and tested with no database and no other developer.
The collaboration and delivery loop. Client portal, question publishing and answers, approvals, tasks, progress, files and activity. It has the most client-facing UI and holds almost all P2 work, which can be cut first without harming the core.
Alternatives rejected:
Frontend / backend / AI layers. The frontend developer would own 25 or more pages and wait on two other people for every data call; the backend developer would hold RLS, invitations, Q&A, approvals, tasks and files; the AI developer could not show a result without the others. Every feature would need a three-way hand-off.
The PDF’s four members and five work packages. Needs four people.
Splitting by the three pillars. Pillar 2 (collaboration) is by far the largest and security-heavy; one developer would be overloaded and the other two idle.
The chosen split gives each developer a vertical slice with its own database tables, API routes, services and screens, so each can be demonstrated on its own and integration points are few and well defined.
#### 5.2 Dev A: Platform, Access and Security Lead

| Item | Detail |
| --- | --- |
| Primary responsibility | Everything that identifies a user, scopes them to a workspace or project and protects data: authentication, workspaces, members, invitations, projects, Row Level Security, the shared server kernel, repository tooling, database integrity triggers and email delivery. |
| Features | F13, F14, F15, F16, F17; F18 (invitation, verification, acceptance, portal shell); RLS for every table; database lock for F21; shell parts of F26; F28 if time (P3). |
| Tasks | J-01, J-05 (lead), J-02 identity and project tables; A-01 to A-13 (Section 9). |
| Files and folders | src/modules/platform, src/server-core (except activity.ts), src/app/(auth), invite, (app) shell, dashboard, settings, projects/new, project shell and overview, (portal) layout, api routes for workspaces, invitations and projects, supabase config, seed and security migrations, tests/rls, .github, config files, src/components/ui. |
| Technologies | Next.js, TypeScript, Supabase Auth and PostgreSQL (SQL for policies, helper functions, triggers), Zod, shadcn/ui, an SMTP or transactional email service, Vitest. |
| Deliverables | Baseline database applied with generated types; seeded users for every role; working kernel guards; registration to workspace to project flow; team and client invitations; RLS for all tables; immutability and append-only triggers; rate-limit helper; RLS and security test suite; security hardening notes. |
| Can build independently | Scaffold, kernel, baseline migrations, auth, workspace and project screens, RLS helper functions. Nothing in these waits for B or C once the contracts are frozen. |
| Must wait for | Only the per-table access rules from B and C, which are written at CP0. Later: C’s storage policies for review (D3-S1) and B and C’s final table changes for the full RLS test run. |
| Needs from others | B and C review RLS policies for their own tables (D2-S1). C’s real activity.ts at D2-S1 (A calls a stub until then). |
| Provides to others | Kernel guards and types and seeded users at CP1; project shell and routes at CP0 (placeholders) and CP2 (real); RLS policies; project and member APIs; client invitation acceptance (D2-S2). |
| Testing | Authentication, authorization and workspace isolation, invitations (expired, revoked, reused, wrong email), approved-version lock, append-only logs, rate limits. |

#### 5.3 Dev B: AI Intelligence and Requirements Lead

| Item | Detail |
| --- | --- |
| Primary responsibility | Turning a pasted request into verified requirement data and a brief: input check, LLM wrapper, prompts, schema validation, quote verification, vague-term scanner, missing-decision rules, module breakdown, question generation and ranking, re-analysis and diff, renderers, brief versions, and the analysis and brief screens. |
| Features | F1 to F12 (engine), F9 generation, F10, F11 labels, F20. |
| Tasks | J-04 lead, J-02 AI tables; B-01 to B-13 (Section 9). |
| Files and folders | src/modules/analysis/**, pages under projects/[projectId]/analysis and brief, api routes for analyses, requirements and briefs, AI sample and evaluation data, DDL drafts for the AI tables. |
| Technologies | TypeScript, Zod, Anthropic API (server side only), Vitest, Next.js, shadcn/ui. |
| Deliverables | Tested pipeline; fake LLM and saved samples; analysis UI with quote highlighting; question drafts; brief and checklist renderers; editable brief with versions and copy; re-analysis with change highlights; evaluation set and results. |
| Can build independently | The entire pipeline and its unit tests with the fake LLM; the analysis UI on fixtures; prompts and the evaluation set. No database is needed until persistence. |
| Must wait for | A’s baseline database, types and guards (CP1) before saving analyses; C’s response rows only for real re-analysis testing (fixtures cover it earlier). |
| Needs from others | A: guards, seed project, rate-limit helper. C: logActivity (stub is enough). |
| Provides to others | runAnalysis and the analysis endpoints; question draft rows; brief versions and status contract; sample results for demos; the label badge component. |
| Testing | AI accuracy rules (every Confirmed has a verified quote, hedged phrases never Confirmed, built-in vague terms always flagged, a vague answer never becomes Confirmed, at most 8 questions each linked to an item), pure-function unit tests, route tests, evaluation report. |

#### 5.4 Dev C: Collaboration, Delivery and Release Lead

| Item | Detail |
| --- | --- |
| Primary responsibility | The client-facing and delivery loop plus release: question publishing, answers and recorded answers, client portal pages, approvals, tasks, progress, files, activity history, end-to-end tests, Vercel deployment, documentation and the demo. |
| Features | F19, F21 (logic and UI), F18 portal pages, F22 to F25, F27 if time (P3), F11 response labels, F12 trigger button. |
| Tasks | J-03 lead, J-02 collaboration tables; C-01 to C-16 (Section 9). |
| Files and folders | src/modules/collab/**, src/server-core/activity.ts, portal pages, projects/[projectId]/questions, approvals, tasks, files and activity pages, matching api routes, tests/e2e, playwright config, docs/architecture.md, services list, README final, DDL drafts and storage policy for collaboration tables. |
| Technologies | Next.js, Supabase Storage (signed upload and download URLs), Zod, Playwright, Vercel, shadcn/ui. |
| Deliverables | Working Q&A with sources; client portal; approvals with lock; tasks; progress; file upload and download; activity feed; E2E test suite; staging and production deployment; architecture note; README; demo script and rehearsal. |
| Can build independently | Portal, question, task and file screens on fixtures; Zod schemas; progress maths; Vercel skeleton deployment; Playwright setup. |
| Must wait for | A’s baseline database (CP1); B’s analysis endpoint with trigger = reanalysis (D2-S2); B’s brief versions for real approvals (D2-S2); A’s client invitation for a real client signup (D2-S2). Seeded clients and fixtures cover the gaps. |
| Needs from others | A: guards, seeds, project shell, storage policy review. B: question draft rows, analysis endpoint, brief rows. |
| Provides to others | logActivity (stub at CP0, real D2-S1); the approval function; getProgress; deployment pipeline; E2E results. |
| Testing | Q&A and recording rules, approval states and lock, task role rules, progress maths, file permissions and validation, end-to-end demo path, responsive and accessibility checks. |

#### 5.5 Workload balance

| Dev | P0 work | P1 work | P2 work (cut first) | P3 | Cross-cutting | Approx. load |
| --- | --- | --- | --- | --- | --- | --- |
| A | Auth, personal workspace, saved projects | Team workspace, invites, roles, assignment, client invitation, RLS for everything | Project deletion | Google sign-in | Repo, CI, kernel, security tests | About 9 slots, front-loaded |
| B | F1–F11 complete | Re-analysis, brief versions | None | None | AI evaluation | About 9 slots, steady |
| C | None | Q&A, portal, approvals | Tasks, progress, files, activity | Realtime | E2E, deployment, docs, demo | About 9 slots; roughly 3 slots are P2 and cuttable |

If time slips, C’s P2 work shrinks first, freeing C to help A or B on the P0 and P1 critical path.
#### 5.6 Review pairing and mapping to the PDF work packages

Review pairing (PD-01): A’s Pull Requests are reviewed by C, B’s by A, C’s by B. Contract Pull Requests need all three. This also satisfies the PDF rule that a second member reviews every RLS policy: the table owner reviews A’s policies for their tables.
PDF mapping: WP1 AI and Prompt Design → Dev B. WP2 Backend and Database → Dev A (table definitions drafted by each owner). WP3 Frontend → split by slice; A owns shell and design tokens. WP4 Collaboration and Storage, and deployment → Dev C. WP5 Testing, Demo and Documentation → A (security tests), B (AI tests), C (E2E, demo, README).
Fourth team member: not assigned code ownership here. If available, the most useful help is the PDF’s planned validation (interviews, survey, real-request tests), accessibility checks and demo preparation [PROPOSED].

### 6. Parallel Development Strategy

#### 6.1 Principles

Contract first. For the first slot all three developers write and freeze the contracts together (Section 7). After CP0 nobody has to ask another developer what a field is called.
Pure logic first. The riskiest P0 work (quote verification, vague-term scan, rules, ranking, rendering) is plain functions with unit tests. It needs no database, no network and no teammate.
Mock the neighbour, not the contract. Anything owned by someone else is replaced by a fixture or stub that has exactly the contract shape, until the real module lands at a named checkpoint.
Vertical slices. Each developer owns screens, routes, services and tables for a slice, so most changes stay inside one owner’s folders.
Integrate early and often. Three checkpoints before the end of Day 2; small Pull Requests merged into the integration branch several times per day.
Stretch is last. P2 work never delays P0 or P1 work.
#### 6.2 Slot-by-slot plan

| Slot | Dev A (Platform) | Dev B (AI and requirements) | Dev C (Collaboration and release) | Checkpoint |
| --- | --- | --- | --- | --- |
| D1-S1 | Joint: J-01 repo and CI, J-02 to J-04 contract freeze, J-05 scaffold | Joint (leads J-04 AI contract) | Joint (leads J-03 API contract) | CP0 Contract freeze |
| D1-S2 | A-01 baseline database, types, seed; A-02 server kernel | B-01 AI schemas; B-02 vague scanner; B-03 quote verifier | C-01 schemas, fixtures, mock client; C-02 portal UI on fixtures |  |
| D1-S3 | A-03 authentication; A-04 RLS helpers and v1 policies | B-04 LLM wrapper, prompt, fake LLM; B-05 post-processing; B-06 analysis UI on fixtures | C-02 portal UI (finish); C-03 questions page on fixtures; C-04 Vercel skeleton, Playwright setup | CP1 Foundation |
| D2-S1 | A-05 workspace onboarding; A-06 projects and project shell | B-07 persistence and analysis routes; B-08 real LLM run and evaluation set; B-09 item review actions | C-05 Q&A backend and wiring; C-06 real activity logger | CP2 Vertical slice 1 |
| D2-S2 | A-07 team invitations and members; A-08 email and client invitation | B-10 renderers, brief versions, editor, copy; B-11 re-analysis and diff | C-07 re-analysis hand-off; C-08 approvals |  |
| D2-S3 | A-09 triggers and rate limits; A-10 RLS test suite | B-12 AI edge cases and failure handling | C-09 tasks; C-10 progress; C-13 E2E demo path | CP3 Core loop (Day-2 fallback release) |
| D3-S1 | A-11 project deletion and workspace settings; finish A-10 | B-12 finish; B-13 start evaluation report | C-11 files; C-12 activity feed; C-13 E2E continue | CP4 Feature freeze |
| D3-S2 | A-12 security hardening; A-13 staging database check | B-13 report; prompt freeze; bug fixing | C-14 responsive and accessibility; C-16 docs; C-13 full E2E; bug fixing | CP5 Release candidate |
| D3-S3 | A-13 production database check; final bug fixes | Demo data and fallback check; final bug fixes | C-15 production deploy, demo rehearsal; C-16 finish | CP6 Final verification |

Stretch tasks S-01 realtime (C), S-02 Google sign-in (A) and S-03 dark theme (A or C) start only if CP4 is reached early.
#### 6.3 Tasks that start at the same time

After CP0 these nine tasks have no dependency on each other and start together in D1-S2: A-01, A-02, B-01, B-02, B-03, C-01, C-02 (and, as soon as their inputs finish, A-03, B-04, C-03 in the next slot). B-02 and B-03 are pure functions. C-02 uses fixtures. A-01 and A-02 only need the frozen schema and the kernel signatures.
#### 6.4 Dependency matrix

| ID | Consumer task | Provider task | What must be ready | Ready by | Meanwhile (mock or work-around) | Blocks integration? |
| --- | --- | --- | --- | --- | --- | --- |
| DEP-01 | B-07, C-05 | A-01 | Baseline migrations applied on staging, generated types, seed data | CP1 | B-01 to B-06 and C-01 to C-04 use fixtures and pure functions; A merges the baseline early in D1-S2 so local databases can use it | Only persistence work |
| DEP-02 | B-07, C-05, C-11 | A-02 | Real guards (requireUser, requireProjectAccess) | CP1 | CP0 stub returns a seeded fixture user when MOCK_MODE is on (development only) | Real routes only, not UI |
| DEP-03 | B-07, C-05 | A-04 | RLS v1 policies on all tables | CP1 | Fixtures until policies land; A delivers identity and project policies first, B and C tables in the same slot | Real-data testing |
| DEP-04 | C-05, C-02 | A-01 | Seed: Owner, Admin, PM, Developer, Designer, Viewer, two clients, one outsider; two workspaces; two projects | CP1 | Fixtures | No |
| DEP-05 | C-05 | B-07 | Draft question rows created by analysis | CP2 | C writes its own seed file with sample draft questions | Only the end-to-end path |
| DEP-06 | C-07 | B-11 | POST analyses with trigger = reanalysis | End of D2-S2 | C builds the button against a fixture response of the same shape | CP3 loop until B-11 merges |
| DEP-07 | C-08 | B-10 | Brief rows with version and status | End of D2-S2 | Brief fixture and a SQL seed | Real approval test |
| DEP-08 | C-08 | A-09 | Trigger that locks approved briefs | D2-S3 | C’s service already refuses edits; the trigger adds database enforcement | No |
| DEP-09 | A-04 | J-02 (B and C access rules) | Per-table access rules | CP0 | None; this is why they are frozen at CP0 | Blocks A-04 if missing |
| DEP-10 | A-06 | J-05 | Placeholder pages for the project tabs | CP0 | None | No |
| DEP-11 | C real client login | A-08 | Client invitation acceptance | End of D2-S2 | Seeded client accounts for Days 1 and 2 | Invitation part of CP3 only |
| DEP-12 | C-11 | A-04, A-10 | Storage bucket policy reviewed | D3-S1 | C writes the policy in its own migration; A reviews in the same slot | File feature |
| DEP-13 | C-13 | All | Complete flow | CP3 | Write E2E tests per flow as each lands | No |
| DEP-14 | A-10 | B and C migrations | Tables and policies | CP1 onward | A adds tests per table as policies land | No |
| DEP-15 | C-15 | A-13 | Production database migrated and RLS verified | D3-S3 | Staging used for rehearsal | Production go-live |
| DEP-16 | A and B services | C-06 | Real logActivity | D2-S1 | No-op stub from CP0 with the final signature | No |
| DEP-17 | B-07 | Environment | ANTHROPIC key and model id | D1-S3 | USE_FAKE_LLM | No |
| DEP-18 | A-08 | PD-11 decision | Email provider chosen | D2-S1 | Copyable invitation link in the UI always works | No |

#### 6.5 Mock and placeholder strategy

| Provider | What consumers use meanwhile | Mechanism | Replace when |
| --- | --- | --- | --- |
| Authentication and guards (A) | A seeded fixture user with project access | requireUser stub in server-core when MOCK_MODE includes platform | CP1 |
| Any endpoint (A, B, C) | The endpoint’s fixture JSON | Typed client function in the module’s client folder returns src/shared/fixtures data when MOCK_MODE includes that module | The provider’s checkpoint |
| LLM vendor (B) | Saved sample results | Fake LLM keyed by input hash; also the permanent demo fallback | Never for tests; real model at D2-S1 |
| Re-analysis (B to C) | Fixture analysis response | Same mock switch | End of D2-S2 |
| Email (A) | Console transport and copyable link | Email adapter with a dev transport | A-08 |
| Activity log (C to A and B) | No-op stub with final signature | server-core/activity.ts | C-06 |

Rules for mocks: (1) every fixture must parse against its Zod response schema, and a contract test fails the build if one does not; (2) the production build refuses to start with MOCK_MODE set; (3) every Pull Request states whether it used mocks; (4) mocks are removed at the named checkpoint, not later.
#### 6.6 Quick reference

Require an agreed contract before starting: every cross-module call (all rows of Section 7.5), every table (7.2), the AI JSON (7.7).
Can continue while another developer works on a dependency: all UI work on fixtures; all pure AI functions; Q&A, task and file service logic against the schema; RLS tests per table as policies land; deployment skeleton.
Must wait for integration: the full loop (CP3), invitation acceptance by a real client, approval lock enforced in the database, file access across roles, production verification.
Never wait on a person: if blocked longer than 30 minutes, switch to the fixture, record the dependency ID in the Pull Request and continue.

### 7. Common Contracts and Integration Planning

#### 7.1 Contracts that must be frozen before development starts (CP0)

| # | Contract | Lead author | Reviewed by | Lives in | Done when |
| --- | --- | --- | --- | --- | --- |
| 1 | Database schema: tables, columns, types, enums, foreign keys | A (identity, projects), B (AI tables), C (collaboration tables) | All | docs/contracts/db-schema.md | Every column typed and every status value listed |
| 2 | Database access matrix per table (select, insert, update, delete) | Each owner for own tables; A consolidates | All | db-access-matrix.md | Every table has a rule for every role |
| 3 | Permission matrix (capabilities by role) | A | All | src/shared/permissions | Matches Section 1.7 exactly |
| 4 | API contract: endpoints, DTOs, envelope, error codes | Each dev for own endpoints; C consolidates | All | api-contract.md and src/shared/schemas | Every endpoint has request and response schema |
| 5 | AI JSON: raw model output, stored result, DTOs | B | All | ai-json-contract.md | Schema and one example agreed |
| 6 | Module interfaces: exported service functions | Each dev for own module | All | module-interfaces.md | Signatures listed |
| 7 | Fixtures: one response JSON per endpoint | Endpoint author | Consumers | src/shared/fixtures | Each parses against its schema |
| 8 | Authentication and guard behaviour | A | B, C | module-interfaces.md | Flow and error behaviour written |
| 9 | Naming and conventions | All | All | docs/contracts | See 7.2 and 7.4 |
| 10 | Environment variable list | A | All | .env.example | All names present |

#### 7.2 Database schema contract

Columns without a mark come from PDF Section 7. A dagger marks a column that is proposed because the PDF names the table but not every column. Conventions: uuid primary keys; created_at as UTC timestamp; status and label values stored as lowercase snake_case text with check constraints; versioned data is never deleted; row writes follow the writer column.
| Table (writer) | Columns |
| --- | --- |
| profiles (A) | id (same as the auth user id), email, full_name†, created_at† |
| workspaces (A) | id, name, type† (personal or team), created_by†, created_at† |
| workspace_members (A) | id, workspace_id, user_id, role (owner, admin, project_manager, developer, designer, viewer), created_at†; unique per workspace and user |
| workspace_invitations (A) | id, workspace_id, email, role, token_hash†, status† (pending, accepted, revoked, expired), expires_at†, invited_by†, accepted_at†, created_at† |
| projects (A) | id, workspace_id, name, description†, client_name†, client_email†, status† (active, archived), created_by†, created_at† |
| project_members (A) | id, project_id, user_id, member_kind† (team or client), project_role†, added_by†, created_at†; unique per project and user |
| project_invitations (A) | id, project_id, email, token_hash†, status†, expires_at†, invited_by†, accepted_at†, created_at† |
| original_requests (B) | id, project_id, text, created_by†, created_at†. Read-only after insert |
| analysis_versions (B) | id, project_id, original_request_id†, version_no, trigger† (initial or reanalysis), input_hash, idempotency_key† (unique per project), status (pending, succeeded, failed), result (validated JSON), error_message†, prompt_version†, created_by†, created_at |
| requirements (B) | id, project_id, analysis_version_id, item_key†, label (confirmed, unclear, missing), kind†, description, quote, quote_start†, quote_end†, evidence_source (request or response id), evidence_source_type†, quote_verified, trust_source† (client_said or added_by_you), module_key†, review_status, internal_note† |
| questions (B inserts, C updates) | id, project_id, analysis_version_id, text, priority† (high, medium, low), answer_options†, linked_item_keys†, status† (draft, published, answered, closed), published_by†, published_at†, created_at† |
| client_responses (C) | id, question_id, project_id†, answer, source (portal, recorded_whatsapp, recorded_email, recorded_phone), submitted_by, recorded_by, created_at |
| project_briefs (B writes content, C changes status through one function) | id, project_id, version_no, analysis_version_id, content, status (draft, in_review, approved), created_by†, approved_at, created_at† |
| approvals (C) | id, project_id, item_type, item_id, version_id, approved_by, role, side† (developer or client), decision (approved, changes_requested)†, comment, decided_at |
| tasks (C) | id, project_id, title, description†, assignee_id†, priority†, due_date†, status (not_started, in_progress, under_review, completed, blocked), is_milestone†, created_by†, created_at†, updated_at† |
| activity_logs (C, through the logger only) | id, workspace_id†, project_id, actor_id†, action†, entity_type†, entity_id†, version_id†, metadata†, created_at |
| resources (C) | id, project_id, uploaded_by, file_name, file_type, size, category, storage_path, status† (pending, active), created_at |
| resource_permissions (C) | id, resource_id, visibility† (team_only or client_shared), created_by†, created_at† |

Not created in this build [FUTURE]: designs, change_requests, milestones, agreements, payments. Milestones are tasks with is_milestone set.
#### 7.3 Database access matrix (basis for A’s RLS policies)

OA = Owner or Admin of the project’s workspace. PD = PM or Developer assigned to the project (OA included where stated). PT = any non-client project member. CL = the client of that project. Default is deny.
| Table | Select | Insert | Update | Delete |
| --- | --- | --- | --- | --- |
| profiles | Self and people who share a workspace or project | Self (automatic) | Self | None |
| workspaces | Members | Verified user via onboarding | Owner | Owner |
| workspace_members | Members of that workspace | OA through server | OA through server | OA (last Owner protected) |
| workspace_invitations | OA | OA | OA (revoke as status) | None |
| projects | OA, PT, CL | OA, PM | OA, PM own | Owner |
| project_members | OA, PT; CL sees own row | OA, PM own (team); server on client acceptance | None | OA, PM own |
| project_invitations | OA, PM own | OA, PM own | OA, PM own (revoke) | None |
| original_requests | PT | OA, PD | None | None |
| analysis_versions | PT | Server (OA, PD) | Server (status only) | None |
| requirements | PT | OA, PD | OA, PD | None |
| questions | PT; CL published and answered only | Server (B) | OA, PD | OA, PD while draft |
| client_responses | PT; CL own | CL on published questions; OA, PD recorded | None | None |
| project_briefs | PT; CL status in_review or approved only | OA, PD | Status by C function only; blocked once approved | None |
| approvals | PT, CL | OA, PM own (developer side); CL (client side) | None | None |
| tasks | PT (Viewer read only); CL none (PD-08) | OA, PM own | OA, PM own; status by roles in 1.7 | OA, PM own |
| resources | PT; CL only client_shared | Per upload rights in 1.7 | Uploader, OA | Uploader, OA, PM own |
| resource_permissions | Same as resources | Uploader, OA, PM own | Same | Same |
| activity_logs | OA all in workspace; PT own project; CL none | Server only | None (trigger blocks) | None (trigger blocks) |

#### 7.4 API conventions

Base path /api. JSON bodies and responses. snake_case field names (PD-03). Identifiers are uuids. Timestamps are ISO 8601 UTC strings.
Success envelope: an object with ok = true and a data field. Failure envelope: ok = false and an error object with code, message, optional details (field-level messages) and request_id. The shared helper in server-core builds both; nobody hand-writes them.
Every body is validated with its Zod schema before use. Unknown fields are rejected.
Analysis requests carry an idempotency_key. Repeating the same key returns the existing analysis (no second AI call).
No pagination in the MVP; lists are scoped by project and small.
| Error code | HTTP | Meaning |
| --- | --- | --- |
| UNAUTHENTICATED | 401 | No valid session |
| EMAIL_NOT_VERIFIED | 403 | Action requires a verified email |
| FORBIDDEN | 403 | Role or project membership does not allow the action |
| NOT_FOUND | 404 | Missing, or hidden from this user |
| VALIDATION_FAILED | 422 | Body or query failed its schema; details list the fields |
| CONFLICT | 409 | State conflict (for example a duplicate) |
| VERSION_LOCKED | 409 | The brief version is approved and immutable |
| INVITATION_INVALID | 410 | details.reason is expired, revoked, used, wrong_email or not_found |
| REQUEST_TOO_LONG | 422 | Over the word limit |
| UNSUPPORTED_FILE_TYPE | 415 | File type not allowed |
| FILE_TOO_LARGE | 413 | Over the size limit |
| RATE_LIMITED | 429 | Per-user limit hit |
| AI_INVALID_OUTPUT | 502 | Model output failed validation after one retry; input kept |
| AI_UNAVAILABLE | 503 | Model call failed or timed out; safe to retry |
| INTERNAL | 500 | Unexpected error; request_id logged |

#### 7.5 Endpoint catalogue

Paths use {id} placeholders. Roles use the abbreviations of Section 7.3. Field lists are the key fields; the full Zod schema lives in src/shared/schemas and must match.
Dev A endpoints (platform)
| Endpoint | Who may call | Request (key fields) | Response data |
| --- | --- | --- | --- |
| POST /api/onboarding/workspace | Verified user | workspace_type (personal or team), name | WorkspaceDto |
| GET /api/workspaces | User | none | WorkspaceDto list with my role |
| GET /api/workspaces/{id}/members | Members | none | MemberDto list |
| PATCH /api/workspaces/{id}/members/{memberId} | Owner, Admin | role | MemberDto |
| DELETE /api/workspaces/{id}/members/{memberId} | Owner, Admin | none | removed flag |
| POST /api/workspaces/{id}/invitations | Owner, Admin | email, role | InvitationDto with one-time link (shown once) |
| POST /api/workspace-invitations/{id}/revoke | Owner, Admin | none | InvitationDto |
| GET /api/invitations/preview | Public | query: kind, token | workspace or project name, masked email, status |
| POST /api/invitations/accept | Verified user | kind (workspace or project), token | workspace_id or project_id |
| POST /api/projects | Owner, Admin, PM | workspace_id, name, description, client_name, client_email, member_ids | ProjectDto |
| GET /api/workspaces/{id}/projects | Members (scoped) | none | ProjectDto list |
| GET /api/projects/{id} | Project members | none | ProjectDto with my_capabilities |
| PATCH /api/projects/{id} | Owner, Admin, PM own | name, description, client fields, status | ProjectDto |
| DELETE /api/projects/{id} | Owner | none | deleted flag (also removes files through C’s cleanup function) |
| GET, POST /api/projects/{id}/members; DELETE /api/projects/{id}/members/{userId} | Owner, Admin, PM own | user_id, project_role | MemberDto |
| POST /api/projects/{id}/client-invitations | Owner, Admin, PM own | email, name | InvitationDto with one-time link |
| POST /api/project-invitations/{id}/revoke | Owner, Admin, PM own | none | InvitationDto |

Dev B endpoints (analysis and brief)
| Endpoint | Who may call | Request (key fields) | Response data |
| --- | --- | --- | --- |
| POST /api/projects/{id}/analyses | Owner, Admin, PM own, Developer own | trigger (initial or reanalysis), request_text (initial only), idempotency_key | AnalysisDto (status pending, succeeded or failed) |
| GET /api/projects/{id}/analyses | Team-side | none | AnalysisSummaryDto list |
| GET /api/projects/{id}/analyses/{versionId} | Team-side | none | AnalysisDto with requirements, modules, vague terms, draft questions, recommendations |
| GET /api/projects/{id}/analyses/compare | Team-side | query: from, to | DiffDto (added, removed, changed items) |
| GET /api/projects/{id}/original-request | Team-side | none | OriginalRequestDto |
| POST /api/projects/{id}/requirements | Owner, Admin, PM own, Developer own | kind, label, description, quote | RequirementDto (trust_source added_by_you) |
| PATCH /api/requirements/{id} | Same | label, description, review_status, internal_note | RequirementDto; Confirmed without a verified quote is refused (PD-07) |
| POST /api/projects/{id}/briefs/generate | Same | analysis_version_id | BriefDto (new draft rendered from Confirmed items) |
| POST /api/projects/{id}/briefs | Same | content, analysis_version_id | BriefDto (every save is a new version) |
| GET /api/projects/{id}/briefs | Team-side; client sees in_review and approved only | none | BriefSummaryDto list |
| GET /api/projects/{id}/briefs/{briefId} | Same | none | BriefDto |
| GET /api/projects/{id}/briefs/{briefId}/export | Same | query: format (markdown or text) | format and text |

Dev C endpoints (collaboration and delivery)
| Endpoint | Who may call | Request (key fields) | Response data |
| --- | --- | --- | --- |
| GET /api/projects/{id}/questions | Team-side all; client published only | none | QuestionDto list with responses |
| PATCH /api/questions/{id} | Owner, Admin, PM own, Developer own (draft only) | text, priority, answer_options | QuestionDto |
| POST /api/projects/{id}/questions/publish | Same | question_ids | QuestionDto list |
| POST /api/questions/{id}/responses | Client | answer, selected_option | ResponseDto (source portal) |
| POST /api/questions/{id}/responses/recorded | Owner, Admin, PM own, Developer own | answer, source (recorded_whatsapp, recorded_email or recorded_phone) | ResponseDto |
| POST /api/projects/{id}/approvals/submit | Owner, Admin, PM own, Developer own | brief_id | BriefDto (in_review) |
| POST /api/projects/{id}/approvals | Owner, Admin, PM own (developer side); client | brief_id, decision, comment | ApprovalDto and resulting brief status |
| GET /api/projects/{id}/approvals | Team-side, client | none | ApprovalDto list |
| GET, POST /api/projects/{id}/tasks | Read: team-side. Create: Owner, Admin, PM own | title, description, assignee_id, priority, due_date, is_milestone | TaskDto |
| PATCH, DELETE /api/tasks/{id} | Per role matrix | any task field, status | TaskDto |
| GET /api/projects/{id}/progress | Team-side, client | none | ProgressDto |
| POST /api/projects/{id}/resources/upload-url | Per upload rights | file_name, file_type, size, category, visibility | resource_id and upload_url |
| POST /api/resources/{id}/confirm | Uploader | none | ResourceDto |
| GET /api/projects/{id}/resources | Per matrix | none | ResourceDto list |
| GET /api/resources/{id}/download-url | Per matrix | none | url and expires_in |
| DELETE /api/resources/{id} | Uploader, Owner, Admin, PM own | none | deleted flag |
| GET /api/projects/{id}/activity | Team-side | none | ActivityDto list |

#### 7.6 Shared DTO catalogue (key fields)

| DTO | Key fields |
| --- | --- |
| WorkspaceDto | id, name, type, my_role |
| MemberDto | id, user_id, full_name, email, role or project_role, member_kind |
| ProjectDto | id, workspace_id, name, description, client_name, client_email, status, stage, my_capabilities |
| InvitationDto | id, email, role, status, expires_at, link (only when just created) |
| AnalysisDto | id, project_id, version_no, trigger, status, error_message, prompt_version, created_at, requirements, modules, vague_terms, questions, recommendations |
| RequirementDto | id, item_key, label, kind, description, quote, quote_start, quote_end, quote_verified, evidence_source_type, evidence_source_id, trust_source, module_key, review_status, internal_note |
| QuestionDto | id, text, priority, answer_options, linked_item_keys, status, published_at, responses |
| ResponseDto | id, question_id, answer, source, submitted_by, recorded_by, created_at |
| BriefDto | id, version_no, status, analysis_version_id, content, approved_at, created_at |
| ApprovalDto | id, brief_id, version_no, side, role, decision, comment, approved_by, decided_at |
| TaskDto | id, title, description, assignee_id, priority, due_date, status, is_milestone |
| ProgressDto | percent, completed, pending, total, stage, upcoming_milestones (id, title, due_date, status) |
| ResourceDto | id, file_name, file_type, size, category, visibility, status, uploaded_by, created_at |
| ActivityDto | id, actor, action, entity_type, entity_id, version_id, created_at |

Brief content shape. content holds a list of sections in the fixed order of the PDF (overview, deliverables, features, design, constraints, timeline, responsibilities, definition_of_done, open_decisions) plus a checklist list. Each entry has text, state (confirmed or to_be_confirmed), source_item_key (when confirmed) and an optional note such as the quoted vague word. The same shape is used by the editor, by exports and by the client portal view.
#### 7.7 AI JSON structures

Raw model output (validated by Zod, one retry on failure)
| Field | Rules |
| --- | --- |
| schema_version | Fixed string, currently 1.0 |
| items[] | id (I-001 style, unique); label (confirmed, unclear, missing); kind (deliverable, feature, constraint, date, responsibility, design, content, scope, other); title; description; quote (required and non-empty for confirmed and unclear, must be null for missing); why (short reason); decision_key and trigger (for missing); module_key (optional) |
| modules[] | key; name; type (standard or custom); sub_item_ids; depends_on (module keys); unresolved_item_ids |
| vague_terms[] | term; quote; reason |
| questions[] | id (Q-001 style); text in plain non-technical language; priority (high, medium, low); linked_item_ids (at least one); answer_options (up to four short options, may be empty) |
| recommendations[] | id; text; linked_item_ids. Developer only, never shown to clients |

{  "schema_version": "1.0",  "items": [    { "id": "I-001", "label": "confirmed", "kind": "deliverable", "title": "Deliverable: a website", "quote": "website", "why": "Explicitly requested." },    { "id": "I-002", "label": "unclear", "kind": "design", "title": "Design style", "quote": "modern", "why": "Vague term; needs examples." },    { "id": "I-003", "label": "missing", "kind": "scope", "title": "Number and type of pages", "quote": null, "decision_key": "pages", "trigger": "A website was requested; no pages named." }  ],  "modules": [],  "vague_terms": [ { "term": "modern", "quote": "modern", "reason": "No defined meaning." } ],  "questions": [ { "id": "Q-001", "text": "Which pages do you need?", "priority": "high", "linked_item_ids": ["I-003"], "answer_options": [] } ],  "recommendations": []}
Stored result (after server processing). Same structure with additions computed in code, never by the model: per item quote_verified, quote_start, quote_end, evidence_source_type (request or response), evidence_source_id, trust_source, and when downgraded the original label and a reason (for example quote not found); per vague term a source of builtin or ai; and a meta block with prompt_version, model, generated_at and input_hash. Only this stored shape reaches the database and the UI.
Hard rules enforced by the validator: Confirmed or Unclear without a non-empty quote is invalid; a quote that fails the exact-match check downgrades the item and clears Confirmed; Missing items carry no quote; every question links to at least one existing item; ids are unique; after clean-up at most 8 questions remain per round.
#### 7.8 Authentication and authorization flow

Register. Supabase Auth creates the user and sends a verification email. A database trigger creates the profile row. The user cannot join a workspace or project until the email is verified.
Login. A secure HTTP-only cookie holds the session; middleware refreshes it and sends anonymous visitors to the login page.
Onboarding. A user with no workspace membership who is not a client is asked to choose Individual Developer or Small Team. The server creates the workspace and an Owner membership (a personal workspace has exactly one member).
Routing. A user with only client project memberships goes to the portal; everyone else goes to the dashboard.
Guard behaviour. requireUser returns the user or fails with UNAUTHENTICATED. requireProjectAccess(project_id, capability) loads the user’s workspace role and project membership, evaluates the capability with its scope (all, own or shared) from the shared permission matrix, and returns the user, project, role and member kind, or fails with FORBIDDEN. For people who have no access at all it fails with NOT_FOUND, so project existence is not leaked.
Invitation acceptance. The user must be logged in with a verified email. The server hashes the presented token and looks it up; it checks status pending, not expired, and that the invited email equals the user’s verified email (otherwise INVITATION_INVALID with the matching reason). Acceptance marks the invitation used in the same transaction that creates the membership, so a token cannot be reused. A client acceptance creates a project membership of kind client.
Second layer. Every query runs with the user-scoped client, so RLS applies even if a service check were missed.
#### 7.9 Module interfaces and boundaries

| Module | Exported through index | Purpose | Used by |
| --- | --- | --- | --- |
| platform | requireUser, requireVerifiedEmail, requireProjectAccess, can(role, capability, scope), enforceRateLimit(user_id, bucket), listProjectMembers(project_id) | Identity, access, assignee lists, rate limits | B, C |
| analysis | runAnalysis(project_id, trigger, request_text, idempotency_key, user); getAnalysis; getLatestBrief; renderBrief(content, format); components LabelBadge and BriefView | Analysis engine and read-only brief display | C (BriefView in portal and approvals; runAnalysis through the HTTP route for re-analysis) |
| collab | logActivity(entry); getProgress(project_id); cleanupProjectFiles(project_id) | Audit logging, progress, deletion support | A (logActivity, cleanupProjectFiles), B (logActivity) |

Boundary rules: (1) import another module only from its index file (ESLint enforced); (2) the service-role client is imported only by the allow-listed services in Section 3.4; (3) each table has one writer module, except these documented shared tables: questions (B inserts the AI columns; C updates text edits and lifecycle), project_briefs (B writes content and creates versions; C changes status through one function; A’s trigger blocks edits once approved), project_members (A writes; C and B only read), client_responses (C writes; B reads as re-analysis input); (4) UI components import only their own module and the shared UI folder.
#### 7.10 Contract change process

Any change to a contract document, shared schema, shared type, fixture, permission matrix or baseline schema is a Pull Request labelled contract-change that updates the document, the Zod schema, the fixture and CONTRACT_CHANGELOG in one go.
Additive changes (a new optional field, a new endpoint) need one approval from a consumer and are merged within the hour.
Breaking changes (rename, remove, type change, enum value removed) need approval from all three and a migration note in the changelog.
After CP2, prefer adding a field over changing one.
Consumers update their mocks in the same slot. A contract test fails the build if a fixture no longer matches its schema.
#### 7.11 Temporary implementations

Any mock, stub or placeholder is marked with a code comment TODO(DEP-xx) naming the dependency it waits for, so the team can search for them at each checkpoint. A checkpoint cannot pass while a TODO for a dependency due at that checkpoint remains. Mock rules are in Section 6.5.
#### 7.12 Integration checkpoints

| CP | When | What should be ready | Developers | What is connected | What is tested | Must pass to move on |
| --- | --- | --- | --- | --- | --- | --- |
| CP0 Contract freeze | End D1-S1 | Repository, branches, protection and CI; contracts 1 to 10 merged; fixtures; scaffold with placeholder pages and kernel stubs | A, B, C | Nothing yet; each developer runs the app locally in mock mode | Typecheck, lint, unit tests green; every fixture parses against its schema | Three approvals on the contract Pull Request; no open TODO inside contracts |
| CP1 Foundation | End D1-S3 | A: baseline database on staging, generated types, seed, real kernel, auth, RLS v1. B: pipeline unit-tested with fake LLM; analysis UI on fixtures. C: portal and questions UI on fixtures; Vercel skeleton; Playwright set up | A, B, C | B and C switch from stub guards to real guards and generated types; seed data available | Register, verify, login on staging; three cross-workspace read attempts blocked; unit tests per task; develop builds on Vercel | All of these green; B and C can read the seeded project through guarded routes |
| CP2 Vertical slice 1 | End D2-S1 | Workspace onboarding; project creation and shell; analysis saved with real LLM; draft questions; Q&A backend; real activity logger | A, B, C | Project shell hosts B’s and C’s pages; B’s draft questions appear on C’s page; logActivity real | Create or open project, paste sample, items with verified quotes, drafts, publish, seeded client sees question; same idempotency key twice gives one AI call | Path demonstrated on staging; every Confirmed item on 5 samples has a verified quote; no RLS leak on the path |
| CP3 Core loop (Day-2 fallback) | End D2-S3 | Paste, analyze, publish, client answers, re-analyze, edit brief, submit, both approve, locked; team and client invitations (at least copyable link); tasks and progress started | A, B, C | Re-analysis button to B’s endpoint; approvals to brief versions; DB lock trigger; real client invitation | Playwright demo path; RLS suite for P0 and P1 tables; approved version refuses edits through API and direct update; invitation negative cases | Demo path green on staging; no open severity-1 or 2 defects; develop merged to main and tagged v0.9-core |
| CP4 Feature freeze | End D3-S1 | Tasks, progress, files, activity, project deletion merged; every contract endpoint implemented or listed as cut | A, B, C | File upload and download across roles; activity hooks from all modules | File permission tests; progress maths; activity entries for key events | Staging healthy; remaining bugs triaged with owner and severity; no new features after this point |
| CP5 Release candidate | End D3-S2 | Full regression run; hardening done; documentation drafted | A, B, C | develop to main Pull Request opened | Unit, RLS, E2E, AI evaluation, keyboard and contrast checks, responsive check, restore test | Zero open severity-1 or 2 defects; test report and evaluation results committed |
| CP6 Final verification | End D3-S3 | Production deployed from main; README and architecture note; demo script | A, B, C | Production Supabase, Vercel, LLM key | Smoke test on production; demo rehearsed twice including the fake-LLM fallback | Demo path green on production; release tagged v1.0 |

### 8. GitHub Collaboration and Branching Strategy

#### 8.1 Repository setup (Dev A, during J-01)

Dev A creates one private repository named briefready under the team’s GitHub account or organization and adds Dev B and Dev C with Write access.
Dev A pushes the initial commit (README skeleton, .gitignore, .env.example, docs/MASTER_PLAN.md) to main and creates develop from it.
Dev A turns on branch protection (below), adds CODEOWNERS and the Pull Request template, and the CI workflow (lint, typecheck, unit tests).
Repository settings: squash merge allowed for feature branches into develop; merge commit allowed for develop into main; delete branch after merge; no direct pushes to main or develop.
Secrets (Supabase, Anthropic, email, Vercel) are never committed. .env.local is git-ignored; .env.example lists names only.
git init -b maingit add .git commit -m "chore: initial repository"git remote add origin git@github.com:TEAM/briefready.gitgit push -u origin maingit switch -c developgit push -u origin develop
Others then clone and start from develop:
git clone git@github.com:TEAM/briefready.gitcd briefreadygit switch develop
#### 8.2 Branch structure

| Branch | Purpose | Created by | Lifetime | Protection |
| --- | --- | --- | --- | --- |
| main | Always deployable. Production. Receives only release Pull Requests from develop at CP3, CP5 and CP6 | Dev A | Permanent | Pull Request required, CI required, no force push, no deletion |
| develop | Integration branch. Staging deploys from here. Every feature merges here first | Dev A | Permanent | Pull Request required, one approval, CI required, branch must be up to date, no force push |
| a/A-05-workspace-onboarding | Individual developer branch for one task. Prefix a, b or c shows the owner; the task ID shows the work | The developer | Hours, never longer than one slot | Free to force-push with lease (own branch only) |
| contract/<topic> | Contract changes (schema, API, AI JSON, permissions) | Any developer | Under one hour of review | Needs all three approvals |
| fix/<dev>-<id>-<slug> | Bug fixes after CP3 | The developer | Hours | As feature branches |

There are no long-lived personal branches. A personal branch that lives for a day drifts away from develop and turns the final merge into a crisis. One task, one branch, one Pull Request.
#### 8.3 Commit conventions

Format: type(scope): short imperative summary [TASK-ID]
| Part | Allowed values |
| --- | --- |
| type | feat, fix, test, docs, chore, refactor, db (migration or policy), contract |
| scope | platform, analysis, collab, shared, db, ui, ci, e2e, docs |
| task | The roadmap ID such as B-03 |

Examples: feat(analysis): exact-match quote verifier [B-03]; db(collab): add resources and storage policy [C-11]; contract(shared): add recorded source to ResponseDto [J-03]. Commit at every green state (small, reviewable commits). Never commit secrets, generated build output or large unrelated reformatting.
#### 8.4 Daily workflow with commands

Start a task
git switch developgit pull origin developgit switch -c b/B-03-quote-verifier
Work and commit
git add src/modules/analysis/ai/verifier.ts src/modules/analysis/ai/__tests__/verifier.test.tsgit commit -m "feat(analysis): exact-match quote verifier [B-03]"
Add files by name, not with git add . , so nothing outside your owned folders slips in. Check with git status and git diff --stat before every commit.
Sync with develop (at least every two hours and always before opening a Pull Request)
git fetch origingit rebase origin/developnpm run lint && npm run typecheck && npm test
Push
git push -u origin b/B-03-quote-verifier          # first pushgit push --force-with-lease                        # after a rebase, own branch only
After the Pull Request is merged
git switch developgit pull origin developgit branch -d b/B-03-quote-verifier
When to push and when to open a Pull Request
Push at the middle and end of every slot, even unfinished work, so nothing lives only on one laptop.
Open a draft Pull Request on the first push of a task so the team can see it. Mark it ready when the completion criteria in Section 9 are met.
Unfinished but safe work (behind mock mode, no contract change) may be merged at the end of a slot if CI passes and it does not break develop.
Keep Pull Requests small, ideally under about 400 changed lines.
#### 8.5 Pull Requests and code review

The Pull Request template asks for: task ID; what changed and why; whether a contract is affected; mocks used (list DEP IDs); tests added and run; screenshots for UI; whether a migration is included; and a checklist (lint, typecheck and tests pass; no secrets; no files outside my owned folders, or the owner approved; fixtures updated if a response shape changed; trust rules respected).
Review pairing: A’s Pull Requests are reviewed by C, B’s by A, C’s by B. Contract Pull Requests and release Pull Requests need all three. The reviewer checks: contract compliance, ownership boundaries, permission checks on every write, RLS impact, the trust rules, and tests. Review response time is 60 minutes during a slot. If the reviewer is silent after 60 minutes the author pings in the team chat and, if the Pull Request touches only the author’s own folders, the third developer may review instead.
#### 8.6 Merge permissions

| Action | Who | Condition |
| --- | --- | --- |
| Merge a feature Pull Request into develop | The author (squash merge) | One approval, CI green, branch up to date |
| Merge a contract Pull Request into develop | The author | Three approvals |
| Merge develop into main | Dev A | All three developers confirmed the checkpoint conditions in Section 7.12; CI green; merge commit |
| Tag a release | Dev A | Immediately after the release merge |
| Revert a merge that broke develop | The author of that merge, or whoever notices first | Within 30 minutes; see 8.8 |

#### 8.7 Handling merge conflicts

Prevention is the main defence: one owner per folder, thin routing files, frozen shared folders, small Pull Requests and frequent syncing. When a conflict still happens:
git fetch origingit rebase origin/develop# open each conflicted file, keep both sides’ intent, then:git add path/to/filegit rebase --continue# if it goes wrong: git rebase --abort
Specific cases:
File you do not own: do not resolve it alone. Message the owner, agree the result, then continue.
package-lock.json: never merge by hand. Take develop’s version and reinstall: git checkout origin/develop -- package-lock.json, then npm install, then commit.
Generated database types: regenerate with the project script instead of merging by hand.
Migrations: two migrations touching the same table are sequenced by agreement; never edit a migration that is already on develop.
.env.example: keep both developers’ lines.
#### 8.8 Synchronizing and integration testing

Every merge into develop triggers CI and a staging deployment. From CP2 onward a short Playwright smoke test runs against staging after each merge.
Stop the line: if develop is red or staging is broken, the author of the latest merge fixes it or reverts it within 30 minutes with git revert on the squash commit. Nobody merges anything else until develop is green again.
Everyone pulls develop at the start of every slot.
#### 8.9 Release and final merge

At CP3, CP5 and CP6, Dev A opens a Pull Request from develop to main titled release: CP3 core loop (and so on), pastes the checkpoint conditions as a checklist, and all three tick it. After the merge:
git switch maingit pull origin maingit tag -a v0.9-core -m "Core loop: P0 and P1"git push origin v0.9-core
Then open a small Pull Request from main into develop so develop contains the release merge commit. Final tag: v1.0 after CP6. Emergency fix on production (Day 3 only): branch fix/... from main, Pull Request into main, then main into develop.
Never: push directly to main or develop; force-push a shared branch; merge your own Pull Request without approval and green CI; commit .env files; run formatters over files you do not own.

### 9. Complete Development Roadmap

#### 9.1 How to read this roadmap

Task IDs: J = joint, A, B, C = owner, S = stretch. Slots and checkpoints are defined in 0.3 and 7.12.
Default Git action for every task: branch from develop named owner-prefix/TASK-ID-slug, open a draft Pull Request on first push, review per 8.5, squash merge into develop. The Git column lists only exceptions.
Parallel means the task can run at the same time as other tasks in the same slot. Dependencies reference task IDs or DEP IDs from Section 6.4.
Testing means automated tests unless stated; every task also runs lint and typecheck.
#### 9.2 Phase 0: Contracts and scaffold (D1-S1, all)

| ID | Task | Dev | Depends on | Parallel | Input to output | Done when | Git |
| --- | --- | --- | --- | --- | --- | --- | --- |
| J-01 | Repository and workflow: repo, main and develop, branch protection, CODEOWNERS, PR template, CI | A (all join) | None | Yes | This plan to a protected repo with green CI | All three can clone, branch and open a checked PR | Initial push to main; develop created |
| J-02 | Freeze database schema and access matrix (A identity and projects, B AI tables, C collaboration tables; cross-review) | A, B, C | None | Yes | Sections 7.2 and 7.3 to db-schema.md and db-access-matrix.md | Every table, column, enum and foreign key reviewed; each owner confirms their access rules | Contract PR, three approvals |
| J-03 | Freeze API contract, envelope, error codes, module interfaces (C consolidates) | A, B, C | J-02 enums | Mostly | Section 7 to api-contract.md, error-codes.md, module-interfaces.md, schema skeletons | Every endpoint has request and response schema | Contract PR |
| J-04 | Freeze AI JSON contract and one fixture per endpoint (B leads) | A, B, C | J-03 | Mostly | Section 7.7 to ai-json-contract.md and fixtures | Contract test: every fixture parses against its schema | Contract PR |
| J-05 | Scaffold: Next.js, strict TypeScript, Tailwind, all shadcn components, ESLint boundary rule, Vitest, folder tree with placeholder pages, kernel stubs, mock switch | A | J-01, J-03 | Partly | Contracts to runnable app | npm run dev shows a placeholder for every route; lint, typecheck, tests pass | PR to develop; closes CP0 |

#### 9.3 Phase 1: Foundation (D1-S2 and D1-S3)

| ID | Task | Dev | Slot | Depends on | Parallel | Input to output | Done when | Git |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-01 | Supabase projects; baseline migrations for all tables with RLS enabled; type generation script; seed (every role, two clients, one outsider, two workspaces, two projects) | A | D1-S2 | J-02 | Yes | Schema to a working database and types | Fresh reset succeeds; types compile; seeded users can sign in | Migration PR, merged early in the slot |
| A-02 | Server kernel: Supabase clients, requireUser, requireVerifiedEmail, requireProjectAccess, can(), envelope and error helpers, Zod parse helper, request-id logging, rate-limit signature | A | D1-S2 | J-03, J-05 | Yes | Stubs to real guards | can() tested against the full permission matrix; guards tested with seeded users | PR |
| A-03 | Authentication: register, verify email, login, logout, forgot and reset password, profile, middleware, role-aware redirect | A | D1-S3 | A-01, A-02 | With A-04 | F13 working | Register, verify, login, logout on staging; wrong password and unverified email handled; reset works | PR |
| A-04 | RLS: helper functions and policies for every table from the access matrix; default deny | A | D1-S3 into D2-S1 | A-01, J-02 | With A-03 | RLS v1 | Cross-workspace and cross-project reads blocked; B and C review policies for their tables in D2-S1 | Migration PR |
| B-01 | AI contracts in code: Zod schemas for raw and stored output, label and kind constants | B | D1-S2 | J-04 | Yes | Schemas | Fixtures parse; Confirmed or Unclear without quote rejected | PR |
| B-02 | Vague-term scanner: built-in list plus vague quantities | B | D1-S2 | None | Yes | Pure function | Every listed term flagged regardless of case; no flag inside unrelated words | PR |
| B-03 | Quote verifier: exact match ignoring case and spacing, positions, downgrade rules, request or response source | B | D1-S2 | B-01 | Yes | Verified or downgraded items | Paraphrased quote fails; failed Confirmed becomes not Confirmed | PR |
| B-04 | LLM wrapper, extraction prompt v1, fake LLM with saved samples, one-retry logic, prompt versioning | B | D1-S3 | B-01 | Yes | Front half of pipeline | Fake LLM output is schema-valid for every sample; invalid output retried once then AI_INVALID_OUTPUT | PR |
| B-05 | Post-processing: de-duplicate, missing-decision rules, skip Missing when Unclear covers it, rank, cap 8, module grouping, contradiction flagging | B | D1-S3 | B-02, B-03 | Yes | Back half of pipeline | The PDF worked example reproduces exactly; at most 8 questions each linked to an item | PR |
| B-06 | Analysis UI on fixtures: request input and samples, original-request panel with quote highlighting, labelled items (text and colour), filters, vague terms, module view, question drafts, developer-only recommendations, failure state | B | D1-S3 into D2-S1 | B-01, fixtures | Yes | F1, F2, F4, F8 UI | Works in mock mode; keyboard operable; labels never colour only | PR |
| C-01 | Collaboration schemas, fixtures and typed client functions with mock switch | C | D1-S2 | J-03, J-04 | Yes | Schemas and fixtures | Fixtures parse | PR |
| C-02 | Client portal UI on fixtures: project list, overview, answer form, brief view, progress, files list | C | D1-S2 into D1-S3 | C-01 | Yes | F18 portal UI | Mock-mode walk-through; responsive | PR |
| C-03 | Developer Questions page on fixtures: drafts, edit, select and publish, record external answer with source | C | D1-S3 | C-01 | Yes | UI | Mock-mode flow | PR |
| C-04 | Vercel skeleton deployment, preview from develop, environment variables, Playwright setup and smoke test | C | D1-S3 | J-05 | Yes | Staging URL | Smoke test passes against staging | PR |

#### 9.4 Phase 2: Core loop (D2-S1 to D2-S3)

| ID | Task | Dev | Slot | Depends on | Parallel | Input to output | Done when | Git |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-05 | Workspace onboarding and switcher (Individual or Team, personal workspace automatic) | A | D2-S1 | A-03 | Yes | F14 | New user lands in a workspace; personal workspace has one member | PR |
| A-06 | Projects: create with client details, assign members, dashboard list, project shell with tabs, overview, project APIs | A | D2-S1 | A-05, J-05 | Yes | F17 and saved projects | PM creates and assigns; assigned developer sees it; unassigned does not | PR |
| A-07 | Team invitations and member management: invite with role, hashed single-use token, expiry, revoke, accept page, role change, remove, last-Owner guard | A | D2-S2 | A-05, A-08 email adapter | Yes | F15, F16 | Expired, revoked, reused and wrong-email tokens rejected; accepted member sees workspace | PR |
| A-08 | Email adapter and templates; client invitation creation and acceptance (verify, register or login, join project); copyable link | A | D2-S2 | A-06, DEP-18 | With A-07 | F18 backend | Client accepts and sees only that project; token negative tests | PR |
| A-09 | Integrity triggers (approved briefs, original requests, responses, activity logs immutable) and rate limits for analyses, invitations, uploads | A | D2-S3 | A-04, B-07, C-05 | Yes | Database-level enforcement | Direct SQL update of an approved brief fails; the limit returns RATE_LIMITED | Migration PR |
| A-10 | RLS and permission test suite: sign in as every seeded role; isolation, client visibility, invitations, locks | A | D2-S3 into D3-S1 | A-04 | Yes | tests/rls | All pass, including zero cross-workspace and cross-project reads | PR; results to docs/reports |
| B-07 | Persistence and routes: original request, analysis version with status, idempotency and input hash, requirements, draft questions; POST and GET analyses; rate limit; activity calls | B | D2-S1 | DEP-01, 02, 03; B-05 | After CP1 | F3 persisted | Same key twice gives one AI call; failed analysis keeps the input; client cannot read analysis tables | PR |
| B-08 | Real-model run: confirm model id; run pipeline on the real model; build the evaluation set (at least 12 varied requests incl. very short, 300+ words, contradictory, hedged) | B | D2-S1 | B-04, DEP-17 | Yes | Evaluation set and first results | First run recorded; prompt v1 tuned | PR |
| B-09 | Item review actions: edit, accept, reject, add manual item (Added by you), internal note; refuse Confirmed without a verified quote | B | D2-S1 | B-07 | Yes | F11 | PD-07 rules tested | PR |
| B-10 | Renderers and briefs: brief, checklist and question templates from Confirmed items; generate; every save a new version; editor (edit, add, delete); copy as Markdown or text; version list; BriefView component | B | D2-S2 | B-07 | Yes | F10, F20 | Golden-file tests; no field without a Confirmed source; unresolved fields read To be confirmed | PR |
| B-11 | Re-analysis and diff: answers as input, vague-answer rule, new version, compare endpoint, change highlights | B | D2-S2 | B-07, C-05 rows | Partly | F12 | Vague answer stays Unclear; only an explicit answer with verified quote can become Confirmed; earlier versions intact | PR |
| B-12 | Edge cases and failures: short, long, contradiction, hedged answers; timeout message; input kept; retry; saved-sample fallback; length limit; polling of pending analyses | B | D2-S3 into D3-S1 | B-07 | Yes | Robust paths | Every edge case in 3.7 has a test | PR |
| C-05 | Q&A backend: list, edit, publish, client response, recorded response, status changes, source labels; wire pages to real APIs | C | D2-S1 | A-01 to A-04, DEP-05 | After CP1 | F19 | Client cannot see drafts; answers stored with source; append-only | PR |
| C-06 | Real logActivity helper (service-role writer) and call-site check | C | D2-S1 | A-01 | Yes | F25 writer | Entries written for sample events; no update or delete possible | PR |
| C-07 | Re-analysis hand-off: Re-analyze button on the Questions page calling B’s endpoint; pending and failed states; link to change highlights | C | D2-S2 | C-05, B-11 | Mock until B-11 | F12 trigger | Human click only; works first with the fixture then the real endpoint | PR |
| C-08 | Approvals: submit, developer-side and client approve or request changes, status function, both UIs, version shown | C | D2-S2 | B-10, C-05 | Mock until B-10 | F21 | Both approvals lock the version; changes requested creates a new draft; API refuses edits to approved | PR |
| C-09 | Tasks: CRUD, statuses, priority, due date, assignee, milestone flag, role rules, list and board UI | C | D2-S3 | A-06 | Yes | F22 | Role tests: designer can change status, viewer cannot create | PR |
| C-10 | Progress: server aggregate (completed ÷ total × 100, counts, derived stage, upcoming milestones) and client panel | C | D2-S3 | C-09 | Yes | F23 | Maths tests including zero tasks; client cannot read tasks directly | PR |
| C-13 | End-to-end suite, built incrementally: demo path, outsider and client isolation, invitation negatives, file access | C | D2-S3 to D3-S2 | Each flow as it lands | Incremental | tests/e2e | Demo path green on staging at CP3 | PR |

#### 9.5 Phase 3: Delivery, hardening and release (D3-S1 to D3-S3)

| ID | Task | Dev | Slot | Depends on | Parallel | Input to output | Done when | Git |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-11 | Project deletion (Owner) and minimal workspace settings | A | D3-S1 | A-06, C-11 cleanup | Yes | Deletion works | Deleted project unreachable; its files removed | PR |
| A-12 | Security hardening: cookie flags, headers, secrets audit, service-role usage audit, validation review, rate-limit check | A | D3-S2 | A-09 | Yes | Signed checklist | Every item ticked in docs/reports | PR |
| A-13 | Environment verification: migrations applied on staging and production; query proves RLS on every table; no seed data in production; restore test with C | A, C | D3-S2 and D3-S3 | CP4 | No | Verified environments | Evidence logged in docs/reports | Ops note in report |
| B-13 | AI evaluation report and prompt freeze: run evaluation set, record honest results, fix top issues, freeze prompt version | B | D3-S2 | B-08, B-12 | Yes | docs/reports/ai-eval | PDF targets measured on the test set; prompt version frozen | PR |
| C-11 | Files: bucket and storage policies, signed upload URL and confirm, type and size validation, six categories, visibility, signed download, delete, cleanup function | C | D3-S1 | A-04, DEP-12 | Yes | F24 | Bucket private; unauthorised user gets no signed URL; bad type and oversize rejected | Migration PR and PR |
| C-12 | Activity feed page and hook verification for events from A, B and C | C | D3-S1 | C-06 | Yes | F25 UI | Analysis, publish, answer, approval, invitation, role change and upload all appear | PR |
| C-14 | Responsive, keyboard and contrast pass; empty, loading and error states (each developer fixes own pages) | C | D3-S2 | CP4 | Yes | Accessibility report | Findings recorded; severity-1 and 2 fixed | PR |
| C-15 | Production deployment verification, demo script (happy path and fake-LLM fallback), two rehearsals | C | D3-S3 | A-13, CP5 | No | v1.0 | CP6 conditions met | Release PR and tag |
| C-16 | Documentation: README listing every API, model, library, template and service; architecture note; contribution log from repository history | C (A and B contribute) | D3-S2 to D3-S3 | None | Yes | Docs | Section 11 documentation checklist complete | PR |
| S-01 / S-02 / S-03 | Stretch only if CP4 is early: realtime (C), Google sign-in (A), dark theme (A and C) | C, A | D3-S2 | CP4 | Yes | P3 | App still works with each switched off | PR |

#### 9.6 Execution order and where developers wait

Work together: D1-S1 (CP0) and the last 60 to 90 minutes of D1-S3, D2-S1, D2-S3, D3-S1, D3-S2 and D3-S3. In those windows everyone stops new work, pulls develop, runs the checkpoint tests together and fixes integration problems.
Work independently: every other time. Nothing in D1-S2 depends on another developer. Persistence tasks (B-07, C-05) start only after CP1; until then their owners work on pure logic and fixture-based UI.
Stop and wait points:
WAIT-1: nobody writes feature code before the contract Pull Request merges (CP0).
WAIT-2: B-07 and C-05 wait for DEP-01 to DEP-03 (CP1) and use fixtures meanwhile.
WAIT-3: the final wiring of C-07 and C-08 waits for B-11 and B-10 (end of D2-S2).
WAIT-4: the full loop test waits for all D2 work (CP3). Nothing from P2 is started before CP3 is green.
WAIT-5: production release waits for A-13 and CP5 (CP6).
Critical path: J-02 to A-01 to A-04 to B-07 and C-05 to B-10 and B-11 to C-08 to CP3. Any slip on this chain moves the Day-2 fallback release.

### 10. Integration and Testing Strategy

#### 10.1 How independent modules become one application

Integration is spread over seven checkpoints (Section 7.12) instead of one final merge. Every merge into develop runs the unit tests and deploys staging, so the application is always assembled and always runnable. Each module is developed against the same contracts, so connecting them replaces a mock with the real thing rather than changing shapes.
Integration hour routine (the last 60 to 90 minutes of D1-S3, D2-S1, D2-S3, D3-S1, D3-S2, D3-S3):
Everyone pulls develop. Nobody starts new work.
Run npm test, the RLS suite and the Playwright smoke test against staging.
Walk the checkpoint path together on staging, sharing one screen.
Log every defect as a GitHub issue with a severity label (sev-1 to sev-4), an owner label (dev-a, dev-b, dev-c) and the checkpoint label.
Owners fix sev-1 and sev-2 in the same slot; the checkpoint is closed only when the pass conditions hold.
#### 10.2 Testing layers

| Layer | Tool | Owner | What it covers | When it runs |
| --- | --- | --- | --- | --- |
| Module unit tests | Vitest | Each developer for own module | Pure logic: verifier, scanner, rules, ranker, differ, renderers, permission matrix, progress maths | Every Pull Request in CI |
| Contract tests | Vitest | Endpoint author | Every fixture parses against its response schema; every route returns the standard envelope | Every Pull Request |
| API integration tests | Vitest against local Supabase with seeded users | Each developer for own routes | Auth, validation, error codes, role scopes, idempotency | On the integration branch from CP1 |
| Database integration | Supabase CLI reset plus SQL and Vitest | A | Migrations apply from empty; triggers; RLS tests signing in as every role | CP1 onward, full at CP3 and CP5 |
| AI integration | Fake LLM tests and real-model evaluation | B | Pipeline behaviour, edge cases, the PDF accuracy rules | Fake LLM in CI; real model at D2-S1, D3-S2 |
| Authentication and permission tests | Vitest and Playwright | A (C for UI paths) | Registration, verification, reset, logout, invitations, cross-workspace and cross-project isolation, client visibility | CP1 sample, CP3 full, CP5 regression |
| End-to-end | Playwright | C | Demo path from registration to approved scope; permission paths; file access | Smoke after each merge from CP2; full at CP3, CP5, CP6 |
| Accessibility and responsive | Manual keyboard pass, contrast check, phone-width check | C with each owner | PDF accessibility commitments | D3-S2 |
| Deployment verification | Manual script | C and A | Production environment, secrets, RLS enabled on all tables, no mock mode | CP6 |

#### 10.3 Tests the PDF commits to (results are reported only once run)

| Area | What is checked [PDF] | Owner | First run |
| --- | --- | --- | --- |
| AI accuracy | Every Confirmed item has a verified quote; hedged phrases never Confirmed; built-in vague terms always flagged; a vague answer never becomes Confirmed; at most 8 questions, each linked to an item | B | Unit D1-S3; real model D2-S1; report D3-S2 |
| Authentication | Email verification required; password reset works; sessions end on logout | A | CP1 |
| Authorization and isolation | A user cannot read another workspace or an unassigned project; a client cannot see internal notes or other projects | A | Sample at CP1; full at CP3 |
| Invitations | Expired, revoked, reused and wrong-email invitations rejected | A | CP3 |
| Files | Buckets private; an unauthorised user cannot obtain a signed URL; disallowed types and oversized files rejected | C, reviewed by A | CP4 |
| Approved versions | An approved brief cannot be edited through the app or the API (and, in this plan, not through direct database updates either) | C and A | CP3 |
| End to end | The main demo path runs from registration to approved scope | C | CP3 |

Test targets from PDF Section 11 (targets on our test set and demo flows, not claims about results): 100% of Confirmed items carry a verified quote; zero brief fields filled without a Confirmed source; built-in vague terms flagged every time; at most 8 questions per round, each linked to an item; zero cross-workspace or cross-project reads in permission tests; structured feedback from interviewees (the planned validation).
#### 10.4 Bug fixing and regression

| Severity | Meaning | Rule |
| --- | --- | --- |
| sev-1 | Data leak, security hole, demo path blocked, develop or production down | Stop the line; fix or revert within 30 minutes |
| sev-2 | A P0 or P1 feature is broken | Fixed in the same slot |
| sev-3 | A P2 feature or an edge case is broken | Fixed before the next checkpoint if time allows |
| sev-4 | Cosmetic | Fixed only if nothing else is waiting |

Every fixed sev-1, sev-2 or sev-3 bug gets a regression test in the same Pull Request. After CP4 only bug fixes are merged. At CP5 the full suite (unit, API, RLS, E2E, AI evaluation) runs once more on the release candidate.
#### 10.5 Final deployment verification (CP6)

Production is built from the main branch and MOCK_MODE is unset.
A query proves Row Level Security is enabled on every table; no seed users exist in production.
Environment variables are present; the service-role and AI keys appear nowhere in the browser bundle.
Smoke test on production: register, verify, onboard, create project, analyze, publish, client answer, re-analyze, edit brief, both approvals, locked version, task, progress, upload and download.
Error logs are readable; one backup restore test has been performed and logged.
The demo path runs twice from start to finish, once with the fake-LLM fallback.

### 11. Final Expected Deliverables

| Deliverable | Required or optional | Source | Owner | Evidence |
| --- | --- | --- | --- | --- |
| Working application with P0 and P1 features: AI analysis with labels, quote verification, vague terms, brief, checklist, questions, copy; authentication; personal and team workspaces; invitations; roles; assignment; client portal; Q&A; re-analysis; brief versions; scope approval | Required | PDF Sections 5 and 10 | A, B, C | Demo path green on production |
| P2 features in minimal form: tasks, progress, document storage, activity history | Required as time allows (PDF: cut to minimal first) | PDF Section 10 | C (A for deletion) | Working or listed as cut in the README limitations |
| All implemented modules (platform, analysis, collab) | Required | This plan | A, B, C | Repository |
| Database schema and migrations, seed for demo | Required | PDF Section 7 | A (tables by owner) | supabase/migrations |
| API functionality per the contract | Required | Section 7.5 | A, B, C | Route tests |
| AI functionality: pipeline, verification, re-analysis, fallback | Required | PDF Sections 3 and 5 | B | Unit tests and evaluation report |
| Authentication and authorization with RLS on every table | Required | PDF Section 8 | A | RLS suite results |
| Integrated frontend and backend on one deployed app | Required | PDF Section 6 | A, B, C | Live link |
| Testing evidence: unit, API, RLS, E2E, AI evaluation, accessibility notes | Required (results only once run) | PDF Sections 10 and 11 | A, B, C | docs/reports |
| GitHub repository with history showing contributions; made public if the organiser requires a public repository at submission, with a check that no secrets are in history | Required | PDF Section 10 (Round 2) | A | Repository |
| Deployment on Vercel with staging and production Supabase | Required | PDF Section 6 | C, A | Live link |
| Documentation: README listing every API, model, library, template and service; architecture and technical-decision note; contribution statement; privacy, security and accessibility explanation; limitations and roadmap; participant details | Required | PDF Sections 6, 9, 10 | C (all contribute) | docs and README |
| Final demonstration workflow (below) and saved-sample fallback | Required | PDF Section 3 | C, B | Rehearsal log |
| Realtime updates, Google sign-in, dark theme | Optional (P3) | PDF Sections 5 and 10 | C, A | App works with them off |
| Anything in PDF Section 12 | Not part of this build | PDF Section 12 | None | Listed as roadmap |

Final demonstration workflow. (1) Register and verify, choose Team. (2) Invite a teammate, show role. (3) Create a project with a client, assign members. (4) Paste Build a modern website quickly, analyze, show labels, quotes and vague terms. (5) Review and edit an item; show the question list. (6) Publish questions. (7) Log in as the client in the portal and answer one clearly and one vaguely. (8) Record a WhatsApp answer as the developer. (9) Re-analyze; show highlights and that the vague answer stayed Unclear. (10) Edit and save the brief, copy it as Markdown. (11) Submit for approval; approve on both sides; show the locked version and that it cannot be edited. (12) Create tasks, show the client progress view, upload and download a file, show the activity history. (13) Show that an outsider and an unassigned member cannot open the project. If the network or model fails, switch to the saved-sample mode.

### 12. Risks and Problem Prevention

| Risk | What can go wrong and why | Affects | Prevention | Resolution | Blocks integration? |
| --- | --- | --- | --- | --- | --- |
| Incorrect API contracts | A consumer expects a different field name, type or error shape; two developers each guess because the contract was vague | All | Contract freeze at CP0; Zod schemas shared; fixtures must parse; snake_case everywhere; change process in 7.10 | Contract Pull Request with all three; update fixtures and mocks the same slot | Yes, if unnoticed until CP3 |
| Database mismatches | A migration is created out of order, a column is renamed locally, local and staging schemas diverge | A, B, C | Baseline written jointly; migrations append-only with timestamps and owner letter; generated types regenerated by A; reset-from-empty in CI | Stop, write a corrective migration, regenerate types, everyone pulls | Yes |
| Shared file modifications | Two developers edit package.json, shared types, project shell or UI primitives at once | All | Folder ownership, CODEOWNERS, placeholders from Phase 0, tiny dependency Pull Requests, all shadcn components installed up front | Revert the out-of-scope change; request it from the owner | Rarely |
| Git conflicts and broken develop | Long-lived branches drift; a merge breaks the build | All | Branches under one slot; rebase on develop every two hours; CI required; stop-the-line rule | Resolve with the owner (8.7); revert within 30 minutes | Yes, until fixed |
| Incomplete dependencies | A provider is late (for example B-11 for C-07) and the consumer idles | B, C, A | Dependency matrix with mocks; 30-minute rule: switch to the fixture and continue | Land the provider first in the next slot; remove TODO(DEP-xx) at the checkpoint | Only the specific path |
| Delayed integration | Everyone builds against mocks and finds incompatibilities on Day 3 | All | Seven checkpoints; integration hour; smoke test after each merge from CP2 | Cut P2 and spend the time on the failing path | Yes |
| RLS misconfiguration | A policy leaks data, or is so strict it blocks legitimate use and freezes B and C | All | Access matrix frozen; A writes all policies and the table owner reviews them; default deny; role-based test suite; policies delivered at CP1 | Fix the policy with a new migration and add the missing test | Leak: sev-1. Over-restriction: blocks B and C |
| AI quality or vendor failure | Model returns invalid JSON, paraphrases quotes, times out or the key or budget is missing | B, C | Zod and one retry; code-side quote check; rate limits and input cap; fake LLM; saved samples; polling status | Show the clear message, keep input, retry or switch to the fallback | Demo only |
| Scope too large | P0 and P1 take longer than planned | All | PDF priorities; Day-2 fallback release at CP3; P2 cut first (13.7) | Apply the cut order; communicate at each integration hour | Yes |
| Email limits | Default email limits stop verification or invitations during testing | A, all testers | Copyable invitation links; seeded test accounts; custom provider if needed (PD-11) | Switch to the provider or use links | Partly |
| Serverless limits | Request size (uploads above about 4.5 MB) or function duration cause failures | C, B | Direct-to-storage uploads (PD-10); analysis status with polling (PD-20); verify limits on Day 1 | Adjust route duration setting or plan | Yes for files and analysis |
| Mock drift | A fixture stays optimistic after the real API changes | B, C | Fixture contract test; TODO(DEP-xx) markers; checkpoint removal | Update fixture, rerun consumers | Yes at CP checks |
| Trust-rule violation | The brief shows text the client never said, or Confirmed without a verified quote | B, all users | Brief built only from Confirmed items; server refuses unverified Confirmed; golden-file tests | Fix renderer or rule; add a regression test | Quality, not build |
| Environment drift | Missing environment variable, different Node version, service-role key leaked to the browser | All | .env.example in every Pull Request; one Node version pinned; lint rule on service-role import; secrets audit | Correct and redeploy; rotate the key if exposed | Yes at deploy |
| Review bottleneck or unavailable developer | Pull Requests wait; one person is absent | All | 60-minute review rule; third developer may review own-folder changes; each developer writes short run notes in docs | Redistribute from C’s P2 queue first | Possibly |

### 13. Final Master Execution Plan

#### 13.1 Who does what

| Developer | Responsibility | Independent work | Depends on | Delivers to others |
| --- | --- | --- | --- | --- |
| Dev A Platform, Access and Security | Repo and CI, baseline database, kernel, auth, workspaces, members, invitations, projects, RLS, triggers, rate limits, security tests | Scaffold, kernel, auth, workspace and project screens, RLS | Only the CP0 contracts | Types, seed, guards (CP1); project shell and APIs (CP2); client invitation (D2-S2); RLS and triggers |
| Dev B AI Intelligence and Requirements | Pipeline, verification, scanner, rules, questions, re-analysis, briefs and versions, analysis UI, evaluation | All pure AI logic and UI on fixtures | A-01 to A-04 for persistence (CP1); C’s answers for real re-analysis | Analysis endpoints and draft questions (CP2); brief versions and re-analysis (D2-S2); BriefView |
| Dev C Collaboration, Delivery and Release | Q&A, portal, approvals, tasks, progress, files, activity, E2E, deployment, docs, demo | Portal, questions, tasks, files UI on fixtures; schemas; deployment skeleton | A-01 to A-04 (CP1); B-07 rows (CP2); B-10 and B-11 (D2-S2); A-08 (D2-S2) | logActivity (D2-S1); approvals; progress; files; E2E and release |

#### 13.2 Timeline

Slot   D1-S1  D1-S2  D1-S3  D2-S1  D2-S2  D2-S3  D3-S1  D3-S2  D3-S3Dev A  J-01   A-01   A-03   A-05   A-07   A-09   A-11   A-12   A-13       J-05   A-02   A-04   A-06   A-08   A-10   A-10   A-13   fixesDev B  J-04   B-01   B-04   B-07   B-10   B-12   B-12   B-13   demo data              B-02   B-05   B-08   B-11          B-13   fixes  fixes              B-03   B-06   B-09Dev C  J-03   C-01   C-02   C-05   C-07   C-09   C-11   C-14   C-15              C-02   C-03   C-06   C-08   C-10   C-12   C-16   C-16                     C-04                 C-13   C-13   C-13CP     CP0           CP1    CP2           CP3    CP4    CP5    CP6
J-02 and the shared parts of J-03 and J-04 are done by all three in D1-S1.
#### 13.3 Coordination points

D1-S1: contract freeze (all). D2-S1 start: A reviews B and C policies; B and C review A’s policies for their tables.
D2-S2: B tells C when B-10 and B-11 are merged; A tells C when client invitations work.
Integration hours at each checkpoint (10.1). Daily 15-minute start-of-slot sync: what merged, what is blocked, which DEP is next.
#### 13.4 GitHub merge sequence

J-01: main, develop, protection. 2. Contract Pull Requests (J-02 to J-04), then J-05 scaffold into develop (CP0).
D1-S2: A-01 baseline migration first (early in the slot), then A-02, B-01 to B-03, C-01, C-02.
D1-S3: A-03, A-04, B-04 to B-06, C-03, C-04 (CP1).
D2-S1: A-05, A-06, B-07 to B-09, C-05, C-06 (CP2). Within a slot, merge order is: schema or kernel changes first, then services, then UI.
D2-S2 and D2-S3: A-07 to A-10, B-10 to B-12, C-07 to C-10, C-13. Then release Pull Request develop into main, tag v0.9-core (CP3).
D3-S1: A-11, C-11, C-12, B-12 (CP4, freeze). D3-S2: hardening, tests, docs; release Pull Request (CP5). D3-S3: final fixes; release Pull Request; tag v1.0 (CP6).
#### 13.5 Final testing and deployment

At CP3 run the full loop on staging. At CP5 run unit, API, RLS, E2E and AI evaluation on the release candidate. At CP6 Dev C and Dev A deploy main to production, verify Section 10.5 and rehearse the demonstration twice.
#### 13.6 If only two days are available

Keep D1-S1 to D2-S2 exactly as planned. In D2-S3 run the CP3 integration first. Only if CP3 is green, spend the remaining time on minimal P2 in this order of value: C-09 (create tasks and change status), C-10 (percent and counts), C-11 (upload and download with type and size checks), C-12 (activity list). Then: cut order when time runs out is stretch tasks, C-12, A-11, C-11 extras, C-10 and C-09 detail, C-14 reduced to the demo path, B-13 reduced to recording one evaluation run honestly. Production deploys from develop at the end of Day 2. Never cut: P0 and P1 features, RLS tests, the trust rules. Document what was cut in the README limitations.
#### 13.7 Definition of success

A person with no knowledge of the project can follow the demonstration workflow in Section 11 on the live link, every Confirmed item shows a verified quote, no data crosses workspace or project boundaries in the tests, and the repository, tests and documentation show who built what.

### Appendix A: Open Questions for the Team (answer at or before CP0)

Which person is Dev A, Dev B and Dev C? (Names are intentionally not assigned in this document.)
Are three full working days (9 slots of roughly 3 to 4 focused hours) really available, and on which dates?
Invitation emails (PD-11): which provider or SMTP will be used, or is the copyable link enough for the demo?
Do all three machines run Docker for a local Supabase (PD-15), and how many Supabase projects does the plan allow (staging and production)?
Who holds the Anthropic API key, what is the budget, and which exact model id will be used (PD-18)?
Invitation lifetime (proposed 7 days), per-user rate-limit values and the exact six file category names (PD-12, PD-13).
Are PD-06 (when a brief locks), PD-08 (clients see aggregates only) and PD-09 (derived stage) acceptable to the team?
What are the round dates, and must the repository be public at submission? (If yes, check history for secrets before switching it to public.)
Is English the only supported request language in the MVP? (The PDF does not guarantee other languages.)
What role, if any, does the fourth team member take (validation interviews, accessibility checks, demo preparation)?
### Appendix B: Starting prompt for a new AI chat

Paste this document, then add: I am Dev [A, B or C] on BriefReady. Today is slot [D?-S?]. My current task is [task ID]. Read the whole document first. Work only inside the folders owned by my developer role. Respect the frozen contracts and the ten trust rules. List which dependencies (DEP IDs) I can mock for this task and which fixtures to use. Before writing any code, restate the task’s completion criteria and the tests that must pass.
