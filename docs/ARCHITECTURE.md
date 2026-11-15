# MediVerse AI — Complete System Architecture Specification

## 1. Executive Overview

**MediVerse AI** is an enterprise-grade, secure, scalable, multilingual healthcare access and hospital-connectivity platform for India.

It is NOT a hospital itself; rather, it is a high-availability digital highway connecting independent hospitals, certified doctors, and citizens (farmers, rural communities, elderly individuals, and urban patients) using low-cost smartphones and intermittent connectivity.

---

## 2. System Architecture Diagram

```mermaid
graph TD
    subgraph Clients["Patient & Provider Clients (React 18 + Vite + Tailwind + PWA)"]
        P1["Patient Portal (Mobile First / Trilingual / Audio TTS)"]
        D1["Doctor Portal (Clinical Queue & Consent Viewer)"]
        H1["Hospital Management Portal (OPD & Bed Management)"]
        A1["Platform Administration Console (Credential Verification)"]
    end

    subgraph Edge["API Gateway & Security Layer"]
        CORS["CORS & Cookie Parser"]
        HELMET["Helmet Security Headers"]
        AUTH_MW["Session Validation Middleware (SHA-256 Token Hash)"]
        RLS_MW["Context Injector (set_config 'app.user_id')"]
    end

    subgraph Backend["Express.js + TypeScript Modular Monolith"]
        AUTH_MOD["Auth & Session Module"]
        HOSP_MOD["Hospital Discovery & Bed Radar"]
        DOC_MOD["Doctor & OPD Scheduling Module"]
        QUEUE_MOD["Live Queue & Token Dispenser"]
        RECORDS_MOD["Patient Medical Vault & Consent Controller"]
        AI_MOD["Clinical Navigation & Triage Guide"]
        NOTIF_MOD["Notification Outbox Dispatcher (SMS / WhatsApp)"]
    end

    subgraph Database["PostgreSQL 16 Enterprise Engine"]
        SCHEMA_CORE["Core Relational Tables (23 Entities)"]
        RLS["Row-Level Security (RLS) Tenant Isolation"]
        FUNCS["Stored Procedures (Atomic Booking, Safe Reschedule)"]
        AUDIT["Immutable Audit Trail (record_access_log)"]
        OUTBOX["Notification Outbox (Idempotent Delivery)"]
    end

    subgraph External["Verified External Gateways"]
        SMS_GW["SMS / WhatsApp Gateway (CDAC / Twilio / Karix)"]
        MAPS["OpenStreetMap / Bharat Maps Geolocation"]
        ABHA["ABHA / Ayushman Bharat Digital Mission (Optional)"]
    end

    Clients --> Edge
    Edge --> Backend
    Backend --> Database
    NOTIF_MOD --> SMS_GW
    HOSP_MOD --> MAPS
    RECORDS_MOD -.-> ABHA
```

---

## 3. Technology Stack & Rationale

### Frontend
- **React 18 + Vite**: Lightning-fast compilation and optimized asset bundle footprint (<150KB initial payload) for 2G/3G mobile networks.
- **TypeScript**: Strict compile-time typing for clinical records, appointment slots, and role permissions.
- **Tailwind CSS**: Utility-first responsive design optimized for mobile-first thumb reach zones.
- **TanStack Query (React Query)**: Intelligent server-state caching, background revalidation, and optimistic mutation handling.
- **Web Speech API**: In-browser speech synthesis and recognition supporting English, Telugu, and Hindi for low-literacy users.

### Backend (Modular Monolith)
- **Node.js + Express + TypeScript**: High-throughput non-blocking I/O ideal for real-time queue synchronization and notification outbox pipelines.
- **Zero Microservices Overengineering**: Modular monolith architecture with strict domain boundaries (`auth`, `hospital`, `doctor`, `queue`, `records`, `ai`), eliminating network hops and distributed transaction complexity during Phase 1.

### Database (PostgreSQL 16)
- **PostgreSQL 16 with `pg` connection pooling**: ACID transactional guarantees for atomic slot reservation and queue number sequence assignment.
- **Row-Level Security (RLS)**: Enforces tenant isolation between independent hospital networks directly at the database engine level.
- **Cryptographic Security**: SHA-256 OTP hashing with cryptographic salts; raw session tokens never stored in plaintext.
- **Immutable Audit Triggers**: Append-only log tables for all read/write actions on sensitive health records.

---

## 4. Key Security & Operational Guarantees

1. **Patient-Controlled Consent**: Doctors and hospitals have zero automatic access to patient medical records. Access requires explicit patient consent with category scopes (`PRESCRIPTION`, `LAB_REPORT`, etc.) and hard expiry dates.
2. **Safe Rescheduling Safeguard**: When a doctor requests emergency leave, appointments are NEVER deleted or silently canceled. Approved leave automatically flags bookings as `NEEDS_RESCHEDULING` and alerts patients via SMS.
3. **Single-Use AI Confirmation Tokens**: The AI health assistant cannot self-confirm clinical actions. Every proposed appointment or prescription generates a single-use SHA-256 token requiring explicit patient authorization.
4. **Idempotent Queue Dispensing**: Walk-in token dispensing and notification dispatch utilize unique idempotency keys to guarantee at-most-once processing under network drops.
