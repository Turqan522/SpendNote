# SpendNote accounts

## GitHub Pages

The public web settings in `auth-config.json` identify the SpendNote Firebase project. Use a Firebase-only browser key. Keep all admin credentials and mail credentials out of the repository. Email/Password must be enabled. Authorize `turqan522.github.io` for the return link. When forking, set up your own project, adjust the reset continuation URL in the profiles source and rebuild the inline script. See [Firebase REST](https://firebase.google.com/docs/reference/rest/auth) and [API key restrictions](https://firebase.google.com/docs/projects/api-keys).

Sign-up requests VERIFY_EMAIL. An unverified user can sign in to request another message. The dashboard switches to the UID-scoped local budget only after the provider confirms emailVerified. The short-lived ID token is rechecked on reload and held only in sessionStorage. Passwords and refresh tokens are never persisted by the app. Sign-out clears the tab session. Firebase verification gates this UI, it does not encrypt localStorage, protect data from other scripts sharing the origin, or sync records. Keep this in mind on shared devices. Any future server must verify tokens and enforce authorization independently.

The device profile uses an independent password-derived AES-GCM key in memory. Each save writes an encrypted snapshot to this browser. There is no email or recovery for this mode. Clearing site data removes the budget. Export backups before changing browsers. Plain JSON and CSV exports are readable, including when exported from an unlocked profile.

The runtime is inline in index.html. The paths dev/auth.js, dev/profiles.js (inserted before authTrigger), dev/start.js and dev/focus.css mirror the changes. Run `python tests/test_firebase.py` with Playwright for synthetic email flows, including rejected mail, verification, session restore, and logout. No real mail is sent by the test suite.

## Optional self-hosted service

Serving the full app on the FastAPI host selects same-origin sessions and six-digit email codes instead of the Firebase link flow.

## Configuration

Python 3.12: install with

    python -m pip install -r requirements-sync.txt

Generate a private server secret:

    python -c "import secrets; print(secrets.token_urlsafe(48))"

Set private hosting environment variables. Keep the database on a durable private volume.

    SPENDNOTE_AUTH_ORIGIN=https://YOUR-HTTPS-HOST
    SPENDNOTE_AUTH_SECRET=<generated-secret>
    SPENDNOTE_AUTH_DB=/data/spendnote-auth.sqlite3
    SPENDNOTE_SMTP_HOST=smtp.gmail.com
    SPENDNOTE_SMTP_PORT=465
    SPENDNOTE_SMTP_TLS=implicit
    SPENDNOTE_SMTP_USER=<dedicated-sender-email>
    SPENDNOTE_SMTP_FROM=<dedicated-sender-email>
    SPENDNOTE_SMTP_PASSWORD=<provider-app-password-or-smtp-credential>

Gmail recipients can receive mail from any legitimate SMTP provider. Gmail as sender may require an eligible account with two-step verification and an app password; availability depends on the account's security policies. A transactional email service is another option. Never use your normal Gmail password or share SMTP credentials in chat or GitHub. Actual delivery and spam placement need to be verified.

Start behind HTTPS:

    uvicorn services.auth_server:app --host 0.0.0.0 --port 8000

Use one process initially. Configure TLS and trusted proxy headers on the hosting platform. Match the exact public origin. Never expose the database or environment file. Dockerfile.auth is provided; mount /data persistently. For local development only, set SPENDNOTE_AUTH_LOCAL_DEV=1 and SPENDNOTE_AUTH_ORIGIN=http://127.0.0.1:8000. SMTP still requires configuration except in tests.

## Flow and limitations

Registration uses email and a minimum 8-character password (no composition rules; longer passphrases are recommended). A six-digit code expires after ten minutes; five attempts per challenge and a 60-second resend interval apply. Verification creates an account. Subsequent login uses the email and password. Optional Stay signed in uses a 30-day cookie; otherwise sessions expire within 12 hours and use a session cookie. Browser password managers may save credentials at user discretion. The app never persists plaintext passwords.

Passwords use salted scrypt hashes. OTP and token verifiers are keyed hashes. Production cookies are Secure and HttpOnly. Same-origin checks, persistent throttling and expiry are enforced. Authenticated HTML is not cached by the service worker. The legacy encrypted-sync service remains separate. Financial records remain in account-scoped, unencrypted browser localStorage, not cloud storage. Logout restores separate guest records. This is not a security boundary against access to local device storage or injected scripts. Transfer budgets explicitly using backup/export. Password reset, account deletion, production abuse monitoring, security audit, and real mail delivery verification are not included.

## Verification

The deployed host exposes /healthz, including email_configured. This indicates configuration presence and format only, not a successful test delivery. This endpoint applies to the FastAPI deployment only.

Run tests/test_auth.py and tests/test_auth_browser.py (mocked email). Before public launch, verify real email delivery to an inbox you control, HTTPS cookie flags, password manager behavior, mobile layout, different accounts and database persistence. 
