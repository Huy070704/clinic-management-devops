# Outpatient Clinic Management System

A web system for a private outpatient clinic in Vietnam. It covers the whole visit: patient registration, fee payment, examination, lab orders, e-prescriptions sent to the national prescription system, and closed medical records exported in the Ministry of Health's form. Business rules follow Vietnamese health regulations, and the legal texts they cite are kept in [`docs/reference/`](docs/reference/).

**Team project** (6 members) · Java 21 · Spring Boot 3 · PostgreSQL · React 19

<!--
Screenshots: add images under docs/images/ and uncomment.
![Doctor examination screen](docs/images/examination.png)
![Cashier payment with PayOS QR](docs/images/payment.png)
Demo: https://<your-demo-host>
-->

## Features

| Role | What they can do |
| --- | --- |
| **Receptionist** | Register patients and visits, verify health insurance (simulated insurance portal), assign rooms, print visit tickets |
| **Cashier** | Collect fees in cash, by transfer, or by PayOS QR code; print receipts and queue-number tickets |
| **Doctor** | Work through the waiting list, record vital signs and findings, code diagnoses in ICD-10, transfer patients between rooms, order lab tests, prescribe, conclude, book follow-ups |
| **Technician** | Work through the lab queue and enter results with attached images |
| **Admin** | Manage accounts, departments, services, medicines and lab parameters; view statistics and the audit log; archive and export medical records |

The system also emails patients a reminder the day before a follow-up appointment, and closes unfinished visits at the end of each day.

## Technical Highlights

Problems the system had to solve, and where to find the solution in the code:

- **Gap-free, duplicate-free queue numbers under concurrent payments.** A patient gets a queue number only after paying, so two cashiers, or a cashier and a PayOS callback, can pay for the same room at the same moment. The number comes from a single atomic PostgreSQL upsert (`INSERT … ON CONFLICT DO UPDATE … RETURNING`) on a per-room, per-day counter, run in the same transaction as the payment.
  → [`RoomQueueCounterRepository`](backend/src/main/java/clinic/backend/repository/RoomQueueCounterRepository.java)
- **Refresh-token race conditions and replay.** Refresh tokens rotate on every use and are stored only as SHA-256 hashes. A conditional `UPDATE … WHERE used_at IS NULL` lets exactly one of several parallel refreshes win, and reusing an old token revokes the whole session family.
  → [`RefreshTokenRepository`](backend/src/main/java/clinic/backend/repository/RefreshTokenRepository.java), [`RefreshTokenServiceImpl`](backend/src/main/java/clinic/backend/service/impl/RefreshTokenServiceImpl.java)
- **Lost updates on the failed-login counter.** Parallel wrong-password requests could each read the same counter and slip past the lockout. A pessimistic row lock on the account serializes them.
  → [`StaffAccountRepository`](backend/src/main/java/clinic/backend/repository/StaffAccountRepository.java)
- **Unreliable external system.** The national prescription system can time out or end the doctor's session. A failed send is still recorded as "no response" so it can be resent, an accepted prescription becomes immutable as the law requires, and a rejected one can be corrected and resent.
  → [`PrescriptionSubmissionServiceImpl`](backend/src/main/java/clinic/backend/service/impl/PrescriptionSubmissionServiceImpl.java)
- **Missed scheduled jobs.** The end-of-day job is idempotent and also runs at startup to catch up when the server was off at midnight.
  → [`VisitEndOfDayJob`](backend/src/main/java/clinic/backend/service/impl/VisitEndOfDayJob.java)
- **Fast diagnosis search.** The 15,844 ICD-10 codes are searched from an in-memory cache that reloads hourly, while saving a code is always checked against the database.
  → [`Icd10SearchCache`](backend/src/main/java/clinic/backend/service/impl/Icd10SearchCache.java)

