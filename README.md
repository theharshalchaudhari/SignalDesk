# SignalDesk

**Detect early. Respond faster. Maintain reliability.**

SignalDesk is a unified application monitoring and incident management platform designed to help individual developers and software organizations monitor their applications, identify system failures, collect user-reported issues, and manage incidents through a structured resolution workflow.

## Problem Statement

Developing a software application and maintaining it in production are two different challenges.

While development teams invest significant time in building and deploying applications, maintaining their availability, performance, and reliability requires continuous attention. Once an application is in production, even a minor system failure, service disruption, performance degradation, or unexpected error can affect users and interrupt business operations.

For software organizations, delayed detection and resolution of these problems can result in operational disruptions, reduced user trust, financial losses, and increased maintenance costs.

Traditional monitoring approaches primarily focus on technical signals, such as server availability, response times, and application errors. However, they may not capture every problem experienced by actual users. A user might encounter a broken feature, an unexpected behaviour, or an application issue that automated monitoring does not immediately detect.

This creates a need for a centralized platform that combines automated failure detection with user-driven issue reporting.

**SignalDesk addresses this problem by providing a unified system where:**

- Applications and services are continuously monitored for availability and performance.
- System failures and service disruptions are detected automatically.
- Users can report problems they encounter while using an application.
- Development teams can review, investigate, prioritize, and manage reported issues.
- Related reports and technical events can be associated with incidents.
- Teams can track incident progress through to resolution.

The objective is to reduce the time between identifying a problem and resolving it, while providing developers with better visibility into the health of their applications.

## 1. Project Overview

SignalDesk provides a centralized workspace for monitoring multiple applications and managing their operational issues.

It combines two primary sources of problem detection:

**1. Automated Monitoring**

SignalDesk periodically checks registered applications and services to evaluate their availability and response performance. Repeated failures or configurable performance thresholds can trigger alerts and automatically create incidents.

**2. User-Reported Issues**

Users can report problems directly from an application through an integrated issue-reporting interface. These reports are collected in SignalDesk, where development teams can review them, investigate their cause, and associate them with an existing incident or escalate them into a new incident.

The platform brings these two sources together into a common incident management workflow.

### Primary Objectives

- Improve application availability and operational visibility.
- Reduce the time required to detect system failures.
- Capture issues that automated monitoring may not identify.
- Centralize incident investigation and resolution.
- Maintain a historical record of system events and incident activity.
- Support monitoring and management of multiple applications from one dashboard.

## 2. Features and Functionality

### Application and Service Monitoring

- Register and manage multiple applications and services.
- Configure health-check endpoints and monitoring intervals.
- Monitor service availability and response times.
- Identify repeated failures and degraded service performance.
- Maintain monitoring history for registered services.
- Display application health through a centralized dashboard.

### Automated Incident Detection

- Detect repeated service failures and monitoring threshold violations.
- Automatically generate incidents based on configured detection rules.
- Associate incidents with affected applications and services.
- Prevent duplicate incidents through failure correlation and deduplication.
- Record recovery events when services become healthy again.

### User-Reported Issue Management

- Provide an issue-reporting interface within integrated applications.
- Allow users to submit issue descriptions and relevant context.
- Capture information such as the affected application and page URL.
- Collect reports for review by development teams.
- Identify duplicate reports and associate related reports with existing incidents.
- Escalate verified problems into incidents when necessary.

### Incident Management

- Centralized incident listing and management.
- Incident severity and priority classification.
- Incident status tracking.
- Assignment of incidents to team members.
- Investigation notes and comments.
- Incident activity timeline.
- Resolution details and closure records.

### Centralized Dashboard

- Overview of registered applications and services.
- Current service health and availability.
- Active and resolved incident summaries.
- Visibility into reported issues.
- Monitoring and incident activity history.

## 3. Technologies Used

The project will use the following technology stack:

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB |
| ODM | Mongoose |
| Validation | Zod |
| Real-time Communication | Socket.IO |
| Authentication | JWT, bcrypt |
| API Testing | Vitest, Supertest |
| API Documentation | Swagger / OpenAPI |
| Package Management | pnpm |
| Monorepo Management | Turborepo |
| Version Control | Git, GitHub |

The frontend and backend will remain independently structured, allowing the application interface, API, and background monitoring processes to evolve separately.

## 4. Application Architecture

SignalDesk will follow a modular architecture with independently organized frontend, backend, database, and monitoring components.

### High-Level Architecture

```text
                    SIGNALDESK PLATFORM
                            |
              +-------------+-------------+
              |                           |
        Next.js Frontend             Express API
              |                           |
       Dashboard / UI              Authentication
       Issue Reporting             Project Management
       Incident Workspace          Incident Management
                                   Issue Ingestion
                                   Monitoring APIs
                                          |
                                    MongoDB Database
                                          |
                              +-----------+-----------+
                              |                       |
                       Monitoring Worker       Event Processing
                              |                       |
                    Health Check Scheduler      Error Event Ingestion
                              |
                     Registered Applications
                              |
              +---------------+---------------+
              |               |               |
          Service 1       Service 2       Service 3
              |
          Service 4

       User-Reported Issues
              |
       Integrated Reporting Widget
              |
          Express API
              |
       Issue Review and Triage
              |
       Incident Management
```

### Initial Application Structure

The initial demonstration will support four independently running applications or services:

1. Payment API
2. Authentication API
3. E-commerce API
4. Notification API

Each service will expose a health-check endpoint and can be registered with SignalDesk for monitoring.

The four services will serve as initial demonstration applications, not a permanent platform limit. The registration system will be designed to support additional applications without requiring changes to the core monitoring architecture.

### Core Components

**Frontend Application**

Provides the centralized dashboard, service management interface, issue-reporting interface, and incident workspace.

**Backend API**

Handles authentication, application registration, issue ingestion, incident management, data validation, and communication between platform components.

**Monitoring Worker**

Runs scheduled health checks against registered services, evaluates their health status, identifies repeated failures, and triggers incident creation when configured conditions are met.

**Database Layer**

Stores registered applications, service configurations, monitoring results, issue reports, incidents, and incident activity records.

**Issue Reporting Widget**

An embeddable interface that allows users of integrated applications to report problems without needing direct access to the SignalDesk dashboard.

### Incident Lifecycle

Incidents will follow a structured lifecycle:

`OPEN → ACKNOWLEDGED → INVESTIGATING → MITIGATING → RESOLVED → CLOSED`

User-submitted reports will have a separate review process because a reported issue is not automatically a confirmed system incident.

This separation helps teams distinguish between user feedback, unverified problems, and confirmed operational incidents.

---

**Project Status:** Initial development and architecture planning.

SignalDesk is being developed as an extensible platform, with the initial implementation focused on monitoring four demonstration services, collecting user-reported issues, and managing incidents through a centralized dashboard.