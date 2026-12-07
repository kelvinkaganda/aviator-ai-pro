# AVIATOR AI PRO

A mobile-friendly, browser-based historical multiplier analyzer.

## What it does
- Accepts PNG, JPG and WEBP screenshots.
- Uses Tesseract.js OCR in the browser to suggest multiplier values.
- Lets the user review and edit extracted values.
- Calculates sample mean, median, maximum, observed range frequencies and CSV export.
- Displays a multiplier distribution chart.
- Can be installed as a basic PWA on supported browsers.

## Important limitations
This is a historical data analyzer, **not a reliable next-round predictor**. Aviator outcomes are designed to be unpredictable. Past multipliers, streaks and patterns do not establish a dependable advantage on the next round. No accuracy percentage is promised. The OCR can misread screenshots, so always verify extracted values.

The application does not connect to the Aviator game, access hidden game data, or place bets. Its percentages describe the uploaded sample only.

## Run locally
Open `index.html` in a modern browser. OCR and charts load from public CDNs, so an internet connection is needed for those libraries.

## Publish with GitHub Pages (Android-friendly)
1. Create a GitHub repository named `aviator-ai-pro`.
2. Upload all files in this folder to the repository root (not the ZIP file itself).
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then Save.
6. Wait for GitHub Pages to publish. Open the URL shown in Settings → Pages.

## Privacy
Screenshot processing is performed in the browser by the OCR library. This project does not include an application server or upload screenshots to a developer-owned backend. External CDN scripts are loaded to provide OCR, charts and fonts.
