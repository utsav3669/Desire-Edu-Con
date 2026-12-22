# Website Requirements Gap Audit

**Project:** Desire Educational Consultancy website  
**Authoritative reference:** `WEBSITE DEVELOPMENT REQUIREMENTS.pdf`  
**Audit date:** 22 December 2026

## Scope and evidence

This audit compares the PDF requirements with the existing Next.js routes, React components, CMS collections and APIs, PostgreSQL schema, source content, and CMS implementation notes. It treats the PDF as the requirements source and the codebase as evidence; a route title alone is not counted as working functionality.

No database schema or records were changed. I did not run the CMS CRUD health script because it temporarily creates, updates, and deletes rows. During the production build, public CMS reads logged Neon `fetch failed` / `ECONNRESET` errors; the app's source-content fallback allowed the build to finish. This confirms that the database could not be reached from this environment during the build, but does not establish whether the Development database itself is unavailable. Database-backed forms, CMS reads, media storage, and authentication therefore remain unverified end to end in this audit. Missing features below are recommendations only; none were implemented.

**Status meanings:**

- **IMPLEMENTED** — the requested feature is present in the code with the required core behavior.
- **PARTIAL** — a related route or component exists, but an important part of the PDF requirement is absent.
- **MISSING** — there is no implementation for the requested behavior.
- **NEEDS VERIFICATION** — source supports the behavior, but actual operation or live content could not be confirmed without a runtime check.

## A. Homepage

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Hero immediately communicates New Zealand and USA and features Nepali students | PARTIAL | `app/page.tsx`; `lib/cms/homepage-sections.ts`; `HeroVideoBackground` | The hero names NZ and USA and has general study/contact CTAs; the two destinations are prominent in their own cards. It does not offer the PDF's direct destination and budget buttons in the hero. Verify approved photography and use direct links if the requirement is retained. |
| Course discovery from the homepage | PARTIAL | `/courses`; `components/CourseFinder.tsx` | Course discovery exists on its own route, consistent with the approved homepage reduction. Add a homepage entry point only if the approved structure is revised. |
| Financial planning from the homepage | PARTIAL | `/plan-your-finances`; `/plan-your-finances/study-cost-calculator` | The calculator is on the finance route, not the homepage. Keep the homepage link concise if this PDF requirement is still expected there. |
| Scholarships from the homepage | PARTIAL | `/scholarships`; `components/ScholarshipExplorer.tsx` | Scholarship discovery exists on a dedicated route and is not a current homepage section. |
| Featured universities | NEEDS VERIFICATION | Homepage featured-university section in `app/page.tsx`; CMS `universities` collection | Cards are rendered only from published CMS rows marked `featured: true`; there is no static card fallback. Confirm the local Development database has published featured records and that they render. |
| Academic counselling and admission process | IMPLEMENTED | Homepage services and inline process in `app/page.tsx`; `/services`; `/services/[slug]` | Counselling and an application sequence are described. Institution decisions are correctly presented as institution-owned. |
| Genuine student success stories | IMPLEMENTED | `components/Testimonials.tsx`; `/success-stories`; CMS `testimonials` | Testimonial content and CMS editing are present. Confirm the live CMS set remains approved and genuine before publication. |
| Financial documentation and visa preparation | PARTIAL | `/plan-your-finances`; `/study-abroad/[country]/financial-documentation`; `/study-abroad/[country]/student-visa` or `/f1-visa` | Relevant information exists on inner pages rather than as a homepage section. |
| Pre-departure and arrival support | PARTIAL | `/prepare`; `/arrival`; destination guide routes | Destination-specific routes exist, but the homepage no longer contains the PDF's full support centre. |
| Parent and student information centre | PARTIAL | `/parents`; `/student-support` | Dedicated routes exist; they are not a single combined homepage information centre. |
| Counselling appointment booking | PARTIAL | Global `CounsellingModal`; `/appointments`; `components/StoredAppointmentPlanner.tsx` | Users can submit a preferred time for staff confirmation. There is no live availability calendar or reserved-slot booking. |

