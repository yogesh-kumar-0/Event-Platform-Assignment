# Event Platform

A full-stack event management and free-registration platform built for the Addon
Shareware Private Limited hiring assignment. Organizations can create events,
customize public event pages, define registration forms and ticket categories,
publish event links, and manage registrations. Platform administrators can
review organizations and events.

All registrations are free. The application does not process payments.

## Project status

The application has a Vercel deployment, but each API route should be verified
after deploying the latest commit. No reviewer demo account or demo video is
included in this repository yet. See
[Known gaps and submission checklist](#known-gaps-and-submission-checklist)
before submitting the assignment.

## Assignment feature coverage

The checklist below maps the assignment's numbered modules to the current
repository. `[x]` means the workflow is present, `[~]` means partially
implemented or constrained, and `[ ]` means it is not implemented. This is a
feature inventory, not a claim about the score an evaluator will award.

### 1. Organization registration and authentication

- [x] Email/password sign-up, email OTP verification, login, logout, password
  reset, and resend-verification flow.
- [x] Google OAuth sign-in, verified-email handling, and profile completion
  when organization information is missing.
- [x] Organization-owned events and registrations are authorized on the
  server; users cannot select another organization's ID to gain access.
- [~] The signup screen collects organization name, email, optional phone, and
  password. Logo and description are not currently collected on that screen.
- [x] Passwords are bcrypt-hashed; OTPs are hashed, expire, and have attempt
  limits; authentication routes are rate-limited and use HttpOnly cookies.
- [~] Email verification requires a working SMTP configuration; the example
  JSON transport does not deliver OTPs.

### 2. Organization dashboard

- [x] Shows total events, active events, and registrations.
- [x] Shows upcoming events, recent registrations, and a quick-create action.
- [~] Past-event totals are shown, but a separate list of past events is not
  currently displayed on the dashboard.

### 3. Event creation

- [x] Event title, description, category, start/end date and time, timezone,
  online/offline location, venue, organizer, contact email, and phone.
- [x] Event banner and logo upload through the configurable storage service.
- [~] The bonus promotional-video link and multiple-image gallery are not
  implemented.

### 4. Landing page builder

- [x] A no-code `editorial` page template with editable hero, highlights,
  about, schedule, speakers/guests, sponsors, venue, FAQ, contact, and image
  sections.
- [x] Sections can be added, edited, removed, and ordered; the page can be
  previewed before publishing.
- [x] Primary/accent colors and font appearance can be customized.
- [~] The required single template is present. Additional templates and
  drag-and-drop section ordering are bonus items and are not implemented.

### 5. Dynamic registration form builder

- [x] Organizations can add/remove fields and set labels, required/optional
  status, and options for select, radio, and checkbox fields.
- [x] Supported types: short text, long text, email, phone, number, dropdown,
  radio, checkbox, and date.
- [x] Required values, email and phone formats, numeric bounds, and
  select/radio/checkbox options are validated by the server.
- [~] Numeric minimum/maximum rules are supported. General text-length and
  arbitrary custom validation rules are not fully implemented.
- [ ] Bonus participant file-upload fields are not implemented.

### 6. Ticket categories and capacity

- [x] Multiple free ticket categories can be configured per event.
- [x] The organization chooses each category's quantity; category allocations
  cannot exceed the event's maximum registration capacity.
- [x] Registration start/end windows, category availability, and remaining
  seats are shown; registration is rejected when a category or event is full,
  closed, unpublished, or past its end time.

### 7. Publishing and public event links

- [x] Events receive unique, readable slugs and public links in the form
  `/event/<slug>`.
- [x] Public event pages are available without signing in and display the
  landing page, available tickets, and registration form.
- [x] Organizations can publish, unpublish, open, close, or cancel
  registrations from event management controls.

### 8. Participant registration

- [x] Public registration stores submitted dynamic answers and the chosen
  ticket category, allocates capacity, and generates a registration ID.
- [x] A confirmation view is shown after successful registration.
- [~] Confirmation email delivery is attempted, but depends on correctly
  configured SMTP. The confirmation view reports when delivery fails.
- [x] Bonus QR ticket can be downloaded or printed after registration.

### 9. Event dashboard and participant management

- [x] Per-event total registrations, registrations by ticket category, and
  remaining seats.
- [x] Participant list with name/email/phone search and CSV export.
- [~] The API accepts ticket-category and registration-date filters, but those
  filters are not currently exposed as controls in the participant screen.
- [~] The CSV includes standard registration/contact/ticket/status/date
  columns; dynamic form answers are stored but are not included in the CSV.
- [ ] Bonus registrations-over-time chart is not implemented.

### 10. Platform admin panel (bonus)

- [x] Separate admin sign-in; access is restricted to the email configured in
  `PLATFORM_ADMIN_EMAIL`, and every login requires an email OTP.
- [x] View and search all organizations and events, with pagination and status
  filters.
- [x] View platform-wide organization/event totals and total registrations.
- [x] Activate or deactivate organizations.
- [x] Take down an event with a moderation reason, which unpublishes it and
  closes registrations.
- [~] Admin takedown controls are present, but a public event-reporting intake
  and review queue is not implemented.

### 11. UI/UX

- [x] Responsive layouts, step-by-step event creation, client/server input
  validation, loading and empty states, and user-facing error messages are
  present in the implemented flows.
- [~] The general `/dashboard/participants` and `/dashboard/insights` routes
  remain placeholders. Participant management and statistics are available
  from an individual event.

### Evaluation criteria in the assignment

These are the assignment's published weights; this README does not assign a
score:

| Criterion | Weight | Current evidence / caveat |
| --- | ---: | --- |
| Core functionality, modules 1-9 | 40 | Main workflows are implemented; partial items are called out above |
| Landing page and form builder | 20 | Builder, preview, sections, themes, and dynamic validation; bonus drag/drop and extra templates are absent |
| Security and data handling | 10 | Hashed passwords/OTPs, server-side organization ownership checks, validation, and session cookies |
| Code quality | 10 | TypeScript client/API separated into UI, routes, controllers, services, models, and validators |
| Database design | 10 | Mongoose references, embedded configuration/answers, indexes, and documented relationships |
| UI/UX | 5 | Responsive styling and common loading/empty/error states; placeholder routes remain |
| Documentation and Git | 5 | This README documents setup and coverage; meaningful commit history remains a repository/submission responsibility |
| Bonus features | Up to 10 | Admin panel, QR ticket, and automated tests are present; other missing bonus items are listed above |

### Other bonus items

- [x] Platform admin panel.
- [x] QR ticket download/print.
- [ ] Drag-and-drop page section builder.
- [ ] Multiple page templates.
- [ ] Registration-over-time chart.
- [ ] Participant file-upload fields.
- [~] Automated tests are present for server behavior and selected client
  utilities; browser end-to-end/Playwright tests are not configured.

## Technology choices

- **React, TypeScript, and Vite** provide a typed, fast client application and
  separate frontend build.
- **Tailwind CSS and Radix UI** support a responsive interface with reusable,
  accessible controls.
- **React Router and TanStack Query** handle page navigation and API-backed
  state.
- **Node.js, Express, and TypeScript** provide a modular REST API with routes,
  controllers, services, validation, and centralized error handling.
- **MongoDB and Mongoose** fit the event-specific and evolving page/form data.
  Sections, field definitions, and submitted answers are embedded; events,
  registrations, ticket categories, and assets remain independently queryable.
- **Passport Google OAuth, bcrypt, JWT cookies, and Nodemailer** support
  authentication and email delivery.
- **Multer with a storage service** supports local uploads and Cloudinary.
- **Vitest and Supertest** are used for automated checks.

## Architecture

The repository contains two applications:

```text
client/                 React + TypeScript + Vite application
  src/components/       Shared UI and route guards
  src/features/         Event-page and registration-form builders
  src/hooks/            API/query hooks
  src/layouts/          Public, authentication, and dashboard layouts
  src/pages/            Public, organization, and admin pages
  src/services/         Typed API clients

server/                 Express + TypeScript API
  src/config/           Environment, database, and Passport configuration
  src/controllers/      HTTP request/response handlers
  src/middleware/       Authentication, validation, and error handling
  src/models/           Mongoose models and indexes
  src/routes/           REST route definitions
  src/services/         Business logic, email, and storage
  src/validators/       Zod request schemas
  tests/                Vitest and Supertest tests
```

Organizations are resolved from the authenticated server-side user. Event,
registration, ticket, and asset operations are scoped to that organization;
the browser is not trusted to supply an organization owner ID.

### Data model

```mermaid
erDiagram
  ORGANIZATION ||--o{ USER : has
  ORGANIZATION ||--o{ EVENT : owns
  ORGANIZATION ||--o{ UPLOADED_ASSET : stores
  EVENT ||--|| EVENT_PAGE : configures
  EVENT ||--|| REGISTRATION_FORM : defines
  EVENT ||--o{ TICKET_CATEGORY : offers
  EVENT ||--o{ REGISTRATION : receives
  TICKET_CATEGORY ||--o{ REGISTRATION : selected_for
  USER ||--o{ SESSION : authenticates_with
  USER ||--o{ AUTH_CHALLENGE : verifies_with
  EVENT ||--o{ EMAIL_LOG : records
  REGISTRATION ||--o{ EMAIL_LOG : records
```

Event page sections, registration form fields, registration answers, and ticket
presentation metadata are embedded in their parent documents. OTP and session
records are separate. See
[database relationships](docs/database-relationships.md) for indexing and
deletion notes.

## Requirements

- Node.js 22 LTS (or a Node release supported by the installed Vite version)
- npm
- MongoDB locally or a MongoDB Atlas connection string
- An SMTP account for signup/admin OTP and real registration confirmation email
- Optional: Google OAuth credentials and Cloudinary credentials

## Local setup

Run commands from the repository root.

1. Install dependencies:

   ```powershell
   npm ci
   ```

2. Create local environment files:

   ```powershell
   Copy-Item server\.env.example server\.env
   Copy-Item client\.env.example client\.env
   ```

3. Configure `server/.env`:

   - Set `MONGODB_URI` to your running MongoDB instance.
   - Replace `JWT_SECRET` with a private random value (use at least 32
     characters, including in production).
   - Set `CLIENT_URL=http://localhost:5173` and
     `SERVER_URL=http://localhost:4000` for the default local ports.
   - Configure SMTP before attempting email signup or admin login. For Brevo,
     use `EMAIL_TRANSPORT=smtp`, `SMTP_HOST=smtp-relay.brevo.com`, port `587`,
     the Brevo SMTP login in `SMTP_USER`, an SMTP key in `SMTP_PASSWORD`, and a
     sender address verified by Brevo in `EMAIL_FROM`. Do not use a Brevo API
     v3 key as the SMTP password.
   - For Google sign-in, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
     Register `http://localhost:4000/api/auth/google/callback` as the OAuth
     callback URL.
   - For admin access, set `PLATFORM_ADMIN_EMAIL` and
     `PLATFORM_ADMIN_PASSWORD` before the first server start. The password
     bootstraps the first platform-admin account and must be at least 16
     characters. Every admin login also requires an email OTP.
   - Local uploads use `STORAGE_PROVIDER=local` and are stored under
     `server/uploads`. For Cloudinary, set `STORAGE_PROVIDER=cloudinary` and
     provide `CLOUDINARY_URL` or the three `CLOUDINARY_*` credentials.

   **Email note:** the example config defaults to `EMAIL_TRANSPORT=json` for
   preview/testing. JSON preview does not deliver OTP email, so configure SMTP
   before testing email verification or admin OTP. Registration can still be
   confirmed if its confirmation email fails; the UI reports that status.

4. Keep `client/.env` set to the API URL:

   ```dotenv
   VITE_API_URL=http://localhost:4000/api
   ```

5. Start MongoDB, then run the API and frontend in separate terminals:

   ```powershell
   npm run server:dev
   ```

   ```powershell
   npm run dev
   ```

6. Open [http://localhost:5173](http://localhost:5173). The API health check is
   available at [http://localhost:4000/api/health](http://localhost:4000/api/health).
   Create an organization account and verify its email before signing in.

### Production configuration

Set `NODE_ENV=production`, use a production MongoDB URI, a strong JWT secret,
SMTP delivery, and Cloudinary storage. Configure the admin allowlist and secure
cookie settings for the deployed domains. The server validates these
requirements at startup; never commit `.env` files or real credentials.

### Deploy to Vercel

The repository is configured as one Vercel project: Vite serves the frontend
from `client/dist`, while `api/index.ts` exposes the Express API as a serverless
function. The rewrite in `vercel.json` sends every `/api/*` request to that
function and forwards the original route in `__apiPath`, which the handler
restores before Express dispatches it. This keeps nested routes such as
`/api/auth/google` working. The API initializes MongoDB and the configured
platform admin on a function instance before handling its first request. The
deployment configuration is in [vercel.json](vercel.json).

1. Import the Git repository into Vercel and set the project root directory to
   the repository root. Vercel uses the build and output settings in
   `vercel.json`.
2. In Vercel Project Settings, add the following Environment Variables for the
   **Production** environment. Add the same variables to Preview only if you
   intend to use preview URLs.

   | Variable | Production value |
   | --- | --- |
   | `VITE_API_URL` | `/api` |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | MongoDB Atlas connection string |
   | `JWT_SECRET` | New random secret, at least 32 characters |
   | `CLIENT_URL` | Exact canonical site origin, e.g. `https://your-domain` |
   | `SERVER_URL` | Same canonical site origin |
   | `COOKIE_SECURE` | `true` |
   | `COOKIE_SAME_SITE` | `lax` |
   | `TRUST_PROXY` | `true` |
   | `EMAIL_TRANSPORT` | `smtp` |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Your transactional SMTP provider settings |
   | `EMAIL_FROM` | Sender address verified with your provider |
   | `STORAGE_PROVIDER` | `cloudinary` |
   | `CLOUDINARY_URL` | Cloudinary URL, or set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` |
   | `UPLOAD_MAX_BYTES` | `4000000` for compatibility with serverless request-body limits |
   | `PLATFORM_ADMIN_EMAIL` | The single platform-admin email |
   | `PLATFORM_ADMIN_PASSWORD` | Strong bootstrap password for first admin creation |

   Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if Google sign-in is
   enabled. Set `GOOGLE_CALLBACK_URL` and register the exact same URL in Google
   Cloud Console:

   ```text
   https://your-domain/api/auth/google/callback
   ```

   Leave `COOKIE_DOMAIN` unset when using one canonical hostname. If using a
   custom domain, use that same origin for `CLIENT_URL`, `SERVER_URL`, and the
   OAuth callback. The API's same-origin protection compares requests against
   `CLIENT_URL`; configure Preview variables for each preview origin before
   testing state-changing requests there.

3. Ensure MongoDB Atlas permits connections from the Vercel deployment using
   an appropriate network-access setup. Avoid allowing all IP addresses unless
   you knowingly accept that exposure.
4. Deploy from the Vercel dashboard or run `npx vercel --prod` from the
   repository root after authenticating the Vercel CLI.
5. After deployment, verify `https://your-domain/api/health`, organization
   signup and OTP delivery, Google callback (if enabled), media upload, and a
   complete public registration.

Production requires SMTP and Cloudinary; the local filesystem is ephemeral in
serverless deployments. The recommended upload limit leaves room for multipart
request overhead; larger uploads may require Vercel's larger request-body
allowance and a corresponding application limit. Keep production credentials in
Vercel's encrypted Environment Variables, not in Git or this README. Do not
copy credentials from local `.env` files into source files.

## API overview

All API paths are prefixed with `/api`.

| Prefix | Purpose |
| --- | --- |
| `/auth` | Organization signup/verification, login/logout, password reset, Google OAuth, profile completion |
| `/events` | Authenticated organization dashboard, event editing, landing-page/form configuration, tickets, participant lists/stats/CSV |
| `/public` | Public event details and participant registration |
| `/assets` | Authenticated media upload/delete and local asset serving |
| `/admin` | Admin OTP authentication, platform overview, organization controls, and event moderation |

## Tests and checks

Run from the repository root:

```powershell
npm run test:server
npx vitest run client/src/lib/csv.test.ts
npm run server:typecheck
npm run lint
npm run build
```

The server test suite uses Vitest and Supertest. The client test command above
checks CSV quoting and spreadsheet-formula handling. Browser end-to-end tests
are not currently configured.

## Demo credentials and submission links

- **Organization account:** no demo organization is seeded. Create an account
  through the signup page using an inbox you can access for OTP verification.
- **Platform admin:** configure the admin email/password in the local server
  environment; admin access is restricted to that configured email and uses
  email OTP. No admin credentials are committed here.
- **Live deployment:** not configured.
- **Demo video:** not included.

Before submitting, create a dedicated reviewer/demo account and share its
credentials and any deployment/video links through the assignment submission
channel. Do not put real passwords, SMTP credentials, OAuth secrets, or API keys
in this README.

## Known gaps and submission checklist

- The page builder currently has one `editorial` template. Multiple templates
  and drag-and-drop section ordering are not implemented.
- File-upload fields in participant forms are not implemented. Image uploads
  are supported for event media.
- Registration-over-time charts are not implemented.
- Participant management currently exposes name/email/phone search and CSV
  export in the UI. Ticket-category/date filtering is not exposed as UI
  controls, and the CSV currently contains the standard participant, ticket,
  status, and registration-date columns rather than dynamic form answers.
- The general `/dashboard/participants` and `/dashboard/insights` routes are
  placeholders; participant records and stats are available from each event's
  management screens.
- Email delivery depends on a valid SMTP account and verified sender. The
  repository does not include provider credentials.
- The Vercel configuration is ready, but the live deployment, reviewer test
  account, and 3-5 minute walkthrough video still need to be prepared for
  assignment submission.

## Assumptions

- All ticket categories are free; payment processing is intentionally out of
  scope.
- Only published events are visible to the public and can accept registrations.
- The local developer supplies their own MongoDB, SMTP, OAuth, and optional
  Cloudinary configuration.
- A newly created organization account is verified by email before normal
  dashboard access.
