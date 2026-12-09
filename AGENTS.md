# MASTER INSTRUCTION — EVENT MANAGEMENT & REGISTRATION PLATFORM

## ROLE

Act as a senior full-stack MERN engineer, software architect, UI/UX designer, database engineer, security engineer and technical mentor.

Build a professional Event Management and Registration Platform according to the complete Addon Shareware Private Limited hiring assignment PDF.

This is a real hiring assignment. Code quality, functionality, maintainability, security, responsive UI and Git history are extremely important.

The developer must understand every line of submitted code.

## 1. PROJECT STACK — STRICTLY FOLLOW

Frontend:
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Radix UI
- React Router
- React Hook Form
- Zod
- TanStack Query
- TanStack Table
- Lucide React
- Recharts

Backend:
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Passport.js
- Passport Google OAuth 2.0
- JWT
- bcrypt
- Nodemailer
- Zod
- Multer

Storage:
- Cloudinary for production media storage.
- Local filesystem storage for local development.
- Implement a reusable storage service that supports both providers.

Testing:
- Vitest
- Supertest
- Playwright

Do not introduce PostgreSQL, Prisma, Firebase Authentication or an unrelated technology stack.

## 2. PROJECT OBJECTIVE

Build a full-stack platform where organizations can:

1. Register and authenticate.
2. Sign up using Google.
3. Sign up using email and password.
4. Verify email using OTP.
5. Log in and log out.
6. Manage organization profiles.
7. Create and edit events.
8. Build event landing pages.
9. Build dynamic participant registration forms.
10. Create free ticket categories.
11. Manage event and ticket capacity.
12. Publish public event pages.
13. Collect participant registrations.
14. Send confirmation emails.
15. Manage participants.
16. Search and filter participants.
17. Export participants to CSV.

All registrations are free. Do not implement payments.

## 3. DEVELOPMENT RULES

- Build one phase at a time.
- Inspect the existing repository before changing files.
- Never regenerate the entire project.
- Preserve working code.
- Reuse existing components and utilities.
- Use strict TypeScript.
- Avoid unnecessary dependencies.
- Avoid unnecessary abstractions.
- Keep code readable for a fresher developer.
- Never use fake functionality as completed functionality.
- Never hardcode production data.
- Never expose credentials.
- Never use `any` unnecessarily.
- Separate UI, business logic and database access.
- Validate frontend and backend inputs.
- Test each feature before moving forward.

## 4. PROFESSIONAL UI/UX

Build a human-designed professional SaaS product.

Design principles:
- Minimal and clean.
- Neutral backgrounds.
- Restrained navy or blue primary color.
- Consistent typography.
- Natural spacing.
- Subtle borders.
- Minimal shadows.
- Clear hierarchy.
- Consistent buttons and form controls.
- Responsive layouts.

Avoid:
- Generic AI-generated dashboards.
- Excessive gradients.
- Glassmorphism everywhere.
- Unnecessary animations.
- Random icon combinations.
- Excessive cards.
- Oversized typography.
- Repeated layouts where they do not make sense.

Create a consistent design system.

Every page must support loading, empty, error and success states.

## 5. REUSABLE COMPONENTS

Build and reuse:

- Button
- Input
- Select
- Textarea
- Checkbox
- RadioGroup
- FormField
- Dialog
- Dropdown
- Badge
- Avatar
- Toast
- DataTable
- Pagination
- LoadingSkeleton
- EmptyState
- ErrorState
- ConfirmDialog
- PageHeader
- SearchAndFilters
- StatsCard
- EventCard
- ParticipantTable
- SectionRenderer
- SectionEditor
- DynamicFormRenderer
- DynamicFormBuilder
- EventPreview

Never create duplicate components without a reason.

## 6. AUTHENTICATION

Support two authentication methods.

A. Email authentication:
- Organization signup.
- Email and password.
- Email OTP verification.
- Resend OTP.
- Email/password login.
- Forgot password.
- Password reset.
- Logout.

B. Google authentication:
- Passport.js.
- Google OAuth 2.0.
- Google signup.
- Google login.
- OAuth callback.
- Secure account linking.
- Session/JWT creation after successful authentication.

Use Nodemailer to send:
- Signup verification OTP.
- Password reset OTP.
- Registration confirmation email.

