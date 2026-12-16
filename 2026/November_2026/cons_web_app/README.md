# Umufasha

A mobile-first public-service information directory and employment prototype for Rwanda, based on the Public Services and Employment Platform blueprint.

## Run the standalone app

The project root uses plain HTML, CSS, and JavaScript and needs no package installation:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`.

## Run the Vite app

The independently runnable copy is in [`vite-version`](./vite-version/):

```powershell
Set-Location vite-version
npm install
npm run dev
```

Use `npm run build` from `vite-version` to create the production-ready static site in `vite-version/dist`.

## Prototype features and boundaries

- Browse public-service topic guides, search categories, and follow the official portal for current information.
- Create, preview, and print a CV (or save it as PDF) from information stored in this browser.
- Explore sample jobs, local services, and requests; filter and save listings in the demo.
- Find job listings or internships from the Find Work navigation dropdown. Internship results include job posts whose employment type is set to “Internship.”
- Apply to listings with a complete profile, message, and required PDF; applications appear in the admin inbox.
- Signed-in employers can post reviewed job listings with employment type, compensation, location, organization, and an optional application deadline; admins must approve posts before public listing.
- The notification bell tracks newly published jobs and jobs approved by administrators. Shared alerts are refreshed from Supabase every 30 seconds, and unread state is saved in this browser.
- A testimonials and completed-work section reserves space for client-approved project, permit-support, and consultation stories. It is labeled as forthcoming until verified testimonials are supplied.
- The hero banner rotates through construction, interior design, project management, and housing highlights, with manual controls and reduced-motion support.
- Visitors can send suggestions and project-help requests from Contact Us; messages are stored in the admin inbox and emailed to the Umufasha team.
- Contact information includes the supplied email, phone, LinkedIn profile, and website.
- Signed-in members can submit service and job listings for admin review; approved shared listings are stored in Supabase.
- Admins can approve/reject registrations, publish member submissions, add shared services/jobs, and remove shared listings.
- Use English, Kinyarwanda, or French for the available interface translations.
- Switch between light and dark themes; your choice is saved in this browser. The palette uses white (`#FFFFFF`), deep slate (`#0F2027`), and solar amber (`#F4A261`).

Public-service topics and sample listings are illustrative. Umufasha does not submit government applications, verify employers or users, accept government fees, or track agency status. Application documents are private to the applicant and authorized Umufasha administrators; confirm current service availability, official requirements, and job details with the responsible organization.

## Authentication setup

Both versions support Supabase Auth email/password accounts, password recovery, Google sign-in, and Facebook sign-in. The project URL and publishable key are configured in `auth-config.js` and `vite-version/auth-config.js`. A publishable key is intended for browser use; **never** put a Supabase secret/service-role key in the app.

1. In Supabase Dashboard → SQL Editor, run [`supabase-setup.sql`](./supabase-setup.sql). It creates profiles, approval controls, shared listings, job activity notifications, applications, contact messages, row-level security rules, and private upload buckets. Re-run it when upgrading an existing Umufasha database.
2. In Authentication → URL Configuration, allow your local and production redirect URLs (for example `http://localhost:8000/**` and `http://localhost:5173/**`).
3. Configure email confirmation and production email delivery in Supabase. OAuth sign-in requires enabling each provider and setting its credentials in Supabase.
4. Create or use the Supabase Auth account `husaynomar2020@gmail.com` with a password you choose. Confirm the email if confirmation is enabled, then sign in to open the Admin console from the account dashboard. Do not put an admin password or Supabase secret key in app files.
5. Deploy the application and contact email functions and set their server-side email secrets as described below.
6. Test signup, confirmation, login, password recovery, profile saving, PDF/photo uploads, registration review, shared listing management, and an application on the deployed origin.

The setup SQL allowlists `husaynomar2020@gmail.com` as the initial administrator. To use a different admin email, change the email in the `umufasha_admins` insert before running the SQL, or update that protected table from the Supabase SQL Editor. Admin status is checked by Supabase row-level security and database functions; hiding the console in the interface is not the security boundary. New registrations begin with `pending` approval status, but may use the app while pending. Administrator approval does not replace Supabase email confirmation.

The text-only CV preview, saved items, and user-created requests remain browser-local. Applications and Contact Us messages are stored in Supabase.

## Supabase profile and file storage

After running the SQL setup, signed-in users can save their name, phone, professional headline, and bio to `public.profiles`. They can upload a PDF CV (up to 10 MB) and a JPG, PNG, or WebP profile picture (up to 5 MB). Uploaded files are private, stored under the user's ID, and accessed through short-lived signed URLs. The app does not expose a secret key or make profile files public.

Approved shared service/job listings are stored in `public.listings`. Admin-created listings publish immediately; member-submitted listings require an admin to publish them. Existing sample listings, the CV form's text-only preview, saved items, and service requests remain browser-local demo features.

## Application inbox and email notifications

Applicants must sign in and provide their full name, account email, phone number, professional headline, profile summary, message, and a PDF document (up to 10 MB). The application and PDF are stored in Supabase; only the applicant and admins can read the private document. Admins can review applications, update their status, and open a short-lived signed PDF link in the Admin console. An email notification to `husaynomar2020@gmail.com` includes the application details and a seven-day document link.

Email is sent by [`supabase/functions/notify-application/index.ts`](./supabase/functions/notify-application/index.ts), not directly from the browser. Deploy it with the Supabase CLI and configure a verified Resend sender:

```powershell
supabase login
supabase link --project-ref gbctymfrperrbeksbvkj
supabase functions deploy notify-application
supabase secrets set RESEND_API_KEY=your-resend-api-key RESEND_FROM_EMAIL="Umufasha <applications@your-verified-domain>" APPLICATION_INBOX_EMAIL=husaynomar2020@gmail.com
```

Keep the Resend key and Supabase service-role key in server-side secrets only. If the function or email provider is unavailable, the application remains in the Supabase admin inbox and the app reports that the email notification failed.

## Contact messages

The Contact Us form accepts suggestions, project-help requests, and general questions without requiring an account. Messages are stored in `public.contact_messages`; only administrators can read them or update their status in the Admin console. An email notification is sent to `husaynomar2020@gmail.com`, with replies directed to the sender.

Deploy the public contact notifier with JWT verification disabled (the form is available to signed-out visitors). It accepts only the ID of an existing stored message; email is sent server-side using the same Resend sender:

```powershell
supabase functions deploy notify-contact --no-verify-jwt
supabase secrets set CONTACT_INBOX_EMAIL=husaynomar2020@gmail.com
```

`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and the project’s server-side `SUPABASE_SERVICE_ROLE_KEY` must be configured in Supabase secrets. If email delivery fails, the message remains available in the Admin console.

## Production rollout

The frontend is ready to build as a static site; connecting the live backend still requires these deployment steps:

1. Run [`supabase-setup.sql`](./supabase-setup.sql) in the intended Supabase project.
2. Deploy `notify-application` and `notify-contact`, and configure the Resend and server-side Supabase secrets described above.
3. Add the final production origin to Supabase Authentication → URL Configuration and configure any OAuth providers you plan to offer.
4. Run `npm run build` from `vite-version` and deploy the contents of `vite-version/dist` to a static web host.
5. Test registration, sign-in, password recovery, uploads, applications, contact messages, and admin moderation on the deployed origin.

The Supabase SQL and email functions have not been deployed by this project workspace; completing those steps is required before live account, persistence, and email features are available.