## B. Financial planning

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Total study cost calculator | PARTIAL | `/plan-your-finances/study-cost-calculator`; `StudyCostCalculator` in `components/InteractiveTools.tsx` | The client-side calculator totals user-entered figures and does not save them. It is a planning worksheet rather than a source-backed estimate. |
| Tuition, initial deposit, living costs, accommodation, insurance, visa, medical, tests, documents, airfare, settlement and other expenses | IMPLEMENTED | `calculatorFields` in `components/InteractiveTools.tsx` | All listed cost categories have inputs. Amounts are intentionally blank until supplied by the student. |
| First-year cost, total programme tuition, initial cash and ongoing annual expense comparison | PARTIAL | `results` calculation in `StudyCostCalculator` | Four outputs are shown, but the first-year formula is tuition plus recurring annual expenses; it excludes one-time costs. Clarify the label or include the intended one-time items in the total. |
| Foreign-currency and NPR estimates with a dated rate | PARTIAL | Calculator rate and rate-date inputs; `lib/financial-config.ts` | A user can enter a rate and date, but there is no reliable rate source, automatic refresh, source attribution, or approved CMS-managed rate. |
| Financial documentation centre | PARTIAL | `/plan-your-finances/financial-documents`; `financeDocumentTopics` in `lib/guide-content.ts` | Topics cover bank statements/certificates, fixed deposits, loans, employment, business/tax, property and income, source of funds, and large deposits. The guide is informational and does not yet provide a detailed, destination-specific evidence checklist for every listed document and case. |
| Sponsor and family-income guidance | PARTIAL | `/plan-your-finances/sponsor-and-family-income`; `/parents` | Relationship, income and multiple-source planning are discussed. The guide does not implement a detailed sponsor evidence workflow or an applicant-specific review. |
| New Zealand and USA financial requirements kept distinct | PARTIAL | `/plan-your-finances/new-zealand-finances`; `/plan-your-finances/usa-finances` | Separate guidance and official links exist. Content is static; official requirements and update dates need periodic verification. The source content shows a 8 December 2026 review date. |
| Financial readiness assessment | IMPLEMENTED | `/plan-your-finances/financial-readiness`; `FinancialReadinessAssessment` | Asks about destination, level, budget, savings, income, loan, assets and tuition plan. It stays in the browser and explicitly does not decide visa eligibility. |

## C. New Zealand study section

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Destination overview | IMPLEMENTED | `/study-abroad/new-zealand`; `lib/content.ts` | Overview, education context, reasons, official study and visa links, FAQs and related institution research are present. |
| Bachelor's and Master's information | PARTIAL | `/study-abroad/new-zealand/bachelors`; `/study-abroad/new-zealand/masters` | Both landing guides exist, but they provide planning guidance rather than a complete programme catalogue for each level. |
| Universities, polytechnics and institutes | PARTIAL | New Zealand `universities` and `polytechnics` guides; `/universities` | Research guidance and a directory exist. Destination page related listings use static `institutions`; detailed, current NZ provider records and a complete polytechnic directory are not confirmed. |
| Searchable course database with qualification, subject, institution, location, fee, duration, intake, academic and English filters | PARTIAL | `/courses`; `components/CourseFinder.tsx`; `lib/course-catalogue.ts` | Search and several text/fee filters are present. The catalogue contains **3 New Zealand course records** (5 total across both countries), far below the PDF's approximate 30–50 programme starter set. Academic and English requirements are mostly links rather than filterable fields. |
| Full course profiles: exact course, campus, NZQCF level, duration, fee, intake, academic/English entry, structure, career directions, work eligibility, official link and last-verified date | PARTIAL | `/courses/[slug]`; `CourseRecord`; course detail pages | Name, institution/location, qualification, duration, tuition, intake, source links and review date are represented. NZQCF level, structured course outline/career directions, work-eligibility detail and some English requirements are absent. |
| Course comparison | PARTIAL | `components/CourseFinder.tsx` | Visitors can compare up to three options, but the comparison contains only institution, tuition, intake and source; visitor-entered options are local to the page and disappear on navigation. |
| Tuition and living expenses | PARTIAL | NZ `tuition-and-living-costs` guide; `/plan-your-finances` calculator | General guidance and blank user-entered calculator fields exist. There is no comprehensive, source-backed city/provider cost dataset. |
| Scholarships | PARTIAL | `/scholarships`; `lib/scholarship-data.ts`; NZ `scholarships` guide | Search and a small starter set exist (one static NZ award); availability and terms are not automatically refreshed. |
| Admission and English requirements | PARTIAL | NZ `admission-requirements` guide; course profiles and official institution links | Guidance is present. Entry criteria are not complete structured fields across the course list. |
| Financial documents | PARTIAL | NZ `financial-documentation` guide; `/plan-your-finances/financial-documents` | Official source links and general evidence guidance exist. A fully detailed country-specific checklist with clear current verification is still needed. |
| Student visa guidance | PARTIAL | NZ `student-visa` guide; country page; official INZ links | Guidance and official links exist; current rules need regular editorial verification. |
| Post-study work information | PARTIAL | NZ `post-study-work` guide | General cautions and official link are present; no programme-by-programme eligibility verification. |
| Pre-departure and arrival guidance | PARTIAL | NZ `pre-departure` and `arrival-settlement` guides; `/prepare`; `/arrival` | Destination guidance and official links exist. Downloadable resources are not available, and live-rule updates remain editorial work. |

