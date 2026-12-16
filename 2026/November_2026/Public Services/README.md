# Imbere — Public Services & Opportunities

A dependency-free, mobile-friendly prototype built from the platform blueprint. It runs in a modern browser and stores its demo data in that browser's local storage.

## Run it

Open `index.html` directly, or serve this folder with any static web server. For example, if Python is installed:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## What is included

- Public service discovery across 13 reference categories, with search and informational detail panels.
- Browser-local demo accounts for job seekers, employers, and management.
- CV editor, live preview, and print/save-as-PDF action.
- Searchable jobs, applications, employer workspace, and organization approval.
- Community classified ads, report action, and review queue.
- Management approval queues for employers, jobs, and ads. Decisions record reviewer and timestamp.
- Responsive layout for desktop and mobile.

To explore approval workflows, choose **Use management demo** on the account dialog. This seeds a sample employer, job, and classified ad waiting for review.

## Demo limits and production work

This is a runnable frontend prototype, not a production deployment. Accounts, data, and approval decisions live only in the current browser profile. There is no server authentication, shared database, secure document storage, identity verification, payment processing, SMS/email delivery, or government-system integration. The management role is intentionally available in demo mode and must be restricted to authorized staff in a real deployment.

The public services section is an informational discovery directory. It does not submit government applications or guarantee that each illustrative topic is currently offered. Confirm content, official links, fees, eligibility, and integrations with the responsible agency before launch. Never enter real sensitive identity or application data into this demo.

The Google Fonts import is optional; the app falls back to system fonts if it cannot load.
