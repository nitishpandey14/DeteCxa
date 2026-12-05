# DeteCxa - System Architecture & Engineering Specifications

This document outlines the system architecture, security design, and classification methodology of **DeteCxa**.

---

## 1. High-Level Architecture Overview

DeteCxa is built on a clean decoupled architecture:

```
[ Gmail REST API / Pub/Sub ] ───┐
                                 ▼
                     [ Python Flask REST API ]
                     ├── Security & Fernet Token Encryption
                     ├── Hybrid AI & Cybersecurity Engine
                     │   ├── Scikit-learn TF-IDF + Logistic Regression
                     │   └── Heuristic & Phishing Rule Evaluator
                     ├── Background Incremental History Poller
                     └── SQLAlchemy Data Access Layer
                                 │
                                 ▼
                         [ SQLite / PostgreSQL ]
                                 ▲
                                 │ (Secure JWT REST API)
                                 ▼
                     [ React.js + Vite Frontend ]
                     ├── Tailwind CSS + Custom Design Tokens
                     ├── Lucide Icons + Recharts Analytics
                     ├── Context (Auth & In-App Notifications)
                     └── Explainable Threat Inspectors
```

---

## 2. Multi-Layer Classification Engine

DeteCxa classifies emails into six distinct categories:
1. `SAFE`
2. `SPAM`
3. `PHISHING`
4. `SUSPICIOUS`
5. `PROMOTIONAL`
6. `NO_REPLY`

### Decision Hierarchy & Scoring Pipeline
```
Raw Email Data
  │
  ├── [1] Sender Address Analysis
  │       ├── Normalizes address & extracts domain
  │       ├── Detects No-Reply prefixes (no-reply@, noreply@)
  │       └── Brand Impersonation check (Brand display name vs non-matching domain)
  │
  ├── [2] URL & Hyperlink Extraction
  │       ├── Regular expression extraction
  │       ├── Checks for raw IP in URL targets (e.g., http://192.168.x.x)
  │       ├── High-risk TLDs (.top, .xyz, .pw, .click, .ru)
  │       └── URL shortener masking (bit.ly, tinyurl.com)
  │
  ├── [3] Semantic Urgency & Credential Harvesting
  │       ├── Psychological coercion / urgency keywords ("within 24 hours", "suspended")
  │       └── Credential solicitation ("password", "social security", "pin", "routing number")
  │
  ├── [4] Header & Commercial Markers
  │       ├── List-Unsubscribe, List-ID, Precedence: bulk
  │       └── Marketing coupon and discount keywords
  │
  └── [5] Machine Learning Statistical Inference
          └── TF-IDF (unigram + bigram) -> Logistic Regression classifier
```

---

## 3. Database Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ CONNECTED_ACCOUNTS : "connects"
    USERS ||--o{ EMAILS : "owns"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--|| USER_SETTINGS : "configures"
    CONNECTED_ACCOUNTS ||--o{ EMAILS : "synchronizes"
    EMAILS ||--o{ NOTIFICATIONS : "triggers"

    USERS {
        int id PK
        string full_name
        string email UK
        string username UK
        string password_hash
        boolean has_completed_onboarding
        datetime created_at
    }

    CONNECTED_ACCOUNTS {
        int id PK
        int user_id FK
        string provider
        string account_email
        text encrypted_credentials
        string connection_status
        string history_checkpoint
        datetime last_sync_at
    }

    EMAILS {
        int id PK
        int user_id FK
        int connected_account_id FK
        string provider_message_id
        string sender
        string subject
        text snippet
        string primary_category
        string risk_level
        float confidence_score
        text explanation_json
        text headers_summary_json
        text extracted_urls_json
        datetime received_at
        datetime analyzed_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        int email_id FK
        string notification_type
        string title
        text message
        string severity
        boolean is_read
        datetime created_at
    }

    USER_SETTINGS {
        int id PK
        int user_id FK
        boolean auto_detection_enabled
        int polling_frequency_minutes
        text notification_preferences_json
        text classification_preferences_json
    }
```

---

## 4. Security & Privacy Safeguards

1. **Password Hashing**: Passwords are never stored in plaintext. Passwords are salted and hashed using `bcrypt` (12 rounds).
2. **Per-User Isolation**: Every database query filters by `user_id == current_user.id`. One authenticated user cannot access or delete another user's records.
3. **Safe Plain-Text URL Rendering**: Extracted hyperlinks are displayed strictly as selectable plain text. They are never rendered as active clickable links or opened automatically, eliminating accidental malware execution.
4. **HTML Sanitization**: Untrusted HTML bodies from emails are never directly injected with `dangerouslySetInnerHTML`. Snippets and bodies are sanitized and rendered as plain text strings.
5. **Credential Encryption**: Google OAuth tokens and refresh tokens are encrypted at rest using AES-128 Fernet cryptography.
