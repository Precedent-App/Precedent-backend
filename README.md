# Precedent Legal Research Platform Backend

Welcome to the backend architecture skeleton of the **Precedent Legal Research Platform**. This codebase is designed using **NestJS**, a progressive Node.js framework, optimized for scalability, maintainability, and visual clarity.

This document serves as the architectural guide for the platform, outlining module boundaries, responsibility definitions, and data flow paths in beginner-friendly terms.

---

## Architectural Dependency Diagram

This diagram displays the hierarchical routing flow of user requests and internal background worker tasks:

```text
       Frontend Client (Web App)
                 │
                 ▼
          ┌─────────────┐
          │ Auth Module │ <── (Session Verification)
          └──────┬──────┘
                 │
                 ▼
         ┌───────────────┐
         │ Users Module  │
         └──────┬────────┘
                 │
                 ▼
       ┌───────────────────┐
       │  Documents Module │ <─── (Uploads / Sanity Checks)
       └────┬───────────┬──┘
            │           │
            ▼           ▼
     ┌───────────┐ ┌───────────────┐
     │  Storage  │ │ Summaries     │
     │  Module   │ │ Module        │
     └───────────┘ └────┬──────────┘
                        │
                        ▼
             ┌───────────────────┐
             │  Retrieval Module │ <─── (RAG & Semantic Indexing)
             └────┬──────────────┘
                  │
                  ▼
             ┌───────────┐
             │ AI Module │ <─── (Model Agnostic Interface: OpenRouter)
             └───────────┘
                  ▲
                  │ (Asynchronous Task Delegation)
                  ▼
             ┌───────────┐
             │   Queue   │ <─── (BullMQ Background Workers / Processors)
             │  Module   │
             └───────────┘
```

---

## Module Boundary and Responsibility Reference

Below is a detailed breakdown of each folder and module within `src/` to help onboard new developers immediately.

### 1. `common/`
* **Why it exists**: Cross-cutting concerns that are shared globally across different modules.
* **Folder Structure**:
  * `decorators/`: Reusable parameter or custom route decorator wrappers.
  * `filters/`: Exception mapping logic translating raw system failures to clean HTTP codes.
  * `guards/`: Request validation gates (e.g., verifying user authentication or permissions).
  * `interceptors/`: Request/response formatting adapters (e.g. wrapping successful responses in metadata objects).
  * `middleware/`: Raw request handlers (e.g., correlation ID injector).
  * `pipes/`: Payload validation helpers (e.g., validating incoming request data with schemas).
  * `utils/`: Reusable pure helper functions.

### 2. `config/`
* **Why it exists**: Consolidated configuration repository, preventing environment pollution.
* **Responsibility**: Loads variables, defines validation schemas for environment flags, and provides system defaults.

### 3. `auth/`
* **Why it exists**: Controls access to protected APIs.
* **Responsibilities**: User registration, login authentication, issuing access tokens, and verifying JWT sessions.
* **Communications**: Integrates directly with the `users/` module to query and sync credentials.

### 4. `users/`
* **Why it exists**: Represents identity records.
* **Responsibilities**: Manage profile data, application preferences, and user role levels (e.g., administrator vs researcher).
* **Communications**: Polled by `auth/` during session validation.

### 5. `documents/`
* **Why it exists**: The database tracking system for legal documents.
* **Responsibilities**: Manages metadata (jurisdiction, court dates, docket numbers) and controls document statuses.
* **Communications**: Calls `storage/` to resolve source file links, and enqueues RAG chunking to `queue/`.

### 6. `storage/`
* **Why it exists**: External file manager.
* **Responsibilities**: Interacts with secure storage hosts (like AWS S3 or Supabase Storage buckets) and issues temporary, pre-signed upload/download links.
* **Communications**: Polled by `documents/` to obtain file resources securely.

### 7. `chat/`
* **Why it exists**: The interactive conversational assistant.
* **Responsibilities**: Tracks chat history, supports streaming responses, and manages conversation state.
* **Communications**: Queries the `retrieval/` module to augment prompts, and calls the `ai/` module for LLM responses.

### 8. `summaries/`
* **Why it exists**: Condensation engine.
* **Responsibilities**: Generates quick digests, extracts key facts, and saves summaries.
* **Communications**: Submits heavy summarization jobs to the `queue/` processor to avoid blocking the main API thread.

### 9. `retrieval/`
* **Why it exists**: Retrieval-Augmented Generation (RAG) and index orchestration.
* **Responsibilities**: Text chunking, hybrid search queries, and database vector indexing.
* **Communications**: Uses `ai/` to generate text embeddings, and provides text chunks to `chat/`.

### 10. `ai/`
* **Why it exists**: High-level abstraction for LLM interactions.
* **Responsibilities**: Houses the unified interface (`IAiProvider`), OpenRouter adapters, model names configuration, and handles token limits.
* **Communications**: Invoked by `chat/` and background queue processors.

### 11. `queue/`
* **Why it exists**: Non-blocking background worker infrastructure.
* **Responsibilities**: Wraps BullMQ interactions to publish tasks and process them asynchronously in background workers:
  * `processors/embedding.processor`: Creates vector embeddings for document chunks.
  * `processors/summary.processor`: Creates summaries for ingested legal briefs.
  * `processors/quality.processor`: Performs format sanity checks and validation.
  * `processors/notification.processor`: Dispatches asynchronous mail alerts and webhooks.
* **Communications**: Receives tasks from `documents/` and `summaries/` modules.

### 12. `health/`
* **Why it exists**: Server check diagnostics.
* **Responsibilities**: Exposes system readiness endpoints for health monitoring services.

---

## Technical Stack & Scripts

* **Framework**: NestJS (TypeScript-first Node.js framework)
* **Package Manager**: `pnpm`

### Available Commands

Launch the NestJS application in watch mode (ideal for local development):
```bash
pnpm run start:dev
```

Compile TypeScript and build the production bundle:
```bash
pnpm run build
```

Run code formatting checks:
```bash
pnpm run format
```

Run Lint rules:
```bash
pnpm run lint
```
