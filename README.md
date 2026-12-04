# SRV ToneLab — The Science Behind the Blues

An **unofficial** open-source research and music-technology platform inspired by Stevie Ray Vaughan. Built with Next.js, FastAPI, Python, and Web Audio.

## Live website

**Website:** [https://srv-tonelab.vercel.app](https://srv-tonelab.vercel.app)  
**Source code:** [https://github.com/vikas56655/srv-tonelab](https://github.com/vikas56655/srv-tonelab)

The production frontend is hosted on Vercel under the `srv-tonelab` project; the audio-analysis API is a separate Vercel service. The correct v0.4 frontend was restored through a direct deployment on November 29, 2026. A reliability patch was prepared on November 30, 2026.

**Deployment configuration note:** The frontend Vercel project has also received automatic Git deployments from the unrelated `warehouseops-ai` repository. That Git connection must be corrected to point to `vikas56655/srv-tonelab` to prevent future overwrites. See [free-plan recovery and verification steps](docs/DEPLOYMENT_AND_QA.md). Until it is fixed, a successful Vercel deployment does not guarantee that the public URL continues showing the SRV ToneLab code.

## Current product (v0.4) and evaluation tooling

- **Audio Laboratory**: Analyze a short PCM WAV, or an original generated demo. Visualizes amplitude envelope, FFT frequency spectrum, RMS, spectral centroid, rolloff and approximate monophonic pitch.
- **Guitar Intelligence v0.2**: Time-resolved estimated pitch, interactive time scrubber, log-frequency spectrogram, and spectral-flux onset candidates (experimental baseline; not validated bend/vibrato classification).
- **Guitar Technique Analyzer v0.3**: Experimental conservative candidate detection for sustained notes, pitch slides or bends, and vibrato-like modulation, with a clickable event timeline. Read [detection methods](docs/TECHNIQUES.md). No trained/validated musical-gesture model is claimed.
- **Annotation Studio v0.4**: Browser-local WAV playback, zoomable waveform selection, editable human technique intervals, model-to-reference temporal IoU evaluation, JSON/CSV imports and exports. [Studio guide](docs/ANNOTATION_STUDIO.md).
- **Tone Explorer**: Browser-based, synthetic guitar-like pluck with interactive drive, brightness and sustain.
- **Discography**: Introductory selection of SRV recordings with outbound MusicBrainz lookups.
- **Blues Influence Map**: Illustrative artist connections, not yet backed by historical citations.
- **API and CI**: FastAPI endpoints, basic tests and GitHub Actions workflow.

- **v0.4 offline validation tooling:** Label manifest schema and local offline evaluator for precision, recall and event-level F1. [Real guitar validation protocol](docs/REAL_GUITAR_VALIDATION.md). No labeled real-guitar results have been collected or claimed.

**Research status:** Validated bend/vibrato classifiers, advanced neural models, source-backed music history, audio embeddings, and recommendations are roadmap items, *not* validated features of v0.4.

## Reliability and deployment status

- **Current source of truth:** this repository, not `warehouseops-ai`.
- **Fixed in source:** cross-recording annotation imports are rejected, audio playback is paused when replacing the WAV, and the upload-limit error now reports 12 MB correctly.
- **Automated checks:** six Node.js/TypeScript annotation contract tests passed in the 2026-11-30 Vercel build. That deployment also compiled successfully and passed TypeScript validation. On 2026-12-04 all 18 Python API tests passed on a clean install, the synthetic pitch benchmark ran successfully, and the GitHub Actions run for both the API and web jobs passed. This required pinning `opentelemetry-api<1.46` in `services/api/requirements.txt`, because newer FastAPI releases crash with opentelemetry-api 1.46.
- **Still pending:** owner must reconnect the Vercel frontend project to the correct GitHub repository; interactive browser testing and independently labeled real-guitar validation are not yet completed. See [deployment and QA guide](docs/DEPLOYMENT_AND_QA.md).

## Run locally

Requirements: Node.js 22+, Python 3.12+.

Start the API:

```bash
cd services/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
```

Start the frontend in a second terminal:

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000 and try **Launch audio demo**. API health: http://localhost:8000/health.

The browser talks to Next.js same-origin `/api/*` routes; the Next.js server proxies requests to `API_ORIGIN` (defaults to `http://localhost:8000`). This avoids requiring browser CORS configuration.

## Deployment

The live v0.4 proof of concept uses two Vercel Hobby deployments: a Next.js frontend and a Python FastAPI backend. It was deployed directly using Vercel tools; **the automatic GitHub source connection needs correcting**, as explained above.

The [render.yaml](render.yaml) Blueprint also declares two **free-plan** Render web services in Frankfurt, but applying the Blueprint was blocked by Render account billing verification:
- `srv-tonelab-api`: Python FastAPI backend
- `srv-tonelab-web`: Next.js frontend; `API_ORIGIN` points to the backend

Deploy from GitHub using Render Blueprints. Free services may sleep when idle and may have cold starts. Confirm any billing requirements in your account before applying.

## Test

```bash
cd services/api
pip install -r requirements-dev.txt
pytest -q

cd ../../apps/web
npm install
npm run typecheck
npm run test:annotation
npm run build
```

## Data and rights

The pitch curve and v0.3 technique cues are exploratory signal-processing estimates. A monophonic sine wave is a controlled test signal; guitar bends, vibrato and polyphonic pitch tracking remain unvalidated on real audio.

No copyrighted Stevie Ray Vaughan recordings, official artwork or music files are bundled. The audio demo is mathematically generated and is **not an SRV recording or tone model**. Users should upload only material they have rights to analyze. Upload files are processed in memory; uploads are not intentionally saved. The public MVP does not yet provide robust per-user abuse rate limiting, so limit access/use until production protections are added.

This project is not affiliated with or endorsed by Stevie Ray Vaughan's estate.

Roadmap: [docs/ROADMAP.md](docs/ROADMAP.md).
