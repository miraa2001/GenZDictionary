# A Very Gen Z Christmas

A personal Christmas 2026 gift from Rahaf & Mira to their favorite boss at YOUMNA. A fully static, responsive React + TypeScript dictionary: **165 bilingual entries in nine chapters**, including all 16 requested emoji. This is an unofficial employee gift, not a commercial YOUMNA product.

## Run locally

Requires Node.js 22.12+ (or a supported newer version) and npm.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. On Windows PowerShell with restricted script execution, use `npm.cmd` instead of `npm`; no execution-policy changes are needed. If your npm cache is restricted, append `--cache .npm-cache` to install/ci commands.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The production site is in `dist/`. Serve that folder over HTTP; opening `index.html` directly with `file://` is not supported.

## Features

- Animated gift opening and the complete personal dedication; revisit the cover or resume reading.
- Book mode: one word per page, pronunciation where supplied, type, definition, Palestinian colloquial Arabic, use, example, note, warnings, category, position, progress, previous/next, arrow keys and horizontal swipe. Focus in controls preserves their normal keyboard behavior.
- Three distinct tabs: Chapters (expandable chapter lists), Search (English/Arabic/alias/category search), and Book Mode. No duplicate chapter filters. Reading selection and the preferred tab are saved.
- Local bookmarks, random word, deterministic local-calendar word of the day.
- Seventeen predefined corporate phrase translations; no AI service.
- Ten-question exam with immediate feedback, saved progress, four score tiers, retry, personalized print certificate and closing message. Certificates celebrate completion at any score.
- Accessible mobile menu, RTL Arabic, reduced motion, visible focus, semantic controls and print styling.

Local storage is browser-specific. Clearing site data removes progress and favorites. Blocked or corrupt storage falls back safely; a notice appears if reading/bookmark saves fail. No accounts, analytics, backend, database, API keys, or private company information.

## Project structure and editing

```text
src/
  components/    Shared entry content and original SVG decorations
  pages/         Cover/dedication, dictionary, translator, favorites, exam
  data/          dictionary.ts, categories.ts, corporateTranslations.ts, quiz.ts
  hooks/         Typed resilient storage hook
  styles/        Global responsive styles and print layout
  types/         DictionaryEntry and mode types
  utils/         Search, local-date selection, storage
tests/           Content completeness, search, quiz and storage tests
e2e/             Desktop/mobile browser flow tests
.github/workflows/deploy.yml
```

Edit vocabulary in `src/data/dictionary.ts`. The compact source rows are `word | English definition | Arabic meaning | usage context | example | editor note | optional warning`. Use no literal `|` inside a field. IDs use category and row position, so **append new rows within a category and do not reorder existing source rows** if you want existing bookmarks to remain stable. Explore sorts entries at render time. Exported objects all satisfy `DictionaryEntry`; all views use the same array. Optional pronunciations and aliases are in their dedicated maps. Ordinary word pronunciations use IPA; emojis and ambiguous initialisms intentionally have no invented pronunciations. Counts and reading progress derive from the array. If vocabulary changes, update the independent requested-content regression list in `tests/dictionary.test.ts` and review quiz distractors.

Edit category names/descriptions in `src/data/categories.ts`, translation pairs in `src/data/corporateTranslations.ts`, and quiz words/distractors in `src/data/quiz.ts`. Changing quiz content should also change its storage key in `Exam.tsx`, so old answers are not applied to a different exam. Edit the dedication and gift cover in `src/pages/Cover.tsx`; edit certificate/closing copy in `src/pages/Exam.tsx`. Colors are the `--lime`, `--dark`, and `--white` tokens at the start of `src/styles/global.css`: `#dfff1a`, `#24231e`, `#ffffff`.

The visual direction follows the public YOUMNA site's Inter typography and sparse hierarchy, with Noto Sans Arabic for Arabic; this is not a pixel copy of the brand site. Both variable fonts are bundled locally through Fontsource, with system fallbacks and no third-party font requests. All ornaments are original inline SVG; no stock assets or animation libraries. Rollup uses its official WebAssembly distribution to support Windows application-control environments; native esbuild still needs permission to execute in managed sandboxes.

## GitHub Pages — exact setup

1. Create a GitHub repository, suggested name **a-very-gen-z-christmas**. Choose public visibility if using free GitHub Pages. Review all gift text first: a public repository and Pages site can be read by anyone. Private repository hosting depends on your GitHub plan; do not assume the published site is private.
2. Upload this project, including `package-lock.json` and `.github/workflows/deploy.yml`, to its `main` branch. Exclude `node_modules`, caches and build artifacts. If using Git locally in this initially empty folder:

   ```sh
   git init
   git add .
   git commit -m "Build Christmas dictionary gift"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/a-very-gen-z-christmas.git
   git push -u origin main
   ```

3. On GitHub, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. Enable Actions for the repository if prompted.
4. Open **Actions → Deploy dictionary to GitHub Pages → Run workflow → main → Run workflow**. Every subsequent push to `main` also deploys.
5. The workflow runs `npm ci`, type checking, content/unit tests and a production build, then uses official GitHub Pages actions to upload `dist` and deploy it. If your environment requires approval, approve the `github-pages` deployment in GitHub.
6. Open the URL reported by the deployment, normally `https://YOUR-USERNAME.github.io/a-very-gen-z-christmas/`.
7. Verify the gift, then directly open and refresh `https://YOUR-USERNAME.github.io/a-very-gen-z-christmas/#/dictionary`. HashRouter avoids server-side route rewrites; Vite `base: './'` keeps assets relative and works for any repository name or root domain. Keep the trailing slash before `#`.

No GitHub repository is created or published by merely building locally. No secrets are required. Deployment permissions are `contents: read`, `pages: write`, `id-token: write`, with a single Pages concurrency group.

## Browser verification

```sh
npx playwright install chromium webkit
npx playwright test
```

The Playwright configuration builds on the existing `dist` output: run `npm run build` first. It launches the production preview and checks desktop/mobile gift, reading persistence, bilingual search, mode selection, bookmarks, random words, keyboard/swipe, translator, quiz refresh, certificate print styling, malformed/blocked storage and long-text overflow. Screenshots are written to `test-results/`.

For a restricted Windows workspace, set `$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.browser-cache"` before installing and running Chromium. This keeps browser binaries inside the project. Browser automation uses synthetic swipe events; a real-device touch review remains useful.

If downloaded browsers are blocked by application control, run against installed Chrome with `$env:PLAYWRIGHT_CHANNEL='chrome'` before `npx.cmd playwright test`. Tests also serve the production output beneath `/a-very-gen-z-christmas/` to verify real repository-subpath asset requests and refreshed hash routes, plus reduced-motion skip navigation and 320/768/1024px overflow checks.

## Editorial decisions

The vocabulary mixes established slang, memes, ordinary phrases and psychological concepts; it does not imply Gen Z invented all of them. Niche usage, profanity, insults and professional unsuitability are noted individually. Emoji meanings are contextual, not rules. Palestinian Arabic is intentionally conversational. Delusionship stays in the requested corporate chapter despite being dating slang. The requested Unc entry explains the label without applying it to the recipient; the gift contains no recipient-age jokes. A final native-speaker review is welcome for personal dialect preferences.
