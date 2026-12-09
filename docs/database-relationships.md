# Database relationships

The database uses MongoDB references for independently queried entities and embedded documents for configuration that is read and written with its parent.

```text
User ──belongs to──> Organization ──owns──> Event
                                      │       ├── EventPage (one-to-one)
                                      │       ├── RegistrationForm (one-to-one)
                                      │       ├── TicketCategory (one-to-many)
                                      │       └── Registration (one-to-many)
Organization ──owns──> UploadedAsset
Registration ──references──> TicketCategory
EmailLog ──optionally references──> Organization, Event, Registration, User
```

## Embedded structures

- `EventPage.sections` stores ordered landing-page blocks.
- `RegistrationForm.fields` stores the dynamic field definitions.
- `Registration.answers` stores the submitted values and a field-label snapshot so historical registrations remain readable after form edits.
- `TicketCategory.metadata` stores presentation and ordering data that does not need independent queries.

## Integrity and query design

- `Organization.slug`, `Event.slug`, `User.email`, and `Registration.registrationId` are unique indexes.
- Ticket slugs are unique within an event using `{ eventId: 1, slug: 1 }`.
- Event list queries use `{ organizationId, status, startsAt }` and recent-creation indexes.
- Registration management uses event/date, event/email, organization/date, and ticket/status indexes.
- Registration allocation must be performed by a future service using an atomic conditional update or MongoDB transaction; the `registeredCount` and `allocatedCount` validators protect document-level writes but do not replace concurrency control.

## Deletion rules

Deletion is intentionally service-controlled:

1. An organization is soft-deactivated with `isActive=false`; its users and events remain auditable.
2. Events should be cancelled rather than physically deleted after registrations exist.
3. An event with no registrations may be deleted only after its EventPage, RegistrationForm, TicketCategory, and unreferenced assets are removed in one transaction.
4. Registrations and EmailLogs are retained for audit; participant deletion/anonymization should be an explicit privacy operation.
5. Uploaded assets are deleted from the provider only after no document references them.
