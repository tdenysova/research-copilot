# Research Copilot

Research Copilot is an AI assistant concept for helping researchers create better scientific database search strategies.

## Day 1 Scope

This first skeleton includes the Week 1 product surfaces:

- Landing / workflow overview
- Research topic input screen
- Concepts view
- Search Strategy page

## Day 2 Scope

The topic input now creates a local project and saves it in browser storage. The concepts and strategy pages render from that project state instead of static placeholder data.

The Day 2 frontend data contract is documented in `api-contract.md`.

## Day 3 Scope

The app now includes a dependency-free Node backend:

- `POST /projects` creates a project, extracts draft concepts, and generates a first Boolean strategy.
- `GET /projects/:id` returns a saved in-memory project.
- `GET /health` returns API health.
- The frontend calls the API when served through `server.mjs`.
- Opening `index.html` directly still works with the local fallback.

## Day 4 Scope

The backend now attempts OpenAI-powered concept extraction before falling back to the local keyword extractor.

- Set `OPENAI_API_KEY` to enable model extraction.
- Optionally set `OPENAI_MODEL`; the default is `gpt-5.5`.
- The project response includes an `extraction` object so the UI can show whether the result came from OpenAI or the fallback.

## Day 5 Scope

Strategy generation is now stronger and database-aware:

- PubMed output uses `[tiab]` text-word tags and first-pass MeSH scaffolding for known concepts.
- Scopus output uses `TITLE-ABS-KEY(...)`.
- PsycINFO output uses title/abstract field scaffolding.
- Strategy responses include included concept groups and review warnings.
- The OpenAI extraction prompt now asks for acronyms, spelling variants, broader terms, and scientific phrases without database syntax.

## Day 6 Scope

Strategy quality now has a repeatable local test gate:

- Added fixture tests for PubMed, Scopus, PsycINFO, and a hypertension/mobile-health topic.
- Added strategy metrics for group count, term count, field tags, and controlled vocabulary.
- Fallback concept groups are marked so generic inferred terms can trigger review warnings.
- Expanded keyword and MeSH mappings for older adults, hypertension, blood pressure, mobile health, pregnancy, and community settings.

## Day 7 Scope

The Week 1 slice is polished for handoff:

- Home page shows a compact completion snapshot for the current project.
- Strategy page supports copy and `.txt` download.
- Hash routes tolerate query-string cache busters.
- Backend returns a clear `400` for malformed JSON.
- UI copy now points users toward Week 2 editable concepts.

## Week 2 Day 1 Scope

Concepts are now editable in the browser:

- Remove incorrect terms from a concept group.
- Add new synonyms to each concept group.
- Save edits in the current browser project.
- Mark the strategy as needing regeneration after each edit.

## Week 2 Day 2 Scope

Strategy regeneration is now intentional:

- Concept edits mark the strategy as needing regeneration.
- The old query stays visible until the user clicks `Regenerate strategy`.
- The Concepts and Strategy pages both show a regeneration banner when edits are pending.
- Regenerated strategies are marked as `Regenerated Draft`.
- Strategy metrics and warnings update after regeneration.

## Week 2 Day 3 Scope

Projects now keep a lightweight version history:

- Initial project creation records an `Initial draft` entry.
- Adding or removing concept terms records a `Concept edit` entry.
- Regenerating the query records a `Regenerated strategy` entry.
- The Strategy page shows the recent history entries in the sidebar.
- History is stored in the current browser project.

## Week 2 Day 4 Scope

PubMed export is now available from the Strategy page:

- Preview a PubMed-specific query even when the current project database is not PubMed.
- Copy the PubMed query separately from the main strategy.
- Download a dedicated PubMed `.txt` export.
- PubMed export uses MeSH scaffolding where mapped plus `[tiab]` text-word terms.

## Week 2 Day 5 Scope

Scopus export is now available from the Strategy page:

- Preview a Scopus-specific query even when the current project database is not Scopus.
- Copy the Scopus query separately from the main strategy.
- Download a dedicated Scopus `.txt` export.
- Scopus export uses `TITLE-ABS-KEY(...)` syntax.

