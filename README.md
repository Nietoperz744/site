# Docs Wrapped

A browser-first year in review for **Google Docs only**. It turns document metadata and locally analysed text into a recap of what you made, how you worked, and what kinds of things you wrote.

## Run locally

```bash
npm install
npm run dev
```

## Current features

- Google Docs discovery (not Sheets, Slides, or other Drive file types).
- New Docs, Docs touched, current word counts, and API-visible revision records.
- Monthly / weekday / hour activity patterns from Drive Activity.
- Most-revised Docs, longest current document, and older Docs that became active again.
- Writing-personality estimate based on activity patterns.
- Browser-side content classification: horror / dark fiction, fiction / storytelling, school essays, study notes, work / planning, and other / mixed.
- Eight-slide recap and copyable summary.
- Fictional demo mode, clearly labelled.

## Google account setup

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Enable **Google Drive API**, **Google Docs API**, and **Google Drive Activity API**.
3. Configure the OAuth consent screen and add your account as a test user if the app is in testing.
4. Create an OAuth 2.0 **Web application** client ID.
5. Add your local origin (for example `http://localhost:5173`) to Authorized JavaScript origins.
6. Start the app and paste the client ID into the Connect Google dialog.

The app requests read-only scopes. The OAuth client ID is saved in this browser for convenience. Access tokens and fetched document text remain in browser memory; there is no app backend and no third-party analytics.

## How content analysis works

The app reads the text of up to 100 Docs relevant to the selected year through the Google Docs API. A lightweight keyword-based classifier runs locally in the browser and assigns one best-fit category per document. It does not upload document text to a server. This is a rough signal, not an AI judgement: mixed documents, short documents, non-English text, and unusual writing styles may be misclassified. The category totals only include Docs whose contents were successfully read.

## Data accuracy notes

- Word counts are current snapshots, not historical word totals for the selected year.
- The first version samples up to 40 relevant Docs for content and revision analysis; Docs beyond that sample can still appear in the overall document count but do not contribute to sampled word totals, revision totals, or content categories.
- Google revision history can merge edits and may omit older revisions. Revision counts are API-visible revision records, not keystrokes or exact edit counts.
- Drive Activity results can be incomplete depending on permissions and visibility. Activity timestamps are not a reliable measure of time spent writing.
- “Comeback”, “left in the archive”, longest-running document, and writing personality are playful metadata-based heuristics, not objective measurements. Historical word growth and exact time spent writing cannot be reconstructed from these APIs.
- The demo data is fictional and labelled as demo data.

## Stack

Vanilla JavaScript + Vite. Browser-only Google API calls. No backend.

## Privacy

The app requests read-only access and never modifies Docs. To disconnect, revoke the app's access from your Google Account's third-party connections page.