## D. USA study section

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Destination overview | IMPLEMENTED | `/study-abroad/usa`; `lib/content.ts` | Study context, institution research, visa links and FAQs are present. |
| Bachelor's and Master's information | PARTIAL | `/study-abroad/usa/bachelors`; `/study-abroad/usa/masters` | Both landing guides exist, but neither is backed by a broad searchable programme set. |
| University directory | PARTIAL | `/universities`; `components/UniversityDirectory.tsx`; `/universities/[slug]` | Search and country filters plus research profiles exist. Profiles do not consistently include programme listings, tuition, entry scores, scholarships, deadlines and full application procedures. |
| Verified university partners | PARTIAL | USA `verified-partners` guide; university CMS records | The site clearly says a research listing is not a partnership and requires written confirmation/logo permission. It does not currently expose a verified-partner register with agreement dates, status, approved logos and procedures. |
| STEM, business and accounting programmes | PARTIAL | USA `stem` and `business-accounting` guides; `/courses` | Subject guidance exists, but there are no complete searchable programme collections for these fields. |
| Scholarships and financial aid | PARTIAL | USA `scholarships-and-financial-aid` guide; `/scholarships` | Guidance and a small starter record set exist (one static USA award); current award terms and deadlines require ongoing checks. |
| Tuition and living expenses | PARTIAL | USA `tuition-and-costs` guide; USA finance page and calculator | Institution-specific estimates are discussed, but there is no complete current provider/city cost dataset. |
| Admission and English requirements | PARTIAL | USA `admission-requirements` guide; `/courses` and provider links | General guidance and some source links exist; requirements are not populated for a wide course set. |
| Financial documentation | PARTIAL | USA `financial-documentation` guide; `/plan-your-finances/usa-finances` | I-20/sponsor evidence guidance exists, but it is not a structured case checklist and needs periodic official-source review. |
| F-1 visa guidance | PARTIAL | USA `f1-visa` guide; official State Department and Study in the States links | Guide exists; current SEVIS, interview and case-specific requirements need ongoing verification. |
| Pre-departure and arrival support | PARTIAL | USA `pre-departure` and `arrival-and-support` guides; `/prepare`; `/arrival` | Destination-specific planning is present, but downloadable handbooks and an operational follow-up process are not. |
| Required university profile fields and application procedure | PARTIAL | University CMS collection and profile route | Generic records can store data, but the public profile layout primarily exposes official sources/status and a checklist; it does not provide all PDF fields in a consistent structured display. |

## E. Student support

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Pre-departure preparation centre | IMPLEMENTED | `/prepare`; country `pre-departure` guides | Travel/document topics and destination links are present. |
| Downloadable NZ/USA handbooks, packing/document checklists and parent guide | MISSING | Resource cards in `/prepare` | The cards show disabled “unavailable” controls. No handbook PDFs are present in the repository media inventory. Create and approve files before exposing downloads. |
| Student checklists | PARTIAL | `/prepare`; destination guide checklists | Checklist topics are displayed, but they are not downloadable, user-progress-tracked or fully destination-specific in one place. |
| Arrival and settlement guidance | PARTIAL | `/arrival`; NZ and USA arrival guides | Country guidance and official links exist. The page is informational and does not provide a managed settlement service. |
| Destination-specific after-arrival support | PARTIAL | `/student-support`; NZ and USA arrival guides | Check-in, contact and support topics are present; there is no staff-operated student follow-up system. |
| Arrival confirmation, accommodation check, enrolment check, 30/90-day and semester follow-up, feedback and support records | MISSING | `/student-support` milestones | The route describes a timeline only. No private case record, task, reminder, feedback or follow-up workflow exists. |
| Parent information centre | IMPLEMENTED | `/parents`; parent CMS collection and FAQs | Costs, sponsorship, safety, insurance, student responsibilities and family questions are covered. |
| Family counselling | PARTIAL | `/appointments`; `StoredAppointmentPlanner` | Family counselling can be requested and stored as a preferred appointment type, but scheduling and confirmation remain manual. |