## Week 2 Day 6 Scope

Editing and export validation is clearer:

- Concept cards show term counts.
- Empty required concepts are highlighted.
- Fallback concept groups are marked for review.
- Concepts and Strategy pages show a review summary before export.
- Duplicate terms are ignored when adding synonyms.

## Week 2 Day 7 Scope

The Week 2 editable/exportable workflow is ready for handoff:

- Home and Strategy page copy now reflects the completed Week 2 workflow.
- The current project snapshot shows available PubMed and Scopus exports.
- Added `npm run verify` as the single local validation command.
- Added a regression test that checks PubMed and Scopus exports are generated from the same concept set.
- Verified the full Week 2 workflow with syntax checks and automated tests.

## Run Locally

Run the app and API together:

```bash
npm run dev
```

Then visit:

```text
http://localhost:8000
```

You can still open `index.html` directly for a static preview, but API calls require the Node server.

To run with OpenAI extraction:

```bash
OPENAI_API_KEY=sk-your-api-key npm run dev
```

Run validation:

```bash
npm run verify
```

## Week 3 Day 1 Scope

Search Quality Score foundations are now in place:

- Every generated strategy receives a transparent score from 0 to 100.
- The score measures core concept coverage, synonym depth, field tags, Boolean structure, and PubMed controlled vocabulary.
- Non-PubMed databases are not penalized for PubMed-specific controlled vocabulary.
- The Strategy page shows the overall rating and a points breakdown.
- Automated tests cover strong, incomplete, and non-PubMed strategies.

## Week 3 Day 2 Scope

The score now includes a detailed validation checklist:

- Every score rule now reports `Passed`, `Review`, or `Not needed`.
- Each rule explains what the system found in plain language.
- The checklist summarizes how many applicable checks passed.
- Researchers can jump directly from the checklist to edit their concepts.
- Automated tests cover passing, review, and non-applicable states.

## Week 3 Day 3 Scope

Controlled vocabulary assessment is now concept-aware:

- PubMed MeSH coverage is checked separately for Population, Intervention, and Outcome.
- The checklist shows mapped MeSH headings for each core concept.
- Concepts without a mapped heading are named for manual review.
- Controlled vocabulary points are awarded proportionally instead of using an all-or-nothing check.
- Other databases continue to mark the PubMed-specific rule as not needed.

## Week 3 Day 4 Scope

Boolean structure validation now checks four separate rules:

- Concept groups must be connected correctly with `AND`.
- Synonyms inside a concept group must use `OR`.
- Grouping parentheses must be balanced.
- Queries with more than 4 groups or 40 terms are flagged for complexity review.
- Boolean quality points are awarded according to the number of structural checks passed.

## Week 3 Day 5 Scope

Validation findings now produce prioritized improvement recommendations:

- Weak or fallback core concepts trigger a high-priority strengthening recommendation.
- Concepts with too few terms receive synonym and spelling-variant guidance.
- PubMed concepts without mapped MeSH headings are named explicitly.
- Boolean structure problems are summarized as an action before export.
- Strategies that pass automated checks receive a final database-testing reminder.
- Recommendations work locally and remain available without an OpenAI API key.

## Week 3 Day 6 Scope

The quality and recommendation experience is now easier to scan:

- The Concepts page shows a compact live quality snapshot that updates after every term edit.
- The full score, checklist, and recommendations now appear on the Strategy page.
- Score meters and status colors distinguish strong, developing, and attention-needed strategies.
- The live snapshot links directly to the full assessment.
- Score meters include accessible progress information for assistive technology.

## Week 3 Day 7 Scope

The Week 3 quality-assessment workflow is ready for handoff:

- Home page copy and workflow steps now include assessment and improvement.
- The current project snapshot shows quality score, passed checks, and recommendation count.
- The API contract documents quality, controlled vocabulary, Boolean analysis, and recommendations.
- A cross-database regression test covers PubMed, Scopus, and PsycINFO assessment workflows.
- `npm run verify` remains the single command for syntax checks and the complete automated test suite.

