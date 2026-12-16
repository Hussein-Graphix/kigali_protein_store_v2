# Public Services and Employment Platform: Product and Build Blueprint

**Purpose:** Define a trustworthy, accessible platform for discovering and applying for public services, building CVs, publishing jobs and classified ads, and connecting job seekers with verified employers and hiring managers.

**Scope note:** This blueprint uses IremboGov as a reference for breadth of public-service categories. It does not imply that this project is affiliated with, endorsed by, or authorized to reproduce IremboGov, nor that it can submit applications to government systems. Integrations, branding, service content, fees, and use of government identity or payment systems require the relevant agreements and approvals. Confirm the current official service catalog before implementation: it changes over time.

## 1. Product vision

Build one mobile-first portal that helps people:

- Find reliable information about public services and understand eligibility, documents, fees, and application steps.
- Start, save, track, and receive updates on service applications where an authorized agency integration exists.
- Create and maintain a CV, then use it to apply for work.
- Find jobs across formal, informal, entry-level, skilled, professional, seasonal, and contract work.
- Publish and discover approved classifieds, including business and service listings.
- Connect safely with verified companies, recruiters, and hiring managers.

The platform should make clear which services are informational, which are managed by the platform, and which are processed by an external public authority.

## 2. Reference public-service catalog

Use a configurable catalog rather than hard-coding a static list. IremboGov's official support catalog groups content across areas including family/civil status, immigration and emigration, identification, land, car and motor services, health, education, and other services. Its support pages also cover trade and industry, foreign affairs/consular services, justice, sports, infrastructure, and additional agency services. Treat these as discovery categories to validate with the current official catalog and participating agencies.

Suggested initial taxonomy:

| Category | Example service topics (illustrative; agency validation required) |
|---|---|
| Family and civil status | Birth, marriage, death, adoption, family records, residence/status certificates |
| Identity and population | National identity, corrections/replacements, population registration, digital identity |
| Immigration and consular | Passports, visas, permits, legalization, apostille, consular support |
| Land and property | Title information, transfers, caveats, permits, land-related payments |
| Transport and road safety | Driving tests/licences, vehicle inspection, traffic fines, transport permits |
| Health | Community health insurance, health-facility services, approved health-related applications |
| Education | Qualification equivalency, education recommendations, TVET/REB/HEC services |
| Justice and public safety | Criminal record/clearance, notary, gazette, police or correctional service requests |
| Trade, industry, and business | Licensing, inspection, import permits, tax-related exemptions, business regulation |
| Agriculture, environment, and infrastructure | Permits, inspections, laboratory/field tests, climate data, regulated inputs |
| Culture, tourism, and sports | Museum bookings, heritage, tourism-related permits, sports recommendations |
| Utilities and local services | Water/electricity requests, local authority services, community information |
| NGO and faith-based organizations | Registration, governance, and reporting services where offered |

Each catalog record should have: official name, plain-language description, responsible institution, eligibility, required documents, current fee (or “confirm with agency”), estimated processing time, application channel, accessibility/language notes, last verified date, official source link, and whether online application or status tracking is actually supported.

**Important:** Do not represent illustrative topics above as currently available services, promise approval or processing times, collect sensitive documents without a defined legal basis, or accept payment for a government service unless an authorized arrangement exists.

## 3. User groups and permissions

- **Visitor:** Browse public information and public jobs/ads; search without an account where appropriate.
- **Citizen/service applicant:** Manage profile, service applications, saved items, notifications, and consent.
- **Job seeker:** Build a CV, control its visibility, apply, save jobs, and manage interviews.
- **Employer/company:** Create a company profile, submit verification evidence, publish vacancies and ads, review applicants, and manage hiring users.
- **Hiring manager/recruiter:** Operate under a verified employer account with scoped permissions.
- **Service provider/agency officer:** Review only assigned applications and update authorized service statuses.
- **Content moderator:** Review reports and flagged listings; cannot approve official identity or agency decisions.
- **Platform administrator:** Manage taxonomy, configurations, access, and audit workflows; sensitive actions require elevated controls.
- **Management approver:** Review organizational, employer, agency, and privileged-user requests. Approval authority is configurable and auditable.