## F. Enquiries and administration

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Short student enquiry form | IMPLEMENTED | `components/EnquiryForm.tsx`; `components/CounsellingModal.tsx` | Captures name, mobile, email, destination, study level, intake and consent; the modal adds academic context. |
| Secure database persistence | NEEDS VERIFICATION | `app/api/public-submissions/route.ts`; Neon tables `cms_enquiries`, `cms_appointments` | The route validates, rate-limits and inserts submissions with revisions/activity. No live submission was run in this audit because doing so writes a database record. |
| Admin dashboard and private inbox | NEEDS VERIFICATION | `/desireadmin`; `components/admin/AdminConsole.tsx`; CMS `enquiries` and `appointments` | Dashboard/API code and inbox collections exist. Database-backed loading and role behavior were not exercised in this audit. |
| Lead details and status management | PARTIAL | Admin collection editor and `StructuredFieldsEditor` | Enquiry records store basic form fields and `leadStatus`; the generic editor can change JSON. There is no purpose-built lead workspace or complete academic/financial lead profile. |
| Counsellor assignment | MISSING | No counsellor assignment UI or defined assignment field was found | Add a staff/counsellor directory and an assignment control as a later approved feature. |
| Follow-up dates and notes | MISSING | No lead follow-up history or reminder workflow was found | Add follow-up records and task/reminder handling as a later approved feature. |
| Application, offer, visa and enrolment tracking | MISSING | No dedicated stage model or workflow was found | Add separate stage/status fields, history and dashboard views as a later approved feature. |
| Email and WhatsApp notifications | MISSING | Forms provide direct email/WhatsApp links as fallback/continuation; no notification provider is called by `app/api/public-submissions/route.ts` | Configure and test authorised email/WhatsApp integrations before claiming notifications. |
| Appointment management | PARTIAL | `appointments` CMS module; `/appointments`; public submissions API | Requests are stored with date/time preference and visible to staff in the CMS. There is no calendar availability, conflict check, automatic confirmation or notification. |

## G. Marketing and technical requirements

| PDF requirement | Status | Existing implementation | Gap and recommended next step |
|---|---|---|---|
| Google Analytics 4 and Search Console | MISSING | No analytics or Search Console integration found; privacy defaults state no tracker is installed | Add approved account verification and measurement setup only after the owner supplies the relevant access/configuration. |
| Google Tag Manager, Meta Pixel and Google Ads conversion tracking | MISSING | No tag manager, advertising pixel or conversion event integration found | Add consent-aware tags and verified enquiry/appointment conversion events if approved. |
| UTM campaign tracking and campaign-to-enquiry reporting | MISSING | Submission stores `sourcePath`, but no UTM capture/reporting is present | Capture campaign parameters and expose source reporting in a later approved lead workflow. |
| SEO-friendly URLs, titles, descriptions, canonical and social metadata | PARTIAL | `lib/metadata.ts`; CMS `seoSettings`; route metadata; `/robots.txt` and `/sitemap.xml` | Canonicals, title/description, Open Graph and Twitter cards exist. The sitemap is generated from source arrays rather than all published CMS records, so CMS-only pages may be omitted. |
| Structured data | PARTIAL | `components/JsonLd.tsx`; organization/local-business, breadcrumbs, WebSite and ItemList schemas | Core organization and listing schemas exist. Course-level and several page-specific schemas are absent; validate output before adding more. |
| Dedicated NZ/USA undergraduate/postgraduate, scholarship and financial landing pages | IMPLEMENTED | `/study-abroad/new-zealand/bachelors`, `/study-abroad/new-zealand/masters`, `/study-abroad/usa/bachelors`, `/study-abroad/usa/masters`, `/scholarships`, `/plan-your-finances` | Routes and landing content exist. Their breadth is limited by programme/scholarship data gaps noted above. |
| Responsive desktop/mobile versions | NEEDS VERIFICATION | Global breakpoints and route-specific responsive rules in `app/globals.css` | The CSS contains mobile/tablet layouts. Browser-based screenshots could not be obtained in this environment: the computer-use helper failed to start, headless Edge exited before rendering, and headless Chrome's GPU process crashed. CSS width/column constraints were reviewed, but visual verification is still outstanding. |
| Performance | NEEDS VERIFICATION | `components/Picture.tsx` provides responsive `srcSet`, lazy loading and async decoding; `HeroVideoBackground` defers playback until visible and respects reduced-motion preference | These mechanisms exist, but no Lighthouse/Core Web Vitals run was completed, so page-level performance is not confirmed. |
| Website security | PARTIAL | `lib/cms/auth.ts`; admin APIs; public submission route | Scrypt password hashing, signed HTTP-only/SameSite sessions, server-side session rows, CSRF checks, role checks, request caps and rate limiting are present. Security headers, external review and live security behavior were not verified. |
| CMS content management and scheduled publishing | NEEDS VERIFICATION | 26 allowlisted collections in `lib/cms/collections.ts`; generic CRUD APIs; media APIs; revision/activity and scheduled-publish routes | Source supports CRUD, draft/publish/archive/schedule, restore, roles, media and logs. End-to-end database, Blob and fresh-session operation was not tested in this report. |
| University/institution partnership management | PARTIAL | CMS `universities` collection; USA `verified-partners` guide | The site can store generic institution data and states that a research listing is not a partner. Agreement validity, status transitions, approved marketing material/logo controls and partner-specific workflows are not implemented. |

