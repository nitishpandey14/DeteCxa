# DeteCxa - Windows 11 Complete Setup Guide

This guide provides step-by-step PowerShell instructions to set up, configure, train, test, and run **DeteCxa** on Windows 11.

---

## 1. Prerequisites Check

Open **PowerShell** as your regular user and verify that Node.js and Python are installed:

```powershell
# Check Python launcher version (Python 3.11+ recommended)
py --version

# Check Node.js and npm versions (Node 18+ recommended)
node --version
npm.cmd --version
```

> **Note on PowerShell Script Execution Policy**: If PowerShell warns about script execution (`npm.ps1 cannot be loaded`), either run `npm.cmd` directly or enable local script execution in PowerShell:
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```

---

## 2. Python Virtual Environment Setup

Navigate to the project root directory:

```powershell
cd "a:\Project\DeteCxa"
```

Create and activate the virtual environment in `backend/venv`:

```powershell
# Create venv using Python launcher
py -m venv backend/venv

# Upgrade pip
backend\venv\Scripts\python.exe -m pip install --upgrade pip

# Install all backend requirements
backend\venv\Scripts\pip.exe install -r backend/requirements.txt
```

---

## 3. Environment Variables Configuration

The backend requires a `.env` file configured in `backend/.env`. A ready-to-use template is provided in `backend/.env.example`.

Copy or verify `backend/.env`:

```powershell
Copy-Item backend\.env.example backend\.env
```

Key variables inside `backend/.env`:
- `SECRET_KEY`: Random string for Flask sessions.
- `JWT_SECRET_KEY`: Secret used for signing JWT authentication tokens.
- `DATABASE_URL`: `sqlite:///mailsentra.db` for local SQLite development.
- `ENCRYPTION_KEY`: Fernet base64 key used to encrypt stored Google OAuth refresh tokens.
- `GOOGLE_CLIENT_ID`: (Optional for manual testing, required for Gmail sync) Google Cloud OAuth Client ID.
- `GOOGLE_CLIENT_SECRET`: (Optional for manual testing) Google Cloud OAuth Client Secret.
- `GOOGLE_REDIRECT_URI`: `http://localhost:5173/gmail/callback`

---

## 4. Machine Learning Model Training

DeteCxa includes a dataset and an automated training pipeline using Scikit-learn (TF-IDF vectorization and Logistic Regression):

```powershell
# 1. Generate the benchmark dataset
py ml/datasets/generate_dataset.py

# 2. Train the model and calculate evaluation metrics
backend\venv\Scripts\python.exe ml/train_model.py

# 3. Evaluate the model performance on test samples
backend\venv\Scripts\python.exe ml/evaluate_model.py
```

This generates `spam_classifier.joblib` and `model_metrics.json` inside `backend/app/ml/models/`.

---

## 5. Frontend Dependencies & Build

Install frontend npm packages and verify the build:

```powershell
cd "a:\Project\DeteCxa\frontend"

# Install frontend packages
npm.cmd install

# Verify production build compilation
npm.cmd run build
```

---

## 6. Running Automated Tests

Run both backend and frontend test suites to verify system integrity:

### Backend Pytest Suite:
From the project root:
```powershell
backend\venv\Scripts\pytest.exe backend/tests -v
```
*(All 15 unit and integration tests will execute and pass)*

### Frontend Vitest Suite:
From the `frontend` folder:
```powershell
cd "a:\Project\DeteCxa\frontend"
npm.cmd test
```
*(All component tests will execute and pass)*

---

## 7. Launching the Application Locally

You will run two terminal windows: one for the Flask backend API and one for the Vite frontend server.

### Terminal 1: Backend Flask Server (Port 5000)
```powershell
cd "a:\Project\DeteCxa"
backend\venv\Scripts\python.exe backend/run.py
```
Output:
```
 * Running on http://127.0.0.1:5000
 * Application ready for requests
```

### Terminal 2: Frontend Vite Development Server (Port 5173)
```powershell
cd "a:\Project\DeteCxa\frontend"
npm.cmd run dev
```
Output:
```
  VITE v5.4.x  ready in 420 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open your browser to: **http://localhost:5173**

---

## 8. First-Time Walkthrough in DeteCxa

1. Open `http://localhost:5173/register` and create an account.
2. Complete or skip the 5-step guided security onboarding modal.
3. Test the platform immediately using **Manual Email Check** (`/analyze`):
   - Click one of the test presets: **Load Phishing Sample**, **Load Promo Sample**, or **Load Safe Sample**.
   - Click **Run AI Security Analysis**.
   - View explainable security signals, AI confidence estimate, and safe extracted URLs.
   - The result is automatically recorded in your **All Emails** archive and **Detection History**.
4. Visit **Model Performance** (`/model-performance`) to view live trained ML metrics, confusion matrix, and pipeline details.
5. Visit **Gmail Integration** (`/gmail/connect`) when you wish to link live Google accounts.

---

## 9. Troubleshooting

- **Port 5000 is already in use**:
  Run `Get-NetTCPConnection -LocalPort 5000` to find the conflicting process, or set `PORT=5001` in `backend/.env` and adjust the proxy in `frontend/vite.config.js`.
- **CORS Errors**:
  Ensure the request arrives on `http://localhost:5173` or `http://127.0.0.1:5173`, matching the allowed origins in `backend/config.py`.
- **ModuleNotFoundError**:
  Ensure you are using `backend\venv\Scripts\python.exe` which contains all required dependencies.
