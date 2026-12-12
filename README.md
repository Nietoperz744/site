# Docs Wrapped

A Spotify Wrapped-style year in review for Google Docs.

## Run locally

```bash
npm install
npm run dev
```

## Current status

- A complete visual landing page and six-slide story experience.
- Demo mode with clearly illustrative sample data.
- Google OAuth token flow (browser-only; no client secret).
- Google Drive file discovery, Docs word counts, Drive revision metadata and Drive Activity API integration.
- Responsive layout and keyboard navigation through story slides.

## Connect a Google account

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Enable **Google Drive API**, **Google Docs API**, and **Google Drive Activity API**.
3. Configure the OAuth consent screen and add your account as a test user if the app is in testing.
4. Create an OAuth 2.0 **Web application** client ID.
5. Add your local origin (for example `http://localhost:5173`) to Authorized JavaScript origins.
6. Start the app and paste the client ID into the Connect Google dialog.

The app requests read-only scopes. Access tokens stay in memory and are not sent to a custom backend. The OAuth client ID is saved in local browser storage for convenience.

## Data accuracy notes

Google's revision history can merge edits and may omit older revisions. Drive Activity API results can also be incomplete depending on file permissions and visibility. Therefore, revision counts are API-visible revisions, not keystrokes or exact edit counts. Word counts are current document snapshots for up to 40 relevant Docs in this first prototype. Activity timestamps are not a reliable measure of time spent writing.

The demo data is fictional and is labelled as a demo in the app flow. No real Google data is fabricated.

## Stack

Vanilla JavaScript + Vite. No backend and no third-party analytics.

## Privacy

The app requests read-only access to Drive metadata, Drive Activity and Docs. It does not modify documents. Disconnecting/revoking app access can be done from your Google Account's third-party connections page.