Use role-based access control (RBAC), with organization-level scopes and least privilege. One person may hold multiple roles, but role changes and organization switching must be explicit and logged.

## 4. Core product modules

### A. Accounts, identity, and onboarding

- Sign up with phone or email; verify possession with a one-time code or verified link.
- Collect only data required for the selected purpose. Allow separate profiles for personal use and organization representation.
- Offer optional identity verification through an approved provider or official integration. Display verification status and source; do not label a user “government verified” based on an unverified upload.
- Provide password/passkey options, recovery, active-session management, account closure, consent history, and accessible multilingual onboarding.
- Support assisted/digital-agent journeys only with explicit user authorization, identity of the assisting agent, and a clear record of actions taken on the user's behalf.

### B. Public service directory and application tracking

- Search and filter by category, institution, audience, location, online availability, cost, and required documents.
- Provide a guided checklist and explain what happens at each step.
- Save an application draft and issue a reference number on successful submission.
- Show statuses from an explicit workflow (for example: Draft → Submitted → Under review → Action required → Approved/Rejected/Withdrawn), with status provenance and timestamps.
- Provide receipts and notifications for submitted actions and payments, where applicable.
- Separate platform status from agency status. If no agency integration exists, offer instructions and official links rather than implying a submitted application.
- Provide an accessible support and complaint route, with escalation to the responsible institution where agreed.

### C. CV builder and job seeker profile

- Guided sections: contact preferences, summary, skills, work history, education, training/certificates, languages, portfolio, references (optional), and desired work.
- Templates for entry-level, experienced, academic, trade, public-sector, and creative profiles; export to PDF and printable format.
- Save versions, import existing CV content with user review, and suggest improvements without inventing qualifications or employment history.
- Let job seekers decide whether a profile is private, visible to approved employers, or visible only when applying. Provide a preview of employer-visible information.
- Include consent and retention controls for uploaded CVs and documents.

### D. Jobs, employers, and hiring workflow

- Job categories cover formal and informal work, skilled trades, professionals, public/private/nonprofit employers, internships, apprenticeships, temporary, seasonal, remote, and local work.
- Job post fields: role, duties, qualifications, pay range or pay basis, location, schedule, contract type, application deadline, employer, contact/application method, and accommodations.
- Require employer verification before posting. Route high-risk or suspicious posts to manual review.
- Job seeker flow: search → save → apply with selected CV/profile → receive confirmation → track status → manage interview/contact preferences.
- Employer flow: create company → submit verification → management review → add hiring manager → draft vacancy → moderation/approval as configured → publish → review applicants → record decisions and communications.
- Avoid exposing candidate contact details until the candidate has consented or applied. Do not rank people using protected characteristics.

### E. Classified ads and service listings

- Support a configurable set of allowed ad types (for example: goods, housing, local services, training, and business opportunities) with prohibited categories and clear rules.
- Separate jobs from classifieds so job moderation and application flows remain consistent.
- Use structured fields, location, expiry date, report/block controls, ownership verification where appropriate, and moderation queues.
- Add fraud/scam detection signals and user reporting; provide appeal and takedown processes.

### F. Messaging and notifications

- In-platform messaging between job seeker and employer after an application or explicit contact request.
- Notifications through in-app, email, and SMS/WhatsApp only where configured and consented to; avoid putting sensitive personal data in message previews.
- Templates in supported languages, delivery status, notification preferences, and quiet hours.

### G. Management approval and authentication

Authentication confirms that a user controls a login method. Verification confirms a particular claim. Authorization determines what an authenticated user may do. Approval is a separate governance decision; document each separately.

Recommended approval gates:

