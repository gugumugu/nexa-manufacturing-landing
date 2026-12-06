# Deployment guide (Windows PowerShell)

## 1. Prepare and verify locally
Copy **your generated `package-lock.json`** into the project root (it was not in the files the assistant received).
```powershell
node -v
npm ci                       # must succeed using your lockfile
npm test                     # 6/6
npm run build
npm audit --omit=dev ; npm audit        # do NOT run `npm audit fix --force`
npm run preview              # http://localhost:4173
```
Manual checklist: no horizontal scroll at 320/390/768/1440; header Register, hero Register interest and Capabilities jump to
their sections; empty submit shows 4 errors; valid fictional data (Asha Test / asha@example.com / Sample Works / Quality
inspection) shows the confirmation; DevTools Network shows no request on submit; no console errors.

## 2. Automated QA, axe, Firefox (writes evidence into EVIDENCE/)
```powershell
npm i --no-save playwright axe-core        # does not modify package.json / lockfile
npx playwright install chromium firefox
node qa/run-qa.mjs dist EVIDENCE chromium
node qa/run-qa.mjs dist EVIDENCE firefox
node qa/axe-audit.mjs dist EVIDENCE chromium
node qa/axe-audit.mjs dist EVIDENCE firefox
```
(`npm ci` afterwards restores a clean node_modules. If a command fails, record it as FAILED/NOT EXECUTED — do not edit results.)

## 3. Lighthouse (required: mobile Performance strictly above 85)
With `npm run preview` running in another window:
```powershell
npx lighthouse http://localhost:4173 --form-factor=mobile --only-categories=performance --output=html --output=json --output-path=./EVIDENCE/Lighthouse-Mobile --chrome-flags="--headless=new"
```
Run 3 times, record the median from `Lighthouse-Mobile.report.json` (`categories.performance.score` x 100), keep the report, and
update TEST_RESULTS.txt T07. Optionally repeat against the live URL. If under 86, report it honestly and send me the report.

## 4. GitHub (your own account)
```powershell
git init
git add .
git status        # confirm: no node_modules, dist, INPUT_FILES, START_HERE.txt, SUBMISSION_CHECKLIST.txt, .env*; package-lock.json IS included
git commit -m "Nexa Manufacturing landing page"
git branch -M main
git remote add origin https://github.com/<your-account>/<repo>.git
git push -u origin main
```
Make the repo public or grant the reviewer access.

## 5. Vercel
Import the repo. Framework Vite, build `npm run build`, output `dist`, install `npm ci` (all in `vercel.json`). Deploy.
Security headers and noindex come from `vercel.json`.

## 6. Live verification
```powershell
curl.exe -I https://<your-vercel-url>      # expect content-security-policy, x-frame-options, x-robots-tag: noindex ...
```
Open the URL in a private window: run the manual checklist; confirm no console errors (including CSP violations). Open the GitHub
URL logged out: page loads, no node_modules/dist in the repo. Run Lighthouse on the live URL too.

## 7. Final submission
Fill URLs in `COMPLETION_NOTE.txt` and `SUBMISSION_TEXT.md`; update `TEST_RESULTS.txt` (T06–T08) with real results. Create ONE Drive
folder with COMPLETION_NOTE.txt, README.md, TEST_RESULTS.txt, EVIDENCE/ (Viewer access for the reviewer); submit the folder link before 07 Dec 2026.