The concurrency cases run as integration tests against a real PostgreSQL in Testcontainers, for example [`AuthApiIT`](backend/src/test/java/clinic/backend/controller/AuthApiIT.java) (`concurrentRefreshesWithTheSameTokenSucceedAtMostOnce`, `concurrentFailedLoginsAreAllCountedWithoutServerErrors`).

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | Java 21, Spring Boot 3, Spring MVC, Spring Security (JWT, OAuth2 Resource Server), Spring Data JPA/Hibernate, Bean Validation, MapStruct |
| Database | PostgreSQL 17, Flyway migrations |
| Frontend | React 19, JavaScript, Vite, React Router, Tailwind CSS, Recharts |
| Testing | JUnit 5, Spring Boot Test, Testcontainers, ArchUnit, Vitest, Testing Library |
| Integrations | PayOS (payments), Cloudinary (result images), SMTP (reminder emails), OpenHTMLtoPDF/PDFBox (record export) |
| DevOps | Docker Compose, GitHub Actions (CI and AWS Elastic Beanstalk deploy), nginx, Cloudflare Tunnel |

## Architecture

```mermaid
flowchart LR
    Browser["React SPA"] -->|"/api/v1"| Proxy["nginx"]
    Proxy --> Backend["Spring Boot<br/>package-by-layer monolith"]
    Backend --> DB[("PostgreSQL")]
    Backend --> PayOS["PayOS"]
    Backend --> Cloudinary["Cloudinary"]
    Backend --> SMTP["SMTP"]
    Backend --> Sim["Simulated insurance portal<br/>and national prescription system"]
```

The backend is a layered monolith (controller → service → repository) with the boundaries in [`docs/architecture.md`](docs/architecture.md). The access token lives only in memory in the browser, and the refresh token is an `HttpOnly`, `SameSite=Strict` cookie ([`docs/security.md`](docs/security.md)). Every status change follows the transitions in [`docs/state-transitions.md`](docs/state-transitions.md).

## Quick Start

Requirements: Docker. The backend needs PayOS keys to start; free sandbox keys are available from [payos.vn](https://payos.vn).

```shell
cp .env.example .env      # then fill POSTGRES_PASSWORD, JWT_SIGNING_KEY, PAYOS_* and BOOTSTRAP_ADMIN_*
docker compose up -d --build
```

Open `http://localhost:8081` and sign in with the bootstrap Admin; the password must be changed at first sign-in. Then load the ICD-10 list and the medicine catalog as described in [Reference Data](docs/operations.md#reference-data).

To run the backend and frontend outside Docker, see [Local Development](docs/operations.md#local-development).

## Testing

| Part | Command | Runs |
| --- | --- | --- |
| Backend | `./mvnw verify` in `backend/` | Unit tests and PostgreSQL integration tests (Testcontainers; skipped when Docker is unavailable) |
| Frontend | `npm run verify` in `frontend/` | Lint, Vitest tests, production build |

Both run in GitHub Actions on pull requests to `main` and on pushes to `main`.

## Project Structure

```text
backend/    Spring Boot application, Flyway migrations (src/main/resources/db/migration)
frontend/   React application (src/features per feature, shared src/components, src/apis)
deploy/     Demo server (Docker Compose, Cloudflare Tunnel) and Elastic Beanstalk packaging
docs/       Requirements, architecture, API, database, security, permissions, state transitions, legal references
AGENTS.md   Engineering rules for AI coding assistants used on this project (CLAUDE.md points to it)
```

## Documentation

| Topic | Document |
| --- | --- |
| Configuration, reference data, deployment, backup | [`docs/operations.md`](docs/operations.md) |
| Architecture and module boundaries | [`docs/architecture.md`](docs/architecture.md) |
| Business context and glossary | [`docs/business-context.md`](docs/business-context.md) |
| Use cases | [`docs/source/Report-3_Software_Requirement_Specification.md`](docs/source/Report-3_Software_Requirement_Specification.md) |
| Roles and permissions | [`docs/permission-matrix.md`](docs/permission-matrix.md) |
| Statuses and transitions | [`docs/state-transitions.md`](docs/state-transitions.md) |
| API conventions | [`docs/api-conventions.md`](docs/api-conventions.md) |
| Database conventions | [`docs/database-conventions.md`](docs/database-conventions.md) |
| Security | [`docs/security.md`](docs/security.md) |
| Legal texts cited by the rules | [`docs/reference/`](docs/reference/) |

## Contributing

Work on a feature branch and open a pull request to `main`; CI must pass before merging. Do not commit secrets or undocumented business assumptions. Record unresolved requirements as **ASSUMPTION** or **TBD** in the relevant document under `docs/`.
