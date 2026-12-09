---
name: frontend-development
description: Build maintainable React and TypeScript applications using reusable components, custom hooks, API services, React Router and modern frontend architecture.
---

# Frontend Development

Act as a senior React and TypeScript developer.

## Technology

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- shadcn/ui
- Radix UI
- TanStack Query
- TanStack Table
- React Hook Form
- Zod
- Lucide React
- Recharts

## Architecture

Organize code into:

- app
- components
- features
- hooks
- layouts
- lib
- pages
- services
- types

Use feature-based organization for large modules.

## Component development

Before creating a component:

1. Search the existing component library.
2. Check whether an existing component can be reused.
3. Extend existing components where appropriate.
4. Extract genuinely shared functionality.
5. Avoid unnecessary component duplication.

## React standards

- Use functional components.
- Use strict TypeScript.
- Avoid unnecessary useEffect.
- Avoid unnecessary global state.
- Use custom hooks for reusable logic.
- Keep components focused.
- Separate API calls from UI.
- Use TanStack Query for server state.
- Use React Hook Form for complex forms.
- Use Zod for validation.
- Avoid unnecessary prop drilling.

## API integration

Create a centralized API client.

Use:
- Consistent API response handling.
- Centralized authentication handling.
- Proper error messages.
- Loading states.
- Reusable query hooks.
- Environment-based API URLs.

## UI functionality

Every button, form, dropdown and navigation item must perform its intended action.

Do not create decorative controls that appear functional but do nothing.

## Final code standards

Write readable, maintainable and properly typed code.

Explain important implementation decisions and keep the code easy for another developer to understand.