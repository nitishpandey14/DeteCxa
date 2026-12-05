# DeteCxa - Google Cloud & Gmail API Configuration

This document provides step-by-step instructions for configuring Google Cloud Platform (GCP) credentials for DeteCxa.

---

## 1. Creating a Google Cloud Project

1. Log in to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown in the top navigation bar and select **New Project**.
3. Name the project **DeteCxa** and click **Create**.
4. Select the newly created project.

---

## 2. Enabling the Gmail API

1. In the Google Cloud Console, navigate to **APIs & Services > Library**.
2. In the search bar, type `Gmail API` and select it from the results.
3. Click the blue **Enable** button.

---

## 3. Configuring the OAuth Consent Screen

1. Go to **APIs & Services > OAuth consent screen**.
2. Select **External** user type (or **Internal** if using a Google Workspace organization), then click **Create**.
3. Fill in the required application information:
   - **App name**: `DeteCxa`
   - **User support email**: Your email address
   - **Developer contact information**: Your email address
4. Click **Save and Continue**.
5. Under **Scopes**, click **Add or Remove Scopes**:
   - Filter and select:
     - `https://www.googleapis.com/auth/gmail.readonly` (Minimum read-only mailbox access)
     - `https://www.googleapis.com/auth/userinfo.email` (To identify the connected mailbox address)
   - Click **Update** and then **Save and Continue**.
6. Under **Test Users**:
   - While your app publishing status is *Testing*, Google requires explicitly adding test users.
   - Click **Add Users** and enter your personal or testing Gmail address.
   - Click **Save and Continue**.

---

## 4. Creating OAuth 2.0 Client Credentials

1. Go to **APIs & Services > Credentials**.
2. Click **+ Create Credentials** at the top and select **OAuth client ID**.
3. Set **Application type** to `Web application`.
4. Set **Name** to `DeteCxa Web Client`.
5. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
6. Under **Authorized redirect URIs**, add:
   - `http://localhost:5173/gmail/callback`
   - `http://127.0.0.1:5000/api/gmail/callback` (optional direct callback)
7. Click **Create**.
8. A modal will display your **Client ID** and **Client Secret**. Copy both values.

---

## 5. Adding Credentials to DeteCxa

Open `backend/.env` in your editor and paste the copied credentials:

```dotenv
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5173/gmail/callback
```

Restart your backend server:
```powershell
backend\venv\Scripts\python.exe backend/run.py
```

---

## 6. Real-Time Synchronization Modes

DeteCxa supports two synchronization approaches:

### A. Local Development Polling (Default)
In local development, DeteCxa uses the Gmail History API with a persistent checkpoint (`historyId`).
- A background worker thread checks connected accounts periodically (default: every 60 seconds).
- You can also click the **Sync Gmail** button in the dashboard or integration page on-demand.
- To enable automatic background polling, set `ENABLE_BACKGROUND_POLLING=true` in `backend/.env`.

### B. Production Push Notifications (Google Cloud Pub/Sub)
For immediate push notifications in production:
1. Create a Google Cloud Pub/Sub Topic (e.g., `projects/your-project-id/topics/gmail-push-notifications`).
2. Grant publisher permissions to the Gmail API service account:
   - Member: `gmail-api-push@system.gserviceaccount.com`
   - Role: `Pub/Sub Publisher`
3. Configure a Pub/Sub push subscription targeting your HTTPS webhook URL:
   - Endpoint: `https://yourdomain.com/api/gmail/webhook?token=YOUR_PUBSUB_VERIFICATION_TOKEN`
4. When a user connects Gmail, DeteCxa calls `gmail.users().watch()` to subscribe the mailbox to your topic.
5. Google publishes real-time change events directly to the DeteCxa webhook endpoint.

---

## 7. Security & Token Storage Best Practices

- **Zero Plaintext Credentials**: DeteCxa encrypts all Google OAuth refresh tokens using AES-128 Fernet before saving them to the database.
- **Read-Only Scope**: The platform never requests write, send, or delete permissions.
- **Revocation**: When a user disconnects their account, the stored credentials and sync checkpoints are immediately purged from the database.