1. **User account:** Verify phone/email; allow basic use subject to rate limits and terms.
2. **Employer/company:** Collect registration evidence and authorized representative details; verify manually or with an approved registry source; record reviewer, decision, reason, evidence reference, and review date.
3. **Hiring manager:** Invite by a verified company admin; require acceptance and optional MFA; grant a scoped role only after employer approval.
4. **Agency/service-provider account:** Require an authorized agency sponsor and management approval; provision only assigned institution/service scopes.
5. **Privileged staff/admin:** Require named sponsorship, management approval, MFA, least privilege, and periodic access review.
6. **Content:** Moderate ads/jobs based on risk and policy; keep moderation independent from identity verification.

Approval states: `draft`, `submitted`, `in_review`, `needs_information`, `approved`, `rejected`, `suspended`, `expired`. Every transition records actor, timestamp, reason, and evidence reference. Provide an appeal path and prohibit a reviewer from approving their own request. Use MFA for privileged roles and step-up verification for sensitive changes. Use secure password hashing, short-lived sessions, rate limiting, CSRF/XSS protections, and audited recovery flows.

## 5. Key workflows

### Citizen service application

1. Browse or search a service and review its official source, requirements, fees, and eligibility.
2. Sign in if that service requires an account; verify identity only to the level actually required.
3. Complete a guided form and upload only required documents.
4. Review a summary, privacy notice, and any payment amount/provider before submission.
5. Receive a reference and receipt; track only statuses supplied by the platform or authorized agency integration.
6. Receive an action-required notice or outcome and use the support/appeal path.

### Employer onboarding and vacancy

1. Create a personal account and company profile.
2. Submit organization evidence and authorized representative details.
3. Management reviews the request, records a decision and reason, and notifies the applicant.
4. An approved company admin invites hiring managers and assigns scoped permissions.
5. Hiring manager submits a vacancy; moderation checks completeness, policy, and fraud signals.
6. Publish; candidates apply with controlled CV sharing; employer records communication and outcome.

### Job seeker CV and application

1. Create account and choose profile visibility.
2. Build or import a CV and review every generated suggestion.
3. Find a suitable job, view verified employer and post details, and choose which CV to share.
4. Submit and receive a confirmation; manage employer messages and application status.
5. Withdraw, delete, or update the CV and consent settings.

## 6. System architecture

Start with a modular web application and API; keep domain boundaries clear so services can later scale independently. Avoid microservices until scale or team ownership requires them.

```text
Web / Mobile Web / Assisted Service Interface
                  |
         API Gateway / BFF
                  |
  Identity & Access | Catalog & Applications
  CV & Profiles    | Jobs & Employer Hiring
  Classifieds      | Moderation & Approval
  Notifications    | Audit & Reporting
                  |
 PostgreSQL + object storage + search index + job queue
                  |
 SMS/email/payment/identity/agency integrations (approved only)
```

Suggested baseline stack (adapt to team expertise): TypeScript with a maintained web framework for the UI and API, PostgreSQL for transactional data, object storage for private uploads, a queue for notifications and review tasks, and a search index only when database search is insufficient. Use infrastructure-as-code, separate development/staging/production, encrypted backups, centralized logs, monitoring, and documented recovery procedures.

### Main data entities

`User`, `AuthFactor`, `ConsentRecord`, `Organization`, `OrganizationMember`, `RoleGrant`, `VerificationCase`, `ApprovalDecision`, `ServiceCategory`, `ServiceListing`, `Application`, `ApplicationDocument`, `PaymentReference`, `CV`, `Experience`, `Education`, `Skill`, `Job`, `JobApplication`, `Conversation`, `ClassifiedAd`, `ModerationCase`, `Notification`, `AuditEvent`.

Use UUIDs, created/updated timestamps, explicit status enums, soft deletion only where legally and operationally appropriate, and retention policies. Store files outside the database with short-lived signed access, malware scanning, file type/size limits, and encryption. Do not store passwords in application tables or retain payment card details.

## 7. Security, privacy, accessibility, and trust