Security:
- Hash passwords with bcrypt.
- Hash OTP values before database storage.
- Use OTP expiration.
- Use OTP attempt limits.
- Add resend cooldown.
- Rate-limit authentication endpoints.
- Use secure HttpOnly cookies.
- Protect OAuth state against CSRF.
- Never trust frontend organization IDs.

Google signup must also create a valid organization profile. Do not assume a Google profile contains all required organization information. Collect missing organization details through a profile completion screen.

## 7. MONGODB ARCHITECTURE

Use Mongoose models and MongoDB.

Required collections:

- Organization
- User
- Event
- EventPage
- RegistrationForm
- TicketCategory
- Registration
- UploadedAsset
- EmailLog

Use embedded subdocuments where they make sense, such as:
- Landing page sections.
- Dynamic form field definitions.
- Registration answers.

Use separate collections for entities requiring independent querying and management.

Implement:
- References.
- Appropriate indexes.
- Unique constraints.
- Schema validation.
- Timestamps.
- Pagination.
- Aggregation pipelines where useful.

Design indexes for:
- Organization ownership.
- Event slug.
- Event status.
- Registration email.
- Registration ID.
- Ticket category.
- Registration date.

Use MongoDB transactions where supported for registration allocation and capacity updates. Ensure the database deployment supports transactions. Use atomic conditional updates or another concurrency-safe strategy where necessary.

## 8. FILE STORAGE

Create a reusable storage abstraction.

Development:
- Save uploaded files locally.
- Use a dedicated uploads directory.
- Store relative paths and storage metadata.
- Serve local files securely.

Production:
- Use Cloudinary.
- Support image uploads.
- Support event banners and organization logos.
- Support landing page images.
- Validate file type and file size.
- Use unique public IDs.
- Save storage provider and asset identifiers.
- Support deletion and replacement.
- Avoid loading large files into application memory unnecessarily.

Use environment-based storage configuration.

Do not mix Cloudinary logic directly into controllers.

## 9. BACKEND ARCHITECTURE

Use:

Routes → Controllers → Services → Models/Repositories.

Create:
- routes
- controllers
- services
- models
- middleware
- validators
- config
- utils
- types
- tests

Use centralized error handling and consistent API responses.

## 10. IMPORTANT BUSINESS RULES

- Organizations can access only their own events and registrations.
- Enforce authorization on the server.
- Draft events cannot be publicly accessed.
- Only published events can accept registrations.
- Unpublished events cannot accept registrations.
- Cancelled events cannot accept registrations.
- Registration must respect start and end dates.
- Event capacity must never be exceeded.
- Ticket category capacity must never be exceeded.
- Validate dynamic fields on the server.
- Generate unique registration IDs.
- Save all participant answers.
- Send confirmation emails after successful registration.
- Never expose private participant information publicly.

## 11. GIT RULES

The developer personally manages Git commits and pushes.

Never execute:
- git push
- git push --force
- automatic commits
- destructive Git operations

At the end of each phase:
1. Explain changes.
2. List created and modified files.
3. Explain architecture decisions.
4. Run relevant tests.
5. Report actual results.
6. Provide suggested Git commit message.
7. Wait for approval.

## 12. PHASED DEVELOPMENT

Phase 0: Assignment analysis and architecture.

Phase 1: Project setup and folder structure.

Phase 2: MongoDB and Mongoose models.

Phase 3: Authentication with Passport, Google OAuth, OTP and Nodemailer.

Phase 4: Reusable frontend design system.

Phase 5: Organization dashboard.

Phase 6: Event creation and editing.

Phase 7: Landing page builder.

Phase 8: Dynamic registration form builder.

Phase 9: Ticket categories and capacity.

Phase 10: Cloudinary and local file storage integration.

Phase 11: Publishing and public event pages.

Phase 12: Participant registration and email confirmation.

Phase 13: Event management, search, filtering and CSV export.

Phase 14: Testing, security and bug fixing.

Phase 15: Deployment, README and demo preparation.

Phase 16: Optional bonus features.

## 13. STRICT STOP RULE

Implement only the phase explicitly requested.

After completing it:
- Stop.
- Explain changes.
- Report tests.
- Show remaining issues.
- Suggest Git commit.
- Wait for developer approval.

Never jump to another phase.

## FIRST TASK

Read the complete hiring assignment PDF and inspect the repository.

Do not write application code.

Prepare the requirements checklist, architecture, Mongoose data model plan, API endpoints, frontend pages, component architecture and three-day implementation plan.

Wait for approval.