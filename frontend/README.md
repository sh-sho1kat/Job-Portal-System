# Hirely — Job Portal System (frontend)

Hirely is the web client of the Job Portal System: a public landing page with
job search, a jobs workspace with filtering, sorting, and AI-search UI, a job
details page with a local AI skills-gap analysis, and an employer workspace
with a hiring dashboard, an application review inbox, a job posting ledger,
a guided job composer, a talent pool, an AI screening desk, and a hiring
inbox. Data is currently a static placeholder set — the service layer behind
it is the next integration step.

## Stack

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4** (`@theme inline` tokens in [`src/index.css`](src/index.css))
- **shadcn** Base-UI components, styled as a neumorphic **"Graphite · deep · top-left"** theme (`@neumorphism-ui` registry)
- **@hugeicons/react** + `@hugeicons/core-free-icons` for icons
- **Pretendard Variable** via jsDelivr CDN (loaded in [`index.html`](index.html)); monospace fallback is Consolas

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc -b && vite build
npm run lint      # eslint .
npm run preview   # serve the production build
```

The Spring Cloud gateway runs on port **5000** and already allows
`localhost:5173` in CORS; no data is fetched from it yet.

## Pages

Routing is client-side via `react-router-dom` (`src/App.tsx`):

| Route      | Page                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| `/`        | Landing — public entry: hero with job search, featured jobs, About Us carousel, footer   |
| `/jobs`    | Jobs workspace — the post-login destination: results, filters, AI hero                   |
| `/jobs/:id`| Job details — posting content, AI skills-gap analysis, overview/actions, tags, location  |
| `/jobs/:id/apply` | Apply flow — single column: job header card, left-to-right progress, four steps (resume → cover letter with AI draft → details → review with full letter), submit confirmation |
| `/applications` | My applications — one self-contained card per application in the job-card shape (company plate, title, meta row, status badge), so the progress and the facts are visible without a second click: status chips with live counts (backend `ApplicationStatus`), search over job title/company, newest/oldest ordering, and on each card the status timeline (Applied → Reviewing → Shortlisted → Interview → Offer; closed paths noted with the withdrawal reason), applied/salary-in-taka/available-from facts, a star toggle, and Withdraw (live statuses only) with an optional reason that flips the card to Withdrawn — mirroring `POST /api/applications/{id}/withdraw`. Cards are not clickable; the explicit "View job posting" link leads to the job, and a withdrawn card's reason opens in a dialog instead of cluttering the card. Reached from the navbar's "My applications" link |
| `/saved` | Saved jobs — the candidate's bookmarked listings as standard job cards (same card as the jobs workspace, whole card → job detail), with a trash control on each card that pulls the bookmark without touching the job (reversible via the bookmark toggle on the jobs page); count in the header, empty state with a "Browse jobs" link. Reached from the navbar's "Saved jobs" link |
| `/resumes` | My resumes — reference layout: header with a "+ New resume" primary action, an amber "Default resume" banner (names the resume that goes out when none is chosen), and a card grid closing with a dashed new-resume tile ("Pick a template to get started"). Each card: file plate, title, template badge (`ResumeTemplateType`), the backend's completion score as label + bar, updated date + visibility (`ResumeVisibility`) with icons, View (the section sidebar — `view/`, built on the shared `Sidebar` primitive: a **left rail** on desktop with a section menu beside the detail shown in the main area (`view-sidebar.tsx` + `view-detail.tsx`; the rail sits a step darker than the page via scoped `--neu-rail-ink*` shade tokens) and a **left sheet** carrying menu + content on mobile — registry and shared rows live in `sections.tsx`, and every aggregate has its own editable page — `personal-info.tsx`, `summary.tsx`, `work-experience.tsx`, `education.tsx`, `skills.tsx`, `projects.tsx`, `certifications.tsx`, `awards.tsx`, `languages.tsx`, `settings-section.tsx` — mirroring the backend aggregates: Personal Info, Summary, Work Experience, Education, Skills, Projects, Certifications, Awards, Languages, Settings; **Personal Info is editable inline** — a read view laid out as a highlighted nameplate header (raised panel, accent-filled monogram plate, name + headline, Edit) followed by the record section by section — Personal details (gender/nationality/date of birth), Contact, Address (each field on its own labeled row — street, city, state, country, zip; side-by-side tiles with prominent titles), Links (site-name tiles) — with an inline form mirroring `PATCH /api/resumes/{resumeId}/personal-info` (`PersonalInfoRequest`: same required fields, `RegexPatterns` email/phone/http-URL checks, `MM-dd-yyyy` date of birth picked through the shared `DatePicker` popover (`components/ui/date-picker.tsx` + `calendar.tsx`, future dates disabled; string ↔ `Date` converters live in `data.ts`), and a "Same as present address" checkbox (shared `Checkbox`) that copies the present address into the permanent one and keeps mirroring edits while ticked, locking the permanent fields); saves through the store's personal-info seam). **Summary is editable inline too** (`summary.tsx`): a read paragraph with Edit/Add summary, and a textarea form with a live 5,000-character counter (`SUMMARY_MAX`), Save disabled until changed, and "Write with AI" drafting from the resume's own record (`ai.ts`, seam for `POST /api/ai/resume/summary`) — the other sections edit inline the same way, add/edit/delete rows against their aggregate endpoints through the store seams — with the apply flow's preview dialog behind "Document preview" in the rail footer) · Edit (title/template/visibility via `PUT /api/resumes/{id}`, `UpdateResumeRequest`) · Delete (confirm dialog stating the backend's soft-delete rule), a full-width "AI Career Feedback" button standing in for `POST /api/ai/resume/career-feedback` (`CareerFeedbackResponse`: profile strength, overall summary, shortlisting issues, prioritized improvements), and a "Default resume"/"Set as default" row (`POST /api/resumes/{id}/set-default`). Create mirrors `POST /api/resumes/create` (`ResumeRequest` — starts empty, completion 0). Reached from the navbar's "My resumes" link |
| `/employer/*` | Employer sub-routes, all inside the shell above — `applications` is the built candidate inbox (status chips with counts, search, role filter, starred toggle, newest/oldest/AI-score sort, and a master-detail view: candidate table on the left, full application + AI-screening snapshot + resume + private notes on the right; status moves and rejection are gated by the backend's active-stage rules, and below `xl` the detail opens in a sheet; the jobs ledger's "Review applications" deep-links into this inbox with `?job=<id>`, which seeds the role filter, and the screening desk can open a specific application with `?application=<id>`); `jobs` is the built posting ledger (status chips with live counts, search, status/updated/applicant/title sort, inline publish and close actions, and a detail sheet with the full brief, activity stats, lifecycle actions, delete confirmation, and an application-inbox link); `jobs/new` is the four-step job composer (Role → Logistics → Description → Review) with a live candidate preview and a required-fields checklist in the right rail on wide screens, back/continue gated by per-step validation, a mobile step counter, save-as-draft and publish paths sharing the backend's required-field checks, and a one-shot success hand-off into the ledger; `candidates` is the built talent pool (a live role-shortlist shelf over the shared jobs store, search + availability + sort filters, a master-detail profile with work, education, skills, links, role shortlist toggles, an outreach log, and private notes; below `xl` the profile opens in a sheet); `ai-screening` is the built screening desk (live role rooms over the shared jobs store, per-role rubrics with editable signal weights, minimum experience and auto-shortlist line, score-band run snapshots, score explanations with evidence signals and must-have coverage, local re-runs for waiting applications, review calls, and a responsive queue/detail sheet; rubric edits, runs, and calls reset when the route remounts); `company` is the built company profile (hero with cover band, logo plate, verification pill and public URL; About, contact & classification fact tiles, social links capped at ten with add/remove, and location cards with add/edit/delete plus headquarters demotion — mirroring `DetailedCompanyResponse` with locations managed through their own endpoints); `billing` is the built billing & plans page (current-plan card with featured-posting credits meter, monthly/annual plan comparison across Starter/Growth/Enterprise with change and cancel actions, payment method, and invoice history — all on local state, as no billing service exists yet); `settings` is the built workspace settings page (account card pointing at `/profile` where identity, password, and session security live; hiring-notification switches; team roster with role selects, invites, and removal; and a session card reusing the `POST /api/auth/logout` sign-out seam — team and notification state are local until endpoints exist); `messages` is the built hiring inbox (candidate and internal threads over a shared local conversation store, search, All/Unread/Candidates/Team filters, a master-detail thread with application + AI-score context and a deep link into the application inbox, quick-reply templates, read-on-open and mark-unread actions, a new-message dialog, and below `xl` a full-height thread sheet; the sidebar unread badge reads the same store); the topbar breadcrumb titles come from `PAGE_TITLES` |
| `/profile` | Account page — one column of cards, top to bottom: identity (avatar with a LinkedIn-style change-photo option via its dialog, name, role; slightly deeper card shade as the anchor card), Personal details (view mode; "Edit profile" flips the rows to inline fields — no dialog; email locked), Security (role, status, change password collapsed behind its option, with a live rules checklist mirroring `ChangePasswordRequest`), Activity (two bare fact tiles side by side — icon + label above, value below: "Member Since" / "Last Login", "March 2, 2026" dates and "08:10 AM" 12-hour timestamps), Session (sign out + delete account behind a confirm dialog). Dev-only `?role=employer` previews the employer variant. My company page is intentionally deferred until its service is wired |
| `/employer` | Employer workspace shell + hiring dashboard. The shell (`employer-layout.tsx`) scopes the warm **Clay** palette to `<html>` via `.employer-theme` while mounted (light + dark token blocks in `index.css`), so every portal inherits it and candidate pages return to Graphite on the next route. **Sidebar** (`employer-sidebar.tsx`): brand + verified-company plate, three nav groups — Overview (Dashboard), Workspace (All jobs, Create job, Applications with unread badge, Candidates), Tools (AI screening, Messages with live unread badge) — then Company (Company profile, Billing & plans, Settings) and a footer with the account holder plus **Log out** (`POST /api/auth/logout` seam → `/`); the rail carries its own shaded surface tone shared with the top bar, collapses to icon rail with tooltips, and becomes a drawer on mobile. **Top bar** (`employer-topbar.tsx`): sidebar trigger, breadcrumb, "View job board", theme toggle, notification bell, and an icon-only profile button → settings. **Dashboard** (`dashboard/`): four metric cards (icon tile, big value, trend pill), then two independent columns — left: "Applications received" (custom SVG line chart with a **"View exact data"** disclosure that reveals the weekly table below the plot, neumorphism-ui chart pattern; peak week caption computed from the data) and "AI Screening Insights" (auto-shortlists, high-potential reviews, and a first-pass reminder, tone-tinted icons; the counts mirror the seeded screening desk: 5 auto-shortlisted, 8 below auto, 2 waiting); right: "Hiring pipeline" (stage bars) and "Needs attention" (action rows + "Review all applications") — followed by full-width "Recent applications" (candidate table: position + job location with map pin, status badge, AI-score pill colored red → accent → green by score band over a tiny meter, applied timestamp, row action), "Your postings", and the "Company page" card last. Card pairs are naturally height-matched (no stretch/lock): opening the exact-data table grows only the left column. The applications inbox, talent pool, AI screening desk, messages inbox, job ledger, and job composer are their own features (`applications/`, `candidates/`, `screening/`, `messages/`, `jobs/`; the ledger and composer share `jobs/store.ts`, and the messages store also feeds the sidebar badge); the company profile, billing, and settings pages live in `company/`, `billing/`, and `settings/` |

**Landing search hand-off.** The hero search, popular-search links, and footer
searches navigate to `/jobs?q=<title>&l=<location>`. `job-page.tsx` reads those
params into its query/location state once on mount, so a landing search lands
on pre-filtered results. On a details page the navbar search submits back to
`/jobs` with the same params (new `onSearch` prop on `SiteNavbar`).

**Card → details.** Job cards are fully clickable via a stretched link
(`features/user/jobs/components/job-card.tsx`); the save button keeps its own click
above the overlay. The landing's featured cards link to the same detail pages.

## Structure

```
src/
├─ features/
│  ├─ landing/            # public page: hero, featured jobs, about (carousel), footer, marketing navbar
│  ├─ user/               # candidate workspace (role-scoped feature trees)
│  │  ├─ jobs/            # jobs workspace + job details
│  │  │  ├─ apply/        # multi-step apply flow: page, horizontal stepper, job header card, four steps
│  │  │  ├─ components/   # ai-hero, ai-skill-match, results-toolbar, filters-panel,
│  │  │  │                # salary-range, job-card, results-empty, currency
│  │  │  ├─ data/         # types.ts, jobs.ts + resumes.ts (static data), filters.ts
│  │  │  ├─ job-page.tsx  # results workspace: state owner, filterJobs memo
│  │  │  └─ job-detail-page.tsx
│  │  ├─ applications/    # "My applications": data.ts (DTO mirror) + page
│  │  ├─ saved/           # saved jobs: data.ts (shared bookmark store) + page
│  │  ├─ resumes/         # my resumes: data.ts (DTO mirror) + store.ts + career-feedback.ts + ai.ts
│  │  │                   # (summary drafting seam); resumes-page.tsx (page + dialogs),
│  │  │                   # resume-card.tsx (grid cards);
│  │  │                   # view/ — view-sidebar.tsx (left rail), view-detail.tsx,
│  │  │                   # sections.tsx (registry + shared rows), then one editable page per
│  │  │                   # aggregate: personal-info.tsx, summary.tsx (AI draft),
│  │  │                   # work-experience.tsx, education.tsx, skills.tsx, projects.tsx,
│  │  │                   # certifications.tsx, awards.tsx, languages.tsx, settings-section.tsx
│  │  └─ profile/         # account cards: identity, details, security, activity, session
│  ├─ admin/              # reserved for the admin workspace (empty)
│  ├─ employer/           # employer workspace (Clay palette, scoped by .employer-theme)
│  │  ├─ employer-layout.tsx    # shell: SidebarProvider + themed <html>, top bar + outlet
│  │  ├─ employer-sidebar.tsx   # nav groups + account + Log out (signOut seam)
│  │  ├─ employer-topbar.tsx    # breadcrumb, job board link, theme, bell, profile icon
│  │  ├─ applications/    # employer candidate inbox: data.ts (ApplicationResponse mirror
│  │  │                   # + 17 seeded applications) + page + components/ (application
│  │  │                   # row, detail pane, AI score ring/pill, private notes, reject dialog)
│  │  ├─ candidates/      # employer talent pool: data.ts (CandidateSummary + resume-service
│  │  │                   # mirrors, 10 seeded profiles, role shortlists, outreach, notes) +
│  │  │                   # page + components/ (profile row, detail pane, live role shortlist
│  │  │                   # shelf, outreach log, private notes)
│  │  ├─ jobs/            # posting ledger + composer: data.ts (DetailedJobResponse mirror
│  │  │                   # + 8 seeds), store.ts (shared ledger state), taxonomy.ts (local
│  │  │                   # category/skill/tag options); page + components/ (job row, detail
│  │  │                   # sheet); create/ (four-step form, validation, preview, checklist)
│  │  ├─ screening/       # employer AI screening desk: data.ts (per-role rubrics,
│  │  │                   # seeded screening records, local scoring/evidence model) +
│  │  │                   # page + components/ (role console, rubric dialog, queue row,
│  │  │                   # match detail, score mark)
│  │  ├─ messages/        # hiring inbox: data.ts (conversation/contact seeds,
│  │  │                   # templates, time helpers), store.ts (shared unread +
│  │  │                   # conversation state), page + components/ (conversation row,
│  │  │                   # thread/composer, new-message dialog)
│  │  ├─ company/         # company profile: data.ts (DetailedCompanyResponse mirror),
│  │  │                   # page + forms (identity, about, contact, socials, locations)
│  │  ├─ billing/         # billing & plans: data.ts + page
│  │  ├─ settings/        # workspace settings: data.ts + page
│  │  └─ dashboard/       # hiring overview: data.ts (DTO mirrors + demo rows) + page +
│  │                      # components/ — applications-chart (exact-data disclosure),
│  │                      # metric-ribbon, pipeline-card, ai-insights-card,
│  │                      # attention-card, recent-applications-card (AI-score bands),
│  │                      # live-postings-card, company-card
│  └─ superAdmin/         # reserved for the super-admin workspace (empty)
├─ components/
│  ├─ layout/             # site-navbar (app bar), marketing-navbar (landing) — both full-bleed
│  ├─ blocks/             # registry blocks (revenue-chart.tsx — reference for the chart
│  │                      # exact-data disclosure pattern)
│  ├─ theme-toggle.tsx    # pen-replica light/dark switch ([zoom:0.25] in navbars)
│  └─ ui/                 # shadcn primitives (button, card, badge, input, select,
│                         # textarea, carousel, separator, sidebar, chart, …)
└─ index.css              # theme tokens (:root / .dark / .employer-theme), @theme inline, base layer
```

## Theme notes

- The neumorphic tokens live in `src/index.css` as `:root` / `.dark` blocks —
  surface colors, shadows (light from top-left), radii (14px surfaces,
  8px controls), and a 180ms interaction duration (theme switch: 400ms).
- The employer workspace runs the **Clay** palette, scoped as
  `:root.employer-theme` (+ `.dark`) while the employer shell is mounted —
  warm sand surfaces, terracotta accent, success/error inks, and the
  `--neu-sidebar-tone` shared by the sidebar rail and the top bar (dark theme
  paints both with the top bar's own surface blend so rail and navbar read as
  one surface). Removing the layout class restores Graphite for the
  candidate routes.
- Deliberate overrides of the pasted theme (commented in `index.css`):
  in light mode the card surface sits clearly **below** the page tone
  (`#AEB6C2` cards on `#e6e8eb` page), which came with re-tuned muted text
  (`#3f4750`) and hover tone (`#b8c0cc`) for contrast.
- Fixed brand visuals are allowed to ignore tokens: the landing hero uses the
  3D-workspace illustration with fixed ink, and the jobs-page AI band uses a
  navy gradient (`#2e3d72 → #121a38`). Everything around them adapts via tokens.
- Light/dark toggles per theme; the choice is persisted under the
  `job-portal-theme` localStorage key and applied pre-paint by a script in
  `index.html` (no flash of the wrong mode).
- Dev/testing URL parameters: `?theme=light|dark` (any page) forces the theme
  for screenshots; the apply flow additionally accepts `?step=N` (jump to a
  step), `?pick=<resumeId>` (preselect a resume), and `?letter=1` (pre-fill a
  cover letter); the profile accepts `?role=employer` (preview the employer
  variant) — all five are `import.meta.env.DEV`-gated or test-only and
  commented at their read sites.
- Note for automated checks: Tailwind v4 gates `hover:` styles behind
  `@media (hover: hover)` — headless browsers that report no hover-capable
  pointer will not show hover styling even when it is correctly implemented.

## Placeholder seams

All data is client-side and static; these lines are the wiring points:

- `features/user/jobs/data/jobs.ts` — replace `JOBS` with the gateway job-service
  call. Detail-page fields mirror the backend's public `JobResponse` DTO
  (description/responsibilities/requirements/benefits, flattened location,
  salary period, application deadline, vacancies); `views` stands in for
  `viewCount` and tag names for the DTO's `tagIds` until the taxonomy lookup.
- `features/user/jobs/data/resumes.ts` — demo resumes for the AI skills-gap match
  and the apply flow's resume picker (with a Preview dialog). The cards show
  the backend's `ResumeResponse` fields `template` (`ResumeTemplateType`) and
  `isDefault` — the default resume is preselected when the flow opens. The
  preview fields (headline, summary, experience) stand in for the parsed
  resume document; replace everything with the resume service (`ResumeResponse`
  DTOs). The match itself (skill overlap score, matched/missing chips) runs
  locally in `ai-skill-match.tsx` until the analysis endpoint exists.
- `features/user/applications/data.ts` — the "My applications" list stands in for
  the application service: wire `GET /api/applications/my-applications` (the
  gateway's composition of the application, job, and company services).
  Rows mirror `ApplicationResponse`'s candidate-relevant fields —
  `job` (`JobSummaryResponse`), `company` (`CompanySummaryResponse`),
  `expectedSalary`, `availableFrom`,
  `status` (`ApplicationStatus`: Pending → Withdrawn), `isStarred`,
  `appliedAt`, `updatedAt`, and `withdrawnReason` (from
  `WithdrawalResponse`). The page's withdraw is the seam for `POST /api/
  applications/{id}/withdraw` (`WithdrawApplicationRequest`): it flips the
  card's status to `WITHDRAWN` and records the reason — the backend keeps
  the record. The attached resume, cover letter, notes, and screening are
  omitted from the card list until a dedicated view asks for them.
- `features/user/resumes/` — the "My resumes" feature, split by role:
  `data.ts` mirrors the resume service's `ResumeResponse` (`title`,
  `template` from `ResumeTemplateType`, `visibility` from
  `ResumeVisibility`, `isDefault`, `personalInfo`, `summary`, the 0–100
  `completionScore`, `createdAt`/`updatedAt`, and per-section records
  mirroring the resume service's aggregates (`Education`, `Project`,
  `Certification`, `Award`, `Language` — shown in the View sidebar;
  `LanguageProficiency` labels included); `store.ts` holds the demo rows
  and the reactive store; `career-feedback.ts` the local AI feedback
  generator. Store actions
  are the seams for `POST /api/resumes/create` (`createResume`),
  `PUT /api/resumes/{id}` (title/template/visibility via
  `UpdateResumeRequest`, `updateResume`),
  `POST /api/resumes/{id}/set-default`, and `DELETE /api/resumes/{id}`
  (soft delete; newest remaining becomes default — mirrored locally).
  `careerFeedback` stands in for the AI service's
  `POST /api/ai/resume/career-feedback` (`CareerFeedbackResponse` shape).
- `features/user/profile/data.ts` — the account is a placeholder mirroring `UserResponse`
  (first/middle/last name, email, phone, role, status, profilePictureUrl,
  createdAt/lastLoginAt). Wire `GET /api/users/{id}` (own id only — the
  endpoint rejects other ids without an admin role) and `PUT /api/users/{id}`
  for Personal info (`UpdateUserRequest` fields only — email is not
  editable); `updateUserProfile` is the seam the identity card's photo
  dialog and the inline details edit call. Seams ready for
  `PUT /api/auth/me/password` (`ChangePasswordRequest`),
  `POST /api/auth/logout`, `DELETE /api/users/{id}` (delete account), and
  `GET`/`DELETE /api/preferences/saved-jobs` (`SavedJobResponse` — the
  backend row is `{ id, candidateId, jobId, companyId, notes, savedAt }`;
  the linked pages resolve `jobSlug`/`jobTitle`/`companyName` from
  job-service/company-service by `jobId`/`companyId`, the composition the
  gateway owns). The saved-jobs bookmark list lives in
  `features/user/saved/data.ts` (shared store behind `useSavedJobIds` /
  `toggleSavedJob` / `removeSavedJob`, seeded with two demo bookmarks) —
  swap the module store for that endpoint when it lands.
  The navbar account icon routes to `/profile`.
  `/profile?role=employer` (dev only) previews the employer variant (role
  badge + Security row). The My applications / My resumes / My company
  destinations were removed from the profile until their pages are built —
  My applications and My resumes now exist at `/applications` and
  `/resumes` (navbar links); the My company page is still deferred, and
  the profile card that linked there comes back with it.
- `features/user/jobs/job-page.tsx` — filtering/sorting already run through one
  `filterJobs` memo; swap its source for fetched data when available.
- "Search With AI" puts the prompt into the same text query — wire it to the
  gateway `/ai` service when it exists.
- **Apply now** routes to `/jobs/:id/apply` — the multi-step flow collects
  a resume (with a preview dialog), an optional cover letter (with a local
  "Write with AI" draft generator plus Copy/Clear actions), expected salary
  (free-form text in the "75,000" format the copy promises), and
  availability, mirroring the application-service `ApplicationRequest` DTO.
  `submitApplication` and `generateCoverLetter` in
  `features/user/jobs/apply/data.ts` are the seams: swap the stubs for the
  gateway `POST /api/applications/create` and `/ai` calls (job slug →
  numeric `jobId` mapping noted there). Card and featured-card actions
  still go to `/jobs/:id`.
- "Featured jobs" on the landing is the newest three posts — stands in for a
  featured flag from the service.
- `features/employer/dashboard/data.ts` — the employer dashboard's demo data,
  shaped after the backend DTOs verified against the services: rows mirror
  `ApplicationResponse`'s employer-relevant fields (candidate summary, job
  title, `status` (`ApplicationStatus` incl. `WITHDRAWN`), `isStarred`,
  `appliedAt` (`Instant`), and `screening` — the exact
  `ApplicationScreeningResponse` shape: `aiShortListStatus`
  (`AiShortListStatus`: NOT_SCREENED / AUTO_SHORTLISTED / REVIEW_RECOMMENDED /
  PENDING_REVIEW / LOW_MATCH) + `aiScore`, which drives the AI-score pill's
  red → accent → green bands); `EMPLOYER.company` mirrors `CompanyResponse` from
  company-service (`GET /api/companies/my-company`) with verification derived
  from `companyStatus === 'ACTIVE'` (there is no `verified` flag), and the
  user block maps `ROLE_EMPLOYER`. Wire the seams: applications via
  `GET /api/companies/{companyId}/applications` (paged), postings via
  `GET /api/jobs/my-jobs` / `/api/jobs/company/{companyId}`, screening via
  `POST /api/ai/application/screening-score`. The METRICS, APPLICATION_TREND,
  and PIPELINE blocks are derived analytics with no service endpoint yet —
  keep them local or add an aggregation endpoint when the data layer lands.
  The employer sidebar's Log out calls the same `signOut` seam as the
  profile page (`POST /api/auth/logout`) and returns to `/`.
- `features/employer/applications/data.ts` — the employer inbox is seeded with
  17 applications so the split view is usable without auth, a company id, or a
  shared API client. Shapes mirror `ApplicationResponse` (candidate/company/job
  summaries, resume summary, cover letter, salary/availability, status, star,
  notes, withdrawal, timestamps, screening). Wire `GET
  /api/companies/{companyId}/applications` with `CompanyApplicationFilterRequest`
  (`job`, `status`, `isStarred`, `aiShortListStatus`, `minAiScore`, `sortBy`,
  page/size), plus the detail, star/unstar, status, and note endpoints; the
  `sortBy` vocabulary is kept as `appliedAt` / `starred` / `aiScore`. Notes are
  filtered by the service to the current author, so the UI labels them private
  and only seeds the signed-in reviewer. `NEXT_STATUS` mirrors forward moves;
  rejection is limited to active stages and terminal cards show the recorded
  withdrawal. Local status/star/note edits use a fixed `DEMO_NOW` so the demo
  timeline stays internally consistent until the service is wired. The inbox
  reads optional `?job=<jobId>` and `?application=<applicationId>` params on mount
  so the jobs ledger can open it pre-filtered to one role and the screening desk
  can land directly on one candidate.
- `features/employer/candidates/data.ts` — the talent pool is seeded with 10
  profiles so the directory is usable without auth, an employer company id, or
  a shared API client. There is no employer candidate-directory endpoint yet;
  identity fields mirror `CandidateSummaryResponse` / `UserResponse`, while the
  profile aggregates (summary, work, education, skills, links) follow the
  resume-service shapes already used by the applications inbox. Role shortlists
  store job-service ids: the page reads the shared jobs store and only offers
  `ACTIVE` roles, so a newly published posting appears in the role shelf and
  shortlist controls without changing the seed. Search, availability, role
  shortlist, shortlisted-only, and sort filters are local. Email actions open
  the visitor's mail client; outreach entries, private notes, and shortlist
  toggles use a fixed `DEMO_NOW` and live in component state, so they reset
  when the route remounts. When the directory and activity services land,
  replace the seed and add shortlist/outreach/note persistence seams; until
  then the page footer states that the data is local.
- `features/employer/screening/data.ts` — the AI screening desk is seeded from
  the 17 employer applications and the live roles in the shared jobs store. The
  per-role rubrics (must-have/preferred skills, signal weights, minimum
  experience, auto-shortlist line) and screening records are local; the seed
  scores and `AiShortListStatus` values come from each application's stored
  `ApplicationScreeningResponse` snapshot. The local scoring model reads the
  resume skills/work history and produces the evidence signals and explanations
  used when a role is re-run. Review calls, rubric edits, and re-runs live in
  component state and reset on remount. Wire the application list and screening
  snapshot to `GET /api/companies/{companyId}/applications`, then replace the
  local run with the AI service's `POST /api/ai/application/screening-score`
  (`ScreeningScoreRequest` / `ScreeningScoreResponse`); rubric persistence,
  run history, and review decisions need their own endpoints. Only `ACTIVE`
  roles with applications appear, so a closed role's inbox rows stay in the
  applications screen.
- `features/employer/messages/` — the hiring inbox has no messaging service
  behind the gateway yet. `data.ts` seeds seven conversations (six candidate
  threads derived from the application inbox plus one internal hiring-manager
  thread) and four quick-reply templates; `store.ts` is the module store for
  unread counts, read/mark-unread, send, and new-thread creation, so the page
  and sidebar badge stay in sync across client-side navigation. Sending and
  thread creation use `MESSAGE_NOW`; a hard reload restores the seed. Wire the
  store seams to `GET /api/conversations`, `GET /api/conversations/{id}/messages`,
  `POST /api/conversations/{id}/messages`, `POST /api/conversations/{id}/read`,
  and `POST /api/conversations` when the service exists. Candidate contacts are
  joined to application ids in the seed so the thread header can deep-link to
  `/employer/applications?job=<jobId>&application=<applicationId>`.
- `features/employer/jobs/data.ts` — eight seeded postings shaped after
  job-service's `DetailedJobResponse`, so the ledger can be used without auth,
  an owner id, or a shared API client. Wire `GET /api/jobs/my-jobs` (paged),
  `PUT /api/jobs/{id}` (full-replace edit; rejected postings return to draft),
  `POST /api/jobs/{id}/publish` (draft → active), `POST /api/jobs/{id}/close`
  (active → closed), and `DELETE /api/jobs/{id}` (soft delete). `NEXT_JOB_STATUS`
  mirrors the two owner-side transitions; suspended, rejected, filled, and
  expired postings stay visible with recorded outcomes. Applicant counts match
  the 17 seeded inbox rows, and local lifecycle moves use the same `DEMO_NOW`
  as the inbox. `categoryId` / `skillIds` / `tagIds` stay numeric until the
  taxonomy lookups land. The "Review applications" links pass `?job=<id>` into
  `features/employer/applications`.
- `features/employer/jobs/create/` — the four-step composer maps to
  `POST /api/jobs/create`: Role (title, category, employment, experience, work
  mode, openings), Logistics (location, compensation, deadlines), Description
  (about/responsibilities/requirements/benefits plus skills and tags), Review.
  `data.ts` holds the typed form, DTO-aligned validation (title/category,
  city/country except remote, salary range/period, future dates, 20 skill/tag
  cap), and the payload builder. The live preview and required-field checklist
  sit in the sticky right rail on `xl` screens; the stepper collapses to a
  counter on mobile. `taxonomy.ts` supplies local category/skill/tag ids for
  the numeric `CreateJobRequest` fields — swap it for `GET
  /api/job-categories`, `GET /api/job-skills`, and `GET /api/job-tags` when the
  taxonomy client lands. "Save as draft" creates a `DRAFT`; "Publish job"
  models create followed by `POST /api/jobs/{id}/publish` and lands `ACTIVE`.
  The shared `features/employer/jobs/store.ts` adds the posting to the same
  ledger, and a route-state hand-off shows a one-shot success banner with
  View/Dismiss. Both actions require the full set of backend-required fields;
  a hard reload restores the seeded ledger.
- `features/employer/dashboard/components/applications-chart.tsx` — the weekly
  trend and its exact-data table read the same `APPLICATION_TREND` array;
  the disclosure follows the `@neumorphism-ui` chart pattern (registry
  component installed at `components/ui/chart.tsx`, reference block at
  `components/blocks/revenue-chart.tsx`, with `recharts` and the analytics
  libs in `lib/analytics-model.ts` / `analytics-copy.ts` available for a
  Recharts-based rewrite). Swap the array for the aggregated weekly series
  when an endpoint exists.
