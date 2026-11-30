# Deployment & recovery guide

Last audited: 2026-11-30.

## Current architecture

| Component | Vercel project | Production address | Source |
|---|---|---|---|
| Next.js frontend | `srv-tonelab` | https://srv-tonelab.vercel.app | `apps/web` |
| FastAPI backend | `srv-tonelab-api` | https://srv-tonelab-api.vercel.app | `services/api` |

GitHub source of truth: https://github.com/vikas56655/srv-tonelab.

The frontend uses a Next.js proxy at `/api/[...path]`; it must have the `API_ORIGIN` environment variable set to the HTTPS origin of the API (not including `/api`). The 2026-11-30 Vercel project inspection confirmed this environment variable **exists**, but did not independently verify its value or a complete live analysis round trip.

## Critical: wrong Git repository linked to the frontend

On 2026-11-29, a production deployment of the **frontend project** reported GitHub metadata identifying the unrelated repository `vikas56655/warehouseops-ai`. That deployment replaced the SRV ToneLab website at the same domain.

On 2026-11-29 the correct v0.4 SRV frontend was restored with a direct Vercel deployment; the latest deployment observed on 2026-11-30 was READY, but **the underlying Git repository association has not been corrected**.

**Required owner action in the Vercel dashboard (Hobby/free plan):**

1. Open Vercel → project **srv-tonelab** → **Settings** → **Git**.
2. Confirm whether the linked repository is **vikas56655/warehouseops-ai**. If it is, disconnect it from this project; do not delete the WarehouseOps repository or its own Vercel deployment.
3. Connect **vikas56655/srv-tonelab** to **srv-tonelab**.
4. Under **Settings → Build and Deployment**, set the project's root directory to **apps/web** and framework to **Next.js** (Node.js 22.x compatible with package requirements).
5. Under **Settings → Environment Variables**, confirm `API_ORIGIN` points to the correct backend origin for Production (and Preview/Development if those environments are used). Never expose private keys in screenshots or Git commits.
6. Trigger a deployment of `srv-tonelab`'s **main** branch.
7. Verify the newest production deployment's Git metadata shows **srv-tonelab**, the correct commit SHA, and `READY`.
8. Open https://srv-tonelab.vercel.app and verify the **SRV ToneLab** heading, **Annotation Studio** navigation, and a successful **Launch audio demo** request.

The Vercel API connector available to this project can update build settings but does not expose a safe direct action for changing an existing project's Git repository link. An alternative attempt to enforce **deployment policy restrictions** failed with Vercel HTTP **403 `pro_plan_required`** on 2026-11-30. **No Pro upgrade is required for the manual Git-link correction above.**

Do not treat direct deployments as a durable fix for this issue; a later commit to a wrongly connected repository can overwrite the frontend again.

## CI, build and test commands

GitHub Actions `.github/workflows/ci.yml` contains Python API tests plus a synthetic signal benchmark, TypeScript checking, annotation unit tests and the Next.js production build.

Run from repository root:

```bash
python -m pip install -r services/api/requirements-dev.txt
PYTHONPATH=services/api pytest -q services/api/tests
PYTHONPATH=services/api python -m benchmarks.evaluate

cd apps/web
npm install
npm run typecheck
npm run test:annotation
npm run build
```

These tests verify logic and build integrity, **not all browser interactions or generalization to real guitar recordings**.

## Release smoke test

Perform these checks in a real browser after the Git link is corrected and the deployment is ready:

1. Landing page renders SRV ToneLab, not WarehouseOps AI; sidebar includes **Annotation Studio**.
2. **Launch audio demo** returns nonempty waveform, frequency spectrum and time-resolved pitch; note any error instead of assuming success.
3. Audio Laboratory rejects invalid formats and handles a short authorized 16-bit PCM WAV.
4. Annotation Studio loads WAV, plays and pauses, seeks, zooms, selects an interval, adds/edits/deletes an annotation.
5. Export JSON and CSV; reload a matching WAV, import JSON and verify labels restore correctly.
6. Import a manifest for **another filename**: confirm an explicit mismatch error.
7. Run model comparison: verify response and handling of missing predictions or unreachable API. Undefined metrics must display `—`, not fabricated accuracy.
8. Check small-screen layout, keyboard focus, and errors without a crash.

**Status on 2026-11-30:** the reliability patch was deployed to production as Vercel deployment `dpl_Cbt65hh8uBEi6k9HPxSxTAgU6rej`, reported **READY** with alias `srv-tonelab.vercel.app`. Its build logs show all **six annotation contract tests passed**, successful Next.js compilation, TypeScript checking, and completion of the production build. However, a full interactive browser test and live frontend-to-backend audio-analysis round trip could not be independently completed with the available access. Those smoke checks and the Git connection repair remain **pending**.

## Data ownership and safety

Upload only recordings you are authorized to analyze. Human annotations live in browser memory until exported; no browser auto-save is provided. If model comparison is requested, a compact processed WAV is sent to the backend for analysis. No copyrighted commercial audio is bundled.
