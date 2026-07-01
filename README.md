# Job Mailer AI 🚀
### Automated Recruiter Outreach & Personalization Platform

Job Mailer AI is a self-hosted, full-stack SaaS application designed to streamline and automate personalized job applications. By linking directly to your personal Gmail account via secure Google OAuth 2.0, the platform allows you to upload recruiter contact lists, design dynamic templated messages, and dispatch highly tailored outreach emails with human-like staggered pacing to maximize deliverability and avoid spam filters.

---

## 🌟 Key Features

*   **Secure Google OAuth 2.0 Integration**: Send emails directly from your personal Gmail account. Tokens are fully encrypted at rest using AES-256-GCM.
*   **Recruiter CRM**: Manage targets individually or upload CSV contact sheets (`Name`, `Company`, `Email`, `Position`) in bulk.
*   **Dynamic Variable Substitution**: Automatically substitute custom variables like `{{name}}`, `{{company}}`, and `{{position}}` in templates for hyper-personalized outreach.
*   **Smart HTML Email Formatting**: Automatically formats plain text newlines into modern HTML paragraphs and line breaks for professional look-and-feel inside email clients.
*   **Resume Vault**: Store custom PDF resumes and attach them selectively to different campaigns.
*   **Staggered Mailing Queue**: Configure safety delays (e.g., 5-60 seconds) between dispatches to mimic realistic human behavior.
*   **Real-time Delivery Telemetry**: Sleek glassmorphic dashboard tracking sent, pending, and failed deliveries with audit trails and single-click retries.

---

## 🛠 Tech Stack

*   **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query (v5), React Router DOM (v7), Lucide Icons, and Glassmorphic Theme System.
*   **Backend**: NestJS, TypeORM, Passport.js (Google OAuth2.0 & JWT), PostgreSQL database connector, cookie-parser, and Nodemailer/MailComposer.

---

## 📂 Project Structure

```
job-mailer/
├── client/          # React frontend (Vite)
│   ├── src/
│   │   ├── components/  # Layouts and shared UI controls (Button, Badge, Card, etc.)
│   │   ├── pages/       # Dashboard, Compose, CRM, Templates, Resumes, History
│   │   └── types/       # Global TypeScript declarations
│   └── index.html
├── server/          # NestJS backend API
│   ├── src/
│   │   ├── auth/        # Google OAuth callback handlers & JWT strategies
│   │   ├── recruiters/  # Contact management and CSV parser
│   │   ├── emails/      # Mailing campaigns and pacing queues
│   │   ├── gmail/       # Gmail API bridge and token-rotation utilities
│   │   └── common/      # Global exceptions, filters, and AES encryption helpers
│   └── .env
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+)
*   [PostgreSQL](https://www.postgresql.org/) database server running locally
*   A **Google Developer Console** project with **OAuth 2.0 credentials** enabled:
    *   **Authorized redirect URI**: `http://localhost:3000/api/auth/google/callback`
    *   **OAuth Scopes**: `email`, `profile`, `https://www.googleapis.com/auth/gmail.send`

---

### Backend Configuration (`server/.env`)

Create a `.env` file in the `server/` directory using the following template:

```env
# Server Port Configuration
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database Connection
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=job_mailer

# Google Developer Console Credentials
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Security & Secrets
JWT_SECRET=use_a_secure_random_64_character_string_for_jwt
JWT_EXPIRATION=7d
ENCRYPTION_KEY=your_aes_32_byte_hex_key_here  # Must be exactly 64 hex characters
```

> 💡 **Tip:** Generate a secure 32-byte encryption key for `ENCRYPTION_KEY` using Node.js:
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

### Step-by-Step Launch Instructions

1.  **Configure Database**: Ensure your PostgreSQL server is active and that a database named `job_mailer` exists.
2.  **Start Backend API**:
    ```bash
    cd server
    npm install
    npm run start:dev
    ```
3.  **Start Frontend Dev Server**:
    ```bash
    cd client
    npm install
    npm run dev
    ```
4.  **Access the Application**: Open your browser and navigate to **`http://localhost:5173`**.

---

## 🔒 Security Architecture

*   **HttpOnly Cookies**: The JWT session token is stored in an encrypted `httpOnly` secure cookie, mitigating Cross-Site Scripting (XSS) token theft.
*   **At-Rest Token Encryption**: Access and Refresh tokens obtained from Google OAuth are never stored in plain text in the database. They are encrypted before storage using **AES-256-GCM** with a hardware/env-level `ENCRYPTION_KEY` and decrypted on-the-fly when sending emails.
*   **Automatic Token Rotation**: If the Google access token expires, the backend automatically intercepts the failure, rotates the token using the refresh token, encrypts the new credential, and updates the database transparently.