## Other PDF delivery requirements

| PDF requirement | Status | Evidence and next step |
|---|---|---|
| Staff training and documentation | PARTIAL | `docs/ADMIN-CMS-IMPLEMENTATION.md` documents architecture and setup for developers. It is not a staff training guide; provide an editor-focused guide and training after approval. |
| Complete source code | NEEDS VERIFICATION | The project source is present in the local repository. Ownership, backup and access control for all copies are outside this code audit. |
| Third-party account ownership/access and student-data control | NEEDS VERIFICATION | Provider account ownership cannot be confirmed from source. Confirm with the business owner and providers before final handover. |
| Proposed sitemap, technology stack, delivery timeline, cost breakdown and milestone plan | MISSING | The PDF requests these as project proposal deliverables. They are not website features and were not part of the footer-only implementation. |

## Prioritized follow-up list

1. **P0 — Verify the Development database and inbox flow.** Use a non-production test submission and confirm it appears in `/desireadmin`, then verify session and permissions. This report did not perform write tests.
2. **P1 — Build the lead workflow.** Add counsellor assignment, follow-up notes/dates, application/offer/visa/enrolment stages, and a reporting view. The current generic JSON editor is not a full pipeline.
3. **P1 — Expand and maintain course data.** The current static catalogue has five records total (three NZ, two USA), versus the PDF's approximate 30–50 researched programmes. Add the missing structured fields, source-review process and useful comparison fields.
4. **P1 — Publish approved downloadable student resources.** Create and approve NZ/USA handbooks, packing and document checklists, and the parent guide; connect the currently disabled resource controls.
5. **P1 — Complete the finance estimate.** Decide the first-year total formula and add a reliable, dated, sourced FX workflow. Keep official amounts blank until verified.
6. **P1 — Add enquiry notifications and appointment operations.** Email/WhatsApp alerts and appointment availability/confirmation are not connected.
7. **P2 — Add analytics and conversion reporting.** Configure GA4/Search Console/GTM/Meta/Ads only with owner-approved accounts and consent behavior; capture UTM attribution into submissions.
8. **P2 — Complete partner records and profile fields.** Confirm current agreements/permissions before showing any official partner and add validity/status/approved-material controls.
9. **P2 — Make SEO output CMS-complete.** Include published CMS routes in the sitemap and validate structured data across programme and institution pages.
10. **P2 — Verify runtime quality.** Run browser responsive checks, CMS CRUD/media checks against Development, and a performance measurement. Do not use Production for these checks.
11. **P3 — Prepare staff handover material.** Write an editor/counsellor guide and verify account ownership/access with the business owner.

## Footer work completed in this task

Only `app/globals.css` was changed for the footer. The existing footer component, content, destination image, overlay, contact details and links remain as before. Desktop grid sizing now gives more width to the long Explore and Services items and the contact column; navigation lists use one-column flex rows with `white-space: nowrap` and 9px vertical gaps. At tablet widths the footer changes to three columns; at mobile widths it retains two columns and then one column below 560px. The logo description is 14px with a 1.58 line height.

**Verification:** `npm.cmd run typecheck` passed. `npm.cmd run build` passed and generated all 188 static pages/routes; Neon public-read attempts during that build failed with `ECONNRESET`, so the build used source fallbacks. `http://localhost:3000` returned HTTP 200, and its served CSS included the updated grid and `white-space: nowrap` rule. A visual viewport check could not be completed because the computer-use helper failed to start and both headless browser attempts failed; the responsive CSS was reviewed at its 1160px, 960px, 760px and 560px breakpoints, but browser visual confirmation is still outstanding.
