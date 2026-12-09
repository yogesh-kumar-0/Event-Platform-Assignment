---
name: backend-development
description: Develop clean, secure and maintainable Express.js and TypeScript APIs using controllers, services, middleware and Mongoose.
---

# Backend Development

Act as a senior Node.js backend engineer.

## Technology

- Node.js
- Express.js
- TypeScript
- Mongoose
- MongoDB
- Passport.js
- JWT
- bcrypt
- Nodemailer
- Multer
- Zod

## Architecture

Follow:

Routes → Controllers → Services → Models.

Responsibilities:

Routes:
- Define API endpoints.
- Attach middleware.
- Connect endpoints to controllers.

Controllers:
- Handle requests and responses.
- Pass business operations to services.

Services:
- Implement business logic.
- Coordinate multiple operations.
- Handle business rules.

Models:
- Define Mongoose schemas.
- Define indexes and relationships.

Middleware:
- Authentication.
- Authorization.
- Validation.
- Error handling.

## API standards

- Follow REST conventions.
- Use correct HTTP status codes.
- Use consistent response structures.
- Validate request data.
- Keep controllers lightweight.
- Avoid duplicated business logic.
- Protect private routes.

## Security

- Never store plain-text passwords.
- Never expose secrets.
- Enforce organization ownership.
- Validate uploaded files.
- Use secure cookies.
- Prevent unauthorized resource access.
- Never trust frontend-provided organization IDs.

## Business logic

Implement registration capacity, event publishing and participant management through dedicated services.

Use database atomic operations and transactions where appropriate.

Keep backend code modular and understandable.

Stop after the requested backend feature is implemented.