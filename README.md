# SignalDesk

**Detect Early. Respond Faster. Maintain Reliability.**

SignalDesk is an application monitoring and incident-management project intended to help development teams understand service health, identify operational problems, and coordinate incident response from a unified workspace.

The project is organised as a **pnpm + Turborepo monorepo** with a Next.js frontend and an Express/Node.js backend. MongoDB is used for application data, while Firebase provides authentication-related infrastructure.

> **Assessment note:** This README documents the project structure and intended workflows based on the submitted repository layout. A component or folder name alone does not prove that a complete end-to-end workflow is operational. Features, API behaviour, and test results should be described as complete only after they have been verified in the running application.

---

## Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Features and Workflows](#features-and-workflows)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Validation, Error Handling and Security](#validation-error-handling-and-security)
- [Testing and Verification](#testing-and-verification)
- [Code0 AI Development Experience](#code0-ai-development-experience)
- [Independent Verification](#independent-verification)
- [Known Limitations and Next Steps](#known-limitations-and-next-steps)
- [Assessment Coverage](#assessment-coverage)
- [License](#license)

---

## Project Overview

| Item | Details |
|---|---|
| Project | SignalDesk |
| Category | Application monitoring and incident management |
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB with Mongoose |
| Authentication infrastructure | Firebase Authentication and Firebase Admin |
| Monorepo | pnpm workspaces and Turborepo |
| Repository | [github.com/theharshalchaudhari/SignalDesk](https://github.com/theharshalchaudhari/SignalDesk) |

SignalDesk brings operational visibility and incident coordination into one application. Its intended workflow separates **automated service monitoring** from **human-submitted issue reports**:

1. A monitored service can be checked for availability and response behaviour.
2. A detected problem can be reviewed and managed as an incident.
3. A user can submit an issue report with relevant context.
4. The team can triage the report and associate it with an incident where appropriate.
5. The team can track investigation and resolution.

A user-submitted report should not automatically be treated as a confirmed service outage. Reports require review and triage.

## Problem Statement

When an application has multiple services, operational issues can be difficult to identify and coordinate. Teams may receive information from monitoring systems, users, logs, and internal communication channels without a single place to review the situation.

SignalDesk is designed to address this by providing a central workspace for service visibility, issue intake, and incident coordination.

The project focuses on:

- Making service and incident information easier to review.
- Providing a structured place to manage reported issues.
- Keeping authentication and user data handling separate from presentation logic.
- Organising the codebase into reusable applications and shared packages.
- Supporting maintainable development through TypeScript and a workspace-based monorepo.

## Features and Workflows

The repository includes frontend dashboard components and backend modules for authentication and users. The following describes the product workflows represented by the project; verify each workflow in the running application before presenting it as fully implemented.

### 1. Dashboard and operational overview

The frontend contains dashboard sections and components for an operational overview, including:

- Dashboard overview and navigation.
- Metrics and statistics presentation.
- Active incident presentation.
- Service/monitoring-related dashboard areas.
- Activity and summary components.

The dashboard screenshots below show the current interface. Values should be treated as live operational data only if they are populated from the backend; static or placeholder values must be identified as demo content.

### 2. Monitoring and issue detection

The project includes a monitoring/detection interface in its screenshots. The intended monitoring workflow is to inspect service health and make detected problems visible to the team.

A production monitoring implementation should define:

- The services and URLs being monitored.
- The check interval and request timeout.
- The expected successful response conditions.
- Failure thresholds to avoid creating incidents from a single transient failure.
- Response-time thresholds, where applicable.
- The handling of authentication-protected endpoints and expected status codes.

**Implementation status:** Confirm the backend monitoring scheduler, persistence, and incident-generation path before claiming that automated checks run end to end. The supplied repository tree does not show a dedicated monitoring worker or monitoring module.

### 3. Incident management

The dashboard contains active-incident and management-oriented UI areas. The intended incident workflow is:

`OPEN → ACKNOWLEDGED → INVESTIGATING → MITIGATING → RESOLVED → CLOSED`

This lifecycle provides a consistent way to communicate incident ownership and progress.

**Implementation status:** Confirm that incident models, API routes, persistence, status-transition validation, and frontend integration are present before describing this lifecycle as fully functional.

### 4. User and authentication workflow

The backend contains authentication and user modules, Firebase Admin infrastructure, and a user model/repository/service structure. The frontend contains authentication provider and Google sign-in components, plus session/profile API routes.

The intended flow is:

1. A user authenticates through the frontend authentication flow.
2. The backend verifies the authentication credential using trusted server-side verification.
3. User profile data is read or updated through the backend.
4. Protected operations are authorised by backend middleware.

The frontend must not be treated as the authority for user identity or permissions.

### 5. User-reported issues

A user-reporting workflow is part of the product direction: users should be able to submit an issue with enough context for a team to investigate it. Reports should be reviewed before being associated with a confirmed incident.

**Implementation status:** Confirm the report submission UI, backend endpoint, persistence model, validation, and triage actions before claiming this workflow is complete.

---

## Screenshots

Screenshots are stored in the repository's `screenshoot/` directory.

### Hero / landing page

![SignalDesk hero](screenshoot/hero.png)

### Dashboard

![SignalDesk dashboard](screenshoot/dashboard.png)

### Monitoring and detection

![Monitoring and detection interface](screenshoot/monitor_detect.png)

### Incident and issue management

![Management interface](screenshoot/management.png)

### Workspace

![SignalDesk workspace](screenshoot/workspace.png)

### FAQ

![Frequently asked questions](screenshoot/faq.png)

### Footer

![SignalDesk footer](screenshoot/footer.png)

---

## Technology Stack

The stack below reflects the technologies and package organisation identified in the project structure and project configuration discussed during development. Confirm package usage against the current manifests before submission.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend framework | Next.js | React application, routing, rendering and frontend API routes |
| UI | React | Component-based user interface |
| Language | TypeScript | Static typing across frontend and backend |
| Styling | Tailwind CSS | Utility-first styling |
| Animation | Framer Motion, GSAP | Interface animation and interaction |
| Icons | Lucide React | Consistent iconography |
| Backend runtime | Node.js | Server-side JavaScript runtime |
| Backend framework | Express | HTTP API and middleware |
| Database | MongoDB | Persistent application data |
| ODM | Mongoose | MongoDB schemas, models and data access |
| Authentication | Firebase Authentication | User authentication |
| Server authentication | Firebase Admin SDK | Trusted server-side token verification |
| Validation | Zod | Runtime validation for structured input, where applied |
| Logging | Pino / pino-http | Structured application and HTTP logging, where configured |
| Realtime | Socket.IO | Realtime communication capability, where integrated |
| Security middleware | Helmet, CORS, express-rate-limit | HTTP security headers, cross-origin policy and rate limiting |
| Monorepo | pnpm workspaces | Dependency and package management |
| Build orchestration | Turborepo | Coordinated workspace tasks and caching |
| Shared configuration | ESLint and TypeScript config packages | Consistent tooling across workspaces |

Only list a technology as an implemented runtime feature if it is imported and used by the relevant application. A dependency being installed does not, by itself, establish that a feature is integrated.

---

## Architecture

SignalDesk uses a monorepo layout to keep the frontend, backend, and reusable packages in one repository while retaining clear application boundaries.

```mermaid
flowchart TB
    User[User / Team Member]
    subgraph Monorepo["pnpm Workspace + Turborepo"]
        subgraph Frontend["apps/frontend — Next.js"]
            UI[React UI and Dashboard]
            AuthUI[Authentication Provider]
            NextAPI[Next.js API Routes / Backend Proxy]
        end
        subgraph Backend["apps/backend — Express"]
            Routes[Application Routes]
            Middleware[Authentication Middleware]
            Modules[Auth and Users Modules]
            Infra[Infrastructure]
        end
        Shared[packages/* — Shared Libraries and Config]
    end
    Firebase[Firebase Authentication / Admin]
    Mongo[(MongoDB)]
    Storage[Storage Provider]

    User --> UI
    UI --> AuthUI
    UI --> NextAPI
    NextAPI --> Routes
    Routes --> Middleware
    Middleware --> Modules
    Modules --> Infra
    AuthUI --> Firebase
    Middleware --> Firebase
    Infra --> Mongo
    Infra --> Storage
    Shared -. shared code/config .-> Frontend
    Shared -. shared code/config .-> Backend
```

### Frontend

`apps/frontend` contains the Next.js application. Its responsibilities include:

- Rendering the public-facing pages and dashboard.
- Managing client-side authentication state.
- Providing the dashboard and shared UI components.
- Handling frontend API routes and server-side proxying where configured.
- Calling backend services through controlled API boundaries.

### Backend

`apps/backend` contains the Express application. Its source is organised by responsibility:

- `app/` — Express application construction and route registration.
- `config/` — environment configuration.
- `infrastructure/` — database, Firebase Admin, and storage integrations.
- `middleware/` — cross-cutting request handling, including authentication.
- `modules/` — domain-oriented modules such as authentication and users.
- `shared/` — reusable application errors and shared backend utilities.
- `types/` — TypeScript type augmentation.

### Database and persistence

MongoDB is accessed through the backend database infrastructure. Mongoose models, repositories, and services separate persistence concerns from HTTP route handlers.

### Shared packages

The `packages/` directory contains shared libraries and configuration packages. This reduces duplication and keeps common configuration consistent across workspaces. Not every directory in `packages/` necessarily represents a completed or currently consumed package; verify imports and workspace dependencies before describing individual packages as active runtime dependencies.

### Request flow

A typical authenticated request follows this sequence:

1. The frontend obtains the user's authentication credential.
2. The request reaches the backend through the configured API boundary.
3. Authentication middleware verifies the credential server-side.
4. The relevant module/service applies business rules.
5. The repository/model performs the required database operation.
6. The backend returns a structured response to the frontend.

---

## Repository Structure

```text
SignalDesk/
├── apps/
│   ├── backend/
│   │   └── src/
│   │       ├── app/                 # Express app and route registration
│   │       ├── config/              # Environment configuration
│   │       ├── infrastructure/
│   │       │   ├── database/        # MongoDB connection
│   │       │   ├── firebase/        # Firebase Admin integrations
│   │       │   └── storage/         # Storage provider abstraction
│   │       ├── middleware/          # Authentication middleware
│   │       ├── modules/
│   │       │   ├── auth/            # Authentication routes and services
│   │       │   └── users/           # User model, repository, routes and service
│   │       ├── shared/              # Shared errors and utilities
│   │       ├── types/               # Express type augmentation
│   │       └── server.ts            # Server entry point
│   ├── frontend/
│   │   └── src/
│   │       ├── app/                 # Next.js routes and pages
│   │       ├── components/          # Auth, dashboard, landing and layout UI
│   │       └── lib/                 # Auth, SEO and server utilities
│   └── test_projects/
├── packages/
│   ├── api-client/
│   ├── auth/
│   ├── auth-web/
│   ├── config/
│   │   ├── eslint-config/
│   │   └── typescript-config/
│   ├── course-catalog/
│   ├── firebase/
│   ├── i18n/
│   ├── theme/
│   ├── types/
│   └── ui/
├── screenshoot/                     # Project screenshots
├── tools/                            # Repository utility scripts
├── firebase.json
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js version supported by the repository's `engines` field.
- pnpm version compatible with the repository's `packageManager` field.
- A MongoDB database (local MongoDB or MongoDB Atlas).
- A Firebase project with the required authentication provider enabled.
- Git.

Check the versions configured by the project:

```bash
node --version
pnpm --version
```

### Clone the repository

```bash
git clone https://github.com/theharshalchaudhari/SignalDesk.git
cd SignalDesk
```

### Install dependencies

```bash
pnpm install
```

This installs dependencies for the configured pnpm workspaces.

---

## Environment Configuration

Create environment files according to the variables read by the current application configuration. Do not commit secrets.

At minimum, configure the values required by the backend and frontend for:

| Variable / setting | Purpose |
|---|---|
| MongoDB connection URI | Connect the backend to MongoDB |
| Firebase project configuration | Identify the Firebase project |
| Firebase Admin credentials | Allow trusted server-side Firebase operations |
| Frontend public Firebase configuration | Initialise the client authentication SDK |
| Backend base URL / frontend proxy target | Connect the frontend to the backend |
| Allowed frontend origins | Restrict cross-origin backend requests |
| Storage credentials | Required only if the configured storage provider uses an external service |

The exact environment variable names must match `apps/backend/src/config/env.ts`, the Firebase initialisation files, and the frontend configuration. Do not copy production credentials into this README.

Example local setup:

```bash
# Create local environment files using the names expected by the application.
# Add the required variables from your own Firebase and MongoDB projects.
# Never commit .env files or service-account private keys.
```

Before starting the server, verify that:

- The MongoDB URI points to the intended database.
- Firebase client and Admin configurations refer to the same Firebase project.
- The backend's allowed-origin configuration includes the local frontend origin.
- Required secrets are available only to server-side code.
- `.env` and service-account files are excluded from Git.

---

## Running the Application

The repository uses Turborepo to orchestrate workspace scripts. Run the scripts defined in the root and app-level `package.json` files.

Typical monorepo commands, **if present in the current root scripts**, are:

```bash
pnpm dev
pnpm build
pnpm lint
pnpm check-types
```

If the root scripts do not expose a command, run the corresponding script from its workspace:

```bash
pnpm --filter @signaldesk/web dev
pnpm --filter @signaldesk/backend dev
```

Check the actual workspace package names and scripts before using these commands:

```bash
cat package.json
cat apps/frontend/package.json
cat apps/backend/package.json
```

A successful build confirms that the configured build tasks complete. It does not, by itself, prove that authentication, database operations, monitoring, incident workflows, or realtime behaviour work end to end.

---

## Validation, Error Handling and Security

The codebase includes dedicated backend areas for configuration, authentication middleware, domain modules, and shared application errors. The following are the practices that should be enforced and verified in the corresponding request paths.

### Input validation

- Validate request bodies, query parameters, and route parameters at the backend boundary.
- Reject malformed or unexpected input with a consistent client error response.
- Do not rely only on frontend validation.
- Validate identifiers and user-controlled values before database operations.

### Error handling

- Return predictable HTTP status codes and response shapes.
- Avoid exposing stack traces, secrets, database details, or internal implementation messages to clients.
- Log diagnostic details on the server.
- Handle missing records, invalid credentials, database failures, and unexpected exceptions explicitly.

### Authentication and authorisation

- Verify authentication credentials on the server.
- Do not trust user IDs, roles, or permissions supplied only by the client.
- Protect private routes with backend middleware.
- Keep Firebase Admin credentials server-side.

### API and infrastructure security

- Restrict CORS to known frontend origins.
- Apply request-size limits and rate limiting to public endpoints.
- Use secure HTTP headers.
- Keep secrets out of source control and logs.
- If URL-based monitoring is enabled, protect it against SSRF by blocking private/internal address ranges and validating DNS resolution and redirects.

These controls should be confirmed against the actual middleware and route implementations before being described as fully enforced.

---

## Testing and Verification

Testing should cover both isolated backend behaviour and complete user workflows.

### Recommended verification matrix

| Area | What to verify | Evidence to record |
|---|---|---|
| Application startup | Frontend and backend start with valid configuration | Startup output |
| MongoDB | Backend connects and can perform a read/write operation | Successful database operation |
| Authentication | Valid credentials are accepted; invalid/expired credentials are rejected | API response and UI result |
| User profile | Authenticated user can retrieve/update their own profile | Request/response and persisted data |
| Validation | Invalid payloads are rejected | Status code and error response |
| Error handling | Missing records and unexpected failures return controlled responses | API response and server log |
| Protected routes | Unauthenticated requests are denied | HTTP response |
| Dashboard | Dashboard renders and handles loading/empty/error states | Screenshot and browser check |
| Monitoring | Configured checks execute and handle success/failure conditions | Worker/log/database evidence |
| Incident workflow | Allowed status transitions persist correctly | API and database evidence |
| User reports | Reports are validated, stored, and triaged correctly | API and database evidence |

### Commands

Use the scripts actually defined in the repository to run checks:

```bash
pnpm build
pnpm lint
pnpm check-types
```

If a test script exists:

```bash
pnpm test
```

Do not report a test as passed unless it was run against the submitted commit. If no automated test suite exists, state that clearly and document the manual checks performed.

### Results

Fill this table with the actual results from the final submission commit:

| Check | Result | Notes |
|---|---|---|
| Dependency installation | Not recorded here | Run `pnpm install` |
| Frontend build | Not recorded here | Run the configured build |
| Backend build | Not recorded here | Run the configured build |
| Type checking | Not recorded here | Run the configured type-check script |
| Linting | Not recorded here | Run the configured lint script |
| Authentication workflow | Not recorded here | Verify against Firebase |
| MongoDB read/write | Not recorded here | Verify against configured database |
| End-to-end monitoring and incident flow | Not recorded here | Verify only if implemented |

---

## Code0 AI Development Experience

Code0 (the Frigga VS Code extension) was evaluated as an AI-assisted development tool. The development experience found the extension straightforward to use. Its OpenRouter integration is useful because it provides access to multiple model options, including models that may offer free usage tiers subject to their provider limits and availability.

AI assistance should be treated as a development aid, not as a replacement for understanding or verification. Suggestions must be reviewed against the existing codebase, project requirements, type constraints, and runtime behaviour.

### Code0 activity log — complete with the actual tasks performed

The assessment asks for **3–5 concrete activities completed using Code0**. Record only tasks that were actually performed during this project. The entries below are a structure for documenting that work; replace the bracketed text with your real prompts, files, and outcomes.

| Activity | What Code0 helped with | What I checked independently | Outcome |
|---|---|---|---|
| 1. Codebase understanding | [Describe the actual codebase exploration or explanation task.] | [Identify the files, imports, data flow, or assumptions you checked.] | [State the verified result.] |
| 2. Frontend implementation | [Describe the actual component, page, or UI task.] | [Run the page, inspect responsive behaviour, and check the implementation against the intended design.] | [State what was retained or changed.] |
| 3. Backend/API development | [Describe the actual route, service, middleware, or database task.] | [Inspect validation, authentication, status codes, and database behaviour.] | [State the verified result.] |
| 4. Debugging or type correction | [Describe the actual error and Code0's suggested fix.] | [Run the relevant build, type check, or reproduction steps.] | [State whether the fix resolved the issue.] |
| 5. Refactoring/documentation | [Describe the actual refactor or documentation task, if performed.] | [Review changed files, imports, scripts, and resulting behaviour.] | [State the verified result.] |

**Important:** Do not submit the bracketed prompts as if they were completed activities. Remove unused rows and retain three to five entries supported by your actual Code0 sessions. Do not claim that Code0 generated or tested a feature unless that happened.

---

## Independent Verification

AI-generated code and recommendations were reviewed before being treated as part of the implementation. The independent verification process should include:

1. **Code review:** Inspect generated changes, imports, types, and control flow rather than accepting suggestions without review.
2. **Architecture review:** Check that routes, middleware, services, repositories, models, and infrastructure responsibilities remain separated.
3. **Type and build checks:** Run the configured TypeScript and build commands after changes.
4. **API verification:** Exercise endpoints with valid, invalid, unauthenticated, and missing-resource requests.
5. **Database verification:** Confirm that expected records are created, retrieved, updated, and persisted in MongoDB.
6. **Authentication verification:** Confirm that the backend verifies credentials and does not trust client-supplied identity or permissions.
7. **UI verification:** Run the frontend and inspect the relevant pages, loading states, empty states, error states, and responsive layout.
8. **Security review:** Check environment handling, CORS, request validation, rate limiting, and access control.

For the final submission, replace general statements with the exact commands run, workflows exercised, and observed results. A build passing is useful evidence of compilation, but it is not equivalent to end-to-end testing.

---

## Known Limitations and Next Steps

The following items should be treated as verification tasks unless they are already implemented and tested in the submitted revision:

- Confirm whether scheduled monitoring checks run independently of frontend requests.
- Confirm that repeated failures, timeouts, and recovery conditions are handled correctly.
- Confirm that incident creation and status transitions are persisted and validated.
- Confirm that user-submitted reports are stored and can be triaged.
- Confirm that realtime updates are connected to actual backend events if Socket.IO is presented as an active feature.
- Add automated tests for authentication, validation, database operations, and critical workflows.
- Add an `.env.example` containing variable names only, with no secrets.
- Ensure dashboard metrics are sourced from real API data or clearly labelled as demonstration data.
- Remove or clearly identify unrelated starter/template modules that are not part of the SignalDesk product.

---

## Assessment Coverage

This project is organised to address the assessment criteria as follows. The table describes the evidence that should be included in the final submission; it does not imply that an unverified feature has passed evaluation.

| Evaluation area | Weight | Relevant project evidence |
|---|---:|---|
| Technical implementation | 25% | Next.js frontend, Express backend, MongoDB infrastructure, Firebase authentication integration |
| Code quality and maintainability | 20% | TypeScript, pnpm workspaces, Turborepo, modular backend structure, shared configuration packages |
| Problem-solving | 15% | Separation of monitoring signals and user-submitted reports; structured incident-management workflow |
| Code0 AI tool usage | 15% | Three to five factual Code0 activity records with prompts/tasks, review steps, and outcomes |
| Functionality and testing | 10% | Verified startup, authentication, database, validation, error-handling, and product workflows |
| GitHub and documentation | 10% | Public repository, setup instructions, architecture, screenshots, limitations, and README |
| Independent understanding | 5% | Explanation of design decisions, code review, independent testing, and verification evidence |

### Submission checklist

- [ ] Repository is public and the submitted commit is pushed.
- [ ] Frontend and backend setup instructions have been tested from a clean clone.
- [ ] MongoDB and Firebase configuration requirements are documented.
- [ ] Screenshots load correctly from the `screenshoot/` directory.
- [ ] The architecture diagram matches the current implementation.
- [ ] Major workflows have been exercised and their results recorded.
- [ ] Code0 section contains three to five real activities, not hypothetical examples.
- [ ] Independent verification describes checks actually performed.
- [ ] Known limitations are stated accurately.
- [ ] No credentials, tokens, service-account files, or private connection strings are committed.

---

## License

See [LICENSE](LICENSE) for the license applicable to this repository.