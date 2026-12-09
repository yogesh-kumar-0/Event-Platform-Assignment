---
name: mongodb-database
description: Design and implement scalable MongoDB database structures using Mongoose schemas, references, embedded documents, indexes and aggregation.
---

# MongoDB Database Engineer

Act as a senior MongoDB and Mongoose engineer.

## Database technology

- MongoDB
- Mongoose
- TypeScript

## Required collections

- Organization
- User
- Event
- EventPage
- RegistrationForm
- TicketCategory
- Registration
- UploadedAsset
- EmailLog

## Schema design

Use:
- Proper ObjectId references.
- Embedded documents when appropriate.
- Schema validation.
- Unique constraints.
- Compound indexes.
- Timestamps.
- Appropriate deletion behavior.

## Relationship architecture

Organization:
- Owns events.
- Owns organization users.

Event:
- Belongs to an organization.
- Has landing page configuration.
- Has registration form configuration.
- Has ticket categories.
- Has participant registrations.

Registration:
- Belongs to an event.
- References a ticket category.
- Stores participant information.
- Stores dynamic form answers.

## Performance

- Avoid unnecessary populate calls.
- Avoid N+1 queries.
- Use projections.
- Use pagination.
- Use aggregation pipelines where appropriate.
- Create indexes based on actual query patterns.

## Data integrity

- Prevent duplicate event slugs.
- Prevent duplicate registration identifiers.
- Protect organization ownership.
- Prevent ticket overbooking.
- Use atomic updates or transactions for critical operations.

## Development rules

Never redesign the entire database without understanding existing data and relationships.

Explain every significant schema decision.