## Week 4 Day 1 Scope

PsycINFO is now a complete export option:

- The Strategy page previews a PsycINFO-specific query.
- PsycINFO terms use title `TI(...)` and abstract `AB(...)` field syntax.
- Researchers can copy the PsycINFO query to the clipboard.
- Researchers can download a dedicated PsycINFO `.txt` export.
- PubMed, Scopus, and PsycINFO exports are generated from the same current concept set.
- Automated tests cover PsycINFO formatting and cross-database consistency.

## Week 4 Day 2 Scope

Project creation now handles waiting and errors more clearly:

- A visible loading indicator explains that concepts are being extracted.
- Requests stop waiting after 20 seconds and show timeout guidance.
- Technical server errors are translated into plain-language explanations.
- A local draft is saved automatically when the server is unavailable.
- Researchers can retry the server without re-entering the topic and settings.
- Researchers can continue immediately with the saved local draft.

## Week 4 Day 3 Scope

First-time use is now clearer:

- New users see a dismissible three-step introduction.
- The guide explains questions, concept review, quality assessment, and export in plain language.
- The guide stays dismissed in the same browser after the user selects `Got it`.
- Example topics now show their intended database and review type.
- Selecting an example fills the topic, database, and review type together.
- Examples cover PubMed, Scopus, PsycINFO, systematic, scoping, rapid, and evidence-scan workflows.

## Week 4 Day 4 Scope

Downloads and export controls are now ready for collaboration:

- The main download is a complete search strategy report rather than only a query.
- Reports include project details, concepts and terms, quality score, validation results, and recommendations.
- Reports rebuild from the current edited concepts at download time.
- Copy and download controls now sit beside their PubMed, Scopus, or PsycINFO preview.
- Export controls wrap cleanly on narrow screens.
- Automated tests verify the reproducible report contents.

## Week 4 Day 5 Scope

User testing preparation is now built into the app:

- A new `User Testing` tab provides a self-guided 5-minute researcher test.
- Tester tasks cover creating, refining, assessing, improving, and exporting a strategy without live moderation.
- The script asks each tester to create no more than 3 new AI-generated projects to control API usage.
- A feedback form captures role, database, completion time, clarity, confidence, quality-score usefulness, observations, missing features, and final verdict.
- Submitted feedback is saved to the server so testers can use their own devices.
- A hidden owner page at `#/feedback-review` loads submitted feedback and can copy or download it as JSON.
- Feedback is also written to server-side JSON storage for the testing round; download it after sessions because the free Render filesystem is not a long-term database.
- `user-testing-plan.md` provides a standalone testing plan for interviews or shared notes.

## Week 4 Day 6 Scope

Lightweight MVP analytics are now available in the app:

- A new `Analytics` tab summarizes testing activity stored in the browser.
- Project creation events track database, review type, extraction source, quality score, groups, and terms.
- Concept edits track added and removed terms by concept group.
- Strategy regeneration tracks the updated quality score and query size.
- Recommendation actions track opened, applied, and rejected suggestions.
- Export usage tracks copy and download actions for reports, PubMed, Scopus, and PsycINFO.
- Analytics can be downloaded as JSON for review after each testing round.
- The analytics page is intentionally hidden from the main navigation and can be opened directly at `#/analytics`.

## Next Step

Week 4 Day 7 should complete final polish, test the deployed workflow, and prepare the user-testing handoff.

## Public Test Deployment

The project includes a Render Blueprint in `render.yaml`.

1. Push this folder to a private or public GitHub repository.
2. In Render, choose `New` and then `Blueprint`.
3. Connect the GitHub repository and select its `render.yaml`.
4. Enter `OPENAI_API_KEY` as a private secret when prompted.
5. Deploy and share the generated `onrender.com` link.

The free Render service can sleep after 15 minutes without visitors, so the first tester may wait about one minute for it to wake up. Do not commit a real `.env` file or API key.