- Complete a data inventory and privacy impact assessment before collecting national ID numbers, biometrics, criminal records, or other sensitive data.
- Collect minimum necessary data; document purpose, legal basis, access, retention, deletion, and sharing for every field and workflow.
- Encrypt transport and sensitive stored data; keep secrets in a managed secrets store; rotate keys and credentials.
- Enforce tenant isolation for organizations, authorization on every API request, audit trails for sensitive reads/changes, and review alerts for unusual access.
- Protect document uploads with malware scanning, private storage, size/type checks, and expiring download links.
- Provide consent controls, data export/correction/deletion procedures, breach response, and vendor due diligence.
- Make core journeys usable on low-bandwidth mobile devices, keyboard/screen reader, and supported local languages. Provide clear error messages and assisted support.
- Establish safeguards against fake vacancies, discriminatory hiring, impersonation, forged documents, harassment, and fraudulent payment requests.
- Engage qualified local counsel and relevant public authorities to confirm applicable data protection, labor, consumer, accessibility, records, and government service requirements before launch.

## 8. Operations and governance

- Maintain named product, security, support, moderation, and service-content owners.
- Give every service entry an agency/source owner, verification date, and review cadence. Flag stale entries for review.
- Publish understandable terms, privacy notice, employer rules, ad policy, accessibility statement, and complaint/appeal process.
- Define support SLAs by issue type; provide agent tooling with scoped access and full audit logging.
- Track incidents, failed integrations, payment reconciliation (if authorized), moderation outcomes, and service-content freshness.
- Use a change process for policy updates, service catalog changes, and approval authority changes.

## 9. Delivery roadmap

### Phase 0 — Discovery and authorization

Interview citizens, job seekers, employers, agencies, and assisted-service providers. Confirm target jurisdiction, official service catalog, content rights, integrations, data rules, language/accessibility needs, and approval authorities. Produce a service inventory and threat/privacy assessments.

### Phase 1 — Trustworthy directory and employment MVP

Launch public service directory with official links and verified metadata; accounts with phone/email verification; CV builder; verified employer onboarding; jobs and applications; basic classifieds with moderation; admin approval console; audit log; support and reporting.

### Phase 2 — Workflow depth

Add application drafts/status tracking, employer messaging, interview management, CV export, improved search, multilingual content, SMS/email preferences, analytics, and appeals. Introduce service-provider portals only with agency sponsorship.

### Phase 3 — Authorized integrations and scale

Integrate identity, government systems, payments, and service status only under written agreements and technical/security review. Add mobile apps or USSD/assisted channels if user research warrants them. Expand monitoring, disaster recovery, and service-level operations.

## 10. MVP acceptance criteria

- A visitor can find a service, understand requirements and source freshness, and reach the official application channel.
- A user can create/verify an account, recover access, and manage consent and notifications.
- A job seeker can build/edit/export a CV, choose visibility, apply, and track their own application.
- An employer can submit verification evidence; a manager can approve/reject with a recorded reason; only approved organizations can publish jobs.
- Hiring managers have scoped access and cannot see applicants outside their organization.
- Users can post and report allowed classified ads; moderators can review, action, and record appeals.
- Sensitive actions are authorized and audited; an organization cannot access another organization's records.
- The interface works on mobile, supports keyboard navigation, and clearly distinguishes platform processing from external agency processing.

## 11. Measures of success

Measure successful service-information journeys, service listing freshness, application completion and abandonment, time to employer verification, legitimate job-post rate, candidate response time, completed hiring connections, report resolution time, fraud reports, accessibility task success, and user trust. Do not optimize solely for account creation or application volume.

## 12. Official reference links

- [IremboGov Support Center: service categories and account guidance](https://support.irembo.gov.rw/en/support/home)
- [IremboGov Support Center: solutions catalog](https://support.new.irembo.gov.rw/en/support/solutions)
- [IremboGov Support Center: other services](https://support.irembo.gov.rw/en/support/solutions/47000523349)
- [IremboGov Status](https://status.irembo.gov.rw/)

These links are starting points for discovery, not a substitute for confirmation from the responsible agency or an authorized integration partner.
