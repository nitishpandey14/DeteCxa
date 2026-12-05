# DeteCxa
### AI-Powered Real-Time Email Security & Smart Detection Platform

[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.12%20%7C%203.13-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Backend-Flask%203.0+-green.svg)](https://flask.palletsprojects.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB.svg)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/Machine%20Learning-Scikit--Learn-orange.svg)](https://scikit-learn.org/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

**DeteCxa** is a full-stack, enterprise-grade email cybersecurity platform that connects to Google's official Gmail API, analyzes incoming messages in real time, intercepts phishing and malicious brand-spoofing campaigns, detects spam and deceptive solicitations, and categorizes marketing promotions and transactional no-reply emails.

---

## 🌟 Key Capabilities

- **Hybrid Machine Learning & Threat Engine**: Combines statistical Scikit-learn TF-IDF + Logistic Regression with explainable heuristic detectors (brand impersonation, credential harvesting language, raw IP link detection, punycode and high-risk TLDs).
- **Six Distinct Email Categories**:
  1. `SAFE`: Verified clean communications with legitimate communication patterns.
  2. `PHISHING`: High-risk attacks with urgent coercion, credential harvesting, or brand spoofing.
  3. `SUSPICIOUS`: Elevated risk communications with shortened or anomalous URLs.
  4. `SPAM`: Unsolicited commercial advertisements, fake lottery jackpots, and mass solicitations.
  5. `PROMOTIONAL`: Commercial newsletters and retail discounts identified via `List-Unsubscribe` headers.
  6. `NO_REPLY`: Automated transactional updates from normalized `noreply@` senders.
- **Official Gmail API OAuth 2.0 Integration**:
  - Request only the minimum necessary `gmail.readonly` scope.
  - Zero password collection; users authenticate exclusively through Google's consent screen.
  - At-rest AES-128 Fernet encryption for OAuth refresh tokens.
  - Incremental synchronization using the Gmail History API (`historyId` checkpoints).
  - Background polling worker for local development and Google Cloud Pub/Sub webhook receiver for production.
- **Manual Email Analysis**: Paste and test any email headers, subject, body, and URLs with live explainability without needing to connect Gmail.
- **Interactive Security Dashboard**: Real-time KPI counters, high-risk threat alerts banner, Recharts category donut distribution, 7-day trend area charts, and live email activity stream.
- **Explainable Threat Inspector**: Full breakdown of AI confidence estimates, detected indicators, message headers, safe plain-text extracted URLs, and recommended security actions.
- **User Privacy & Security Isolation**: Multi-tenant database design with strict per-user authorization boundaries and bcrypt password hashing.

---

## 🎨 Design System & Branding

- **Application Name**: DeteCxa
- **Tagline**: AI-Powered Real-Time Email Security
- **Color Palette**:
  - **Primary Blue**: `#2563EB`
  - **Sky Blue**: `#38BDF8`
  - **Light Sky Blue**: `#F0F9FF`
  - **White**: `#FFFFFF`
  - **Dark Navy**: `#0F172A`
  - **Border Blue**: `#DBEAFE`
  - **Success Green**: `#16A34A`
  - **Warning Amber**: `#F59E0B`
  - **Danger Red**: `#DC2626`

---

## 🛠 Technology Stack

### Frontend:
- **Framework**: React.js 18 + Vite
- **Styling**: Tailwind CSS + Custom Design System Tokens
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Data Visualization**: Recharts (PieChart, AreaChart)
- **HTTP Client**: Axios with JWT Bearer Interceptors
- **Testing**: Vitest + React Testing Library

### Backend:
- **Runtime**: Python 3.11 - 3.13
- **Framework**: Flask REST API
- **ORM & Migrations**: Flask-SQLAlchemy + Flask-Migrate
- **Security & Tokens**: PyJWT + bcrypt + cryptography (Fernet AES)
- **CORS Handling**: Flask-CORS
- **Testing**: Pytest

### Machine Learning:
- **Libraries**: Scikit-Learn, Pandas, NumPy, Joblib
- **Feature Extraction**: TF-IDF Vectorizer (unigrams + bigrams, `sublinear_tf=True`)
- **Classifiers**: Logistic Regression (balanced class weights) & Multinomial Naive Bayes
- **Dataset**: Apache SpamAssassin Public Corpus & Enron Email Dataset

---

## 🚀 Quick Start Guide (Windows 11)

### 1. Prerequisites
Ensure Python 3.11+ and Node.js 18+ are available in your PowerShell terminal:
```powershell
py --version
node --version
npm.cmd --version
```

### 2. Backend Setup
From the project root:
```powershell
# Create Python virtual environment
py -m venv backend/venv

# Install Python backend dependencies
backend\venv\Scripts\pip.exe install -r backend/requirements.txt

# Copy environment configuration
Copy-Item backend\.env.example backend\.env
```

### 3. Machine Learning Model Training
Train the classification model and generate metrics:
```powershell
# Generate dataset samples
py ml/datasets/generate_dataset.py

# Train TF-IDF and Logistic Regression pipeline
backend\venv\Scripts\python.exe ml/train_model.py

# Evaluate test metrics
backend\venv\Scripts\python.exe ml/evaluate_model.py
```

### 4. Frontend Setup
From the `frontend` directory:
```powershell
cd frontend
npm.cmd install
npm.cmd run build
cd ..
```

---

## 🧪 Running the Test Suites

### Backend Tests (Pytest):
```powershell
backend\venv\Scripts\pytest.exe backend/tests -v
```
*Result: 15 passed in ~6 seconds (auth, user isolation, classification, email endpoints, dashboard).*

### Frontend Tests (Vitest):
```powershell
cd frontend
npm.cmd test
cd ..
```
*Result: 7 passed in ~24 seconds (Badge rendering, StatCard KPI metrics).*

---

## 🖥 Launching the Application

### 1. Start Flask Backend (Port 5000)
```powershell
backend\venv\Scripts\python.exe backend/run.py
```
git add README.md
### 2. Start Vite Frontend (Port 5173)
In a separate terminal window:
```powershell
cd frontend
npm.cmd run dev
```

Open your browser to: **http://localhost:5173**

---

## 📁 Project Structure

```
detecxa/
├── backend/
│   ├── app/
│   │   ├── gmail/           # OAuth 2.0 flow, Gmail API client, sync service, poller, webhook
│   │   ├── ml/              # Hybrid classification engine & trained model artifacts
│   │   ├── models/          # User, ConnectedAccount, Email, Notification, UserSettings
│   │   ├── routes/          # Auth, Profile, Emails, Dashboard, Gmail, Notifications, Settings, Model
│   │   ├── security/        # JWT middleware & Fernet token encryption
│   │   ├── services/        # Business logic for emails, dashboard aggregation, notifications
│   │   ├── extensions.py    # SQLAlchemy, Migrate, CORS
│   │   └── __init__.py      # Flask application factory
│   ├── tests/               # Pytest automated test suites
│   ├── config.py            # Environment configurations (dev, test, prod)
│   ├── run.py               # Backend application entry point
│   ├── requirements.txt     # Python dependency specifications
│   └── .env.example         # Environment template
│
├── frontend/
│   ├── public/              # Public assets & shield.svg favicon
│   ├── src/
│   │   ├── components/      # Common, email detail modal, onboarding, dashboard charts
│   │   ├── context/         # AuthContext & NotificationContext
│   │   ├── layouts/         # DashboardLayout & AuthLayout
│   │   ├── pages/           # Dashboard, All Emails, Category views, Manual Analysis, Profile, Settings
│   │   ├── services/        # Axios API client with token interceptor
│   │   ├── test/            # Vitest unit test suites
│   │   ├── App.jsx          # Protected route table
│   │   ├── index.css        # Tailwind base and theme tokens
│   │   └── main.jsx         # React 18 entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── ml/
│   ├── datasets/            # Curated email spam & security corpus and generator
│   ├── models/              # Serialized joblib model & model_metrics.json
│   ├── train_model.py       # Training pipeline with TF-IDF and cross-validation
│   └── evaluate_model.py    # Evaluation and smoke test script
│
├── docs/
│   ├── WINDOWS_11_SETUP.md  # Detailed PowerShell command guide
│   ├── GOOGLE_CLOUD_SETUP.md# Google Cloud OAuth & Gmail API setup guide
│   └── ARCHITECTURE.md      # Security & system architecture document
│
├── .gitignore
└── README.md
```

---

## 🔒 Security Best Practices

1. **No Plaintext Passwords**: Password hashing uses bcrypt with 12 salt rounds.
2. **Encrypted Tokens**: OAuth refresh tokens are encrypted at rest using AES-128 Fernet.
3. **Safe Plain-Text URLs**: Links extracted from emails are rendered strictly as safe non-clickable text to prevent drive-by malware execution.
4. **No Raw HTML Execution**: Email snippets and bodies are sanitized as plain text.
5. **Read-Only Scope**: DeteCxa never requests modify, send, or delete permissions for Gmail.

---

## 📄 License
This project is licensed under the MIT License.

# DeteCxa
DeteCxa – Modern Web Application
