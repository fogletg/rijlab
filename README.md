# Free Driving Theory | Dutch Car Theory Practice in English

[Start practising for free](https://freedrivingtheory.nl/) · [Question data](data/manifest.json) · [Security](SECURITY.md) · [Reuse](NOTICE.md)

**You’re free to use, modify and share this project’s code and learning materials with credit.** You need written permission before using them in paid courses or charging for access. [Read the licence](LICENSE).

Independent study material for the Dutch category B car theory exam. Study 66 lessons across 13 chapters, practise with 1,080 exercises including variations, compare two roads, work out crossing order and review explanations for mistakes. The mock exam gives you 30 minutes for 52 questions. Two are unscored and you need 44 of 50 scored answers.

These are original study exercises. CBR does not supply or endorse them. Some road illustrations are AI generated. Check the linked sources for current rules and the [CBR website](https://www.cbr.nl/) for exam requirements. Use **Report a mistake** under the answer choices to flag a question.

## Guided study

Open the first lesson, read one rule and try up to five questions. Retry missed questions before continuing. Finishing a lesson set correctly marks the lesson read. After the last lesson in a chapter, check your progress with ten questions and revisit mistakes. This is a sample of the chapter. The full chapter test is available under Chapters. Completing this path does not guarantee an exam pass.

## Daily five and saved progress

Guido van de Graaf built this beta with AI assistance. Errors are possible. Choose **Report a mistake** and then **Send report**. The question number is included automatically. Picking a reason or writing a note is optional. **Save for later** bookmarks a question for your own review. See [About us and contact](https://freedrivingtheory.nl/about-us/#contact). Forks should replace the author details before deploying.

Open [Daily five](https://freedrivingtheory.nl/#daily) for a 30-day calendar download, a prompt to paste into an AI assistant or a link to share with a study partner. The calendar uses local times and includes the questions and a link for each date. Import once and enable notifications in your calendar. These controls do not enrol you in a mailing list or send automatic messages.

Progress saves the mock exam, guided chapter test, lesson practice, 10 random questions, visual practice, Daily five and other practice separately, plus the 100 most recent results. The home page highlights one next step. A running timed exam takes priority. Open Other saved sessions or Progress for other paused activities, and More ways to practise for the full selection. Previous single-session saves and backups are supported. Use **Progress → Backup & restore** to transfer a private file between browsers. Importing replaces local progress after confirmation. The countdown on a timed exam keeps its original deadline. Only import backups you trust.

After generating the site, run `node test-course.cjs` for all examples and `node test-practice.cjs` to check daily sets, calendar structure, scoring and progress restoration.

## Optional listmonk email series

The [first 30 drafts](email-drafts-2026-12-13.json) contain the questions and the dated link for each practice day. To refresh them, run `node draft-emails.cjs YYYY-MM-DD` after building the study pages. Use a start date matching the local dates of your audience. It creates a JSON file for review. The script runs offline and has no access to subscribers. The JSON is editorial material, not an API submission.

Use a separate list with confirmed opt-in and a dedicated sender identity verified in your sending region. Do not import contacts from other projects. In listmonk, use the subject and HTML body for each day, select only that practice list and leave tracking off. Use the HTML editor so the unsubscribe template expression remains intact. Preview with a test subscriber, check the question IDs and unsubscribe flow, then schedule only approved campaigns. Keep SMTP credentials, API tokens and subscriber data out of this project. Changing the question selection algorithm requires regenerating unsent drafts.

## Run locally

Run `node build.cjs --site` in a reviewed checkout to regenerate the current standalone edition before opening `index.html` in a modern browser. The checked-in HTML is an older snapshot that supplies the embedded picture sheets. No sign-in or package installation is required. Study history stays in the browser. Opening another copy or clearing site data can disconnect you from that history.

## Practise with an AI assistant

### Use an existing Gemini notebook

In a guided lesson, open **Study this chapter in Gemini**. Print the chapter to PDF with background graphics enabled. Add the PDF as a source to your existing notebook and keep the sources you want to compare selected. Each sheet includes one practice example, the rule and a second situation. For any exercise open **Help me understand** and save its picture as a PDF. Before checking, this sheet omits the answer. After checking, it includes the course explanation. The site does not access Google.

Try asking the notebook this question.

> Start with lesson 10, #561. Compare the picture with my existing notes. Ask me which markings matter, then wait. After I answer, explain the difference in plain English. Cite the sources and flag any disagreement.

The Progress page lets you preview and copy up to five outstanding question IDs, lesson titles and miss counts. Question prompts after checking include the answer you gave. Only paste them into a notebook where you want that information shared. Voice playback uses the browser's speech service, which may use an online provider.

### Build a local visual tutor

Run `node build.cjs --site` once from a trusted copy to build the question bank and coach metadata. Run `node guides.cjs` to build the site. The three basic tools also work with the original JSON bank alone. To add the PNGs and PDFs, run `node make-notebook.cjs` in a development environment with Playwright and its Chromium installed. Use `CHROME_PATH` to select an installed Chrome executable. The exporter blocks external web requests. It writes one combined PDF and 13 chapter PDFs under `notebook-output/`, plus an image cache under `data/coach-images/`. Use `--images-only` for MCP assets alone or `--single` for the combined PDF alone. Regenerate after every change to illustrations, lessons or bank. These generated files are excluded from Git. Run `node test-mcp.cjs --images` and `node test-notebook.cjs` to verify the result.

Use a client that supports **local MCP over stdio** and Node.js 24. Download the repository, keep `data/` beside `mcp.cjs` and run `node test-mcp.cjs` from the repository root. No npm install is needed. Use your client's local server settings and replace the example with the absolute path on your computer. Windows paths can use forward slashes.

```json
{
  "mcpServers": {
    "rijlab": {
      "command": "node",
      "args": ["/absolute/path/to/rijlab/mcp.cjs"]
    }
  }
}
```

Restart the client and try this prompt.

> List the chapters. Ask me one Priority question at a time. Wait for my answer, then call explain_answer with the same ID. Explain my mistake in simple English, show the source and give me another question on the rule I missed.

| Tool | Input | Result |
| --- | --- | --- |
| `list_chapters` | None | Chapter names and counts |
| `practice_question` | Optional `id`, `chapter` or `type` | One question with shuffled choices and no answer key |
| `explain_answer` | Integer `id` from the previous result | Answer, explanation and source |
| `visual_hint` | Question ID | Observation prompt and available image, without the solution |
| `review_lesson` | Question ID after an attempt | Rule, vocabulary, follow-up, reasoning, and a related ID |
| `review_mistakes` | `ids` array of 1 to 50 question IDs | Prioritised lessons. Repeat a number to indicate multiple misses |
| `notebook_note` | Question ID after an attempt | A source note to review and paste into an existing notebook |

Use IDs 1 to 1080 and chapter names exactly as returned. Types are `choice`, `multi`, `order`, `image` and `number`. When the image cache is present, exercise and hint responses include a PNG. Otherwise use the original course picture for recognition. Sign choices use sign codes. The assistant controls when it requests the answer. This is a study aid with a public answer key.

The website URL cannot be used as a remote MCP endpoint. Check how your AI client handles conversation data before sharing personal information.

### Optional private HTTP endpoint

Run `node mcp-http.cjs` with a randomly generated `MCP_TOKEN` of at least 32 URL-safe characters in the environment. The stateless JSON endpoint listens only on `http://127.0.0.1:18743/mcp`. Use a native client that supports a custom Authorization header with a Bearer token. Use a private tunnel for another machine. It is separate from the public site, rejects browser origins and has no access to notebook contents. Never put tokens in URLs or the public site.

## Customise a copy

1. Fork the repository. Use a distinct brand, preserve attribution and keep the original root HTML as input to the build. It holds the two embedded picture sheets.
2. Edit the lessons, question modules, interface and styles in `src/`. The template in that directory needs to be built. Review any code changes before running them.
3. Run the following in the root with Node.js 24.

```sh
node build.cjs --site
node test-mcp.cjs
```

This regenerates the HTML, JSON data, disabled ads file and script hashes for Caddy. Running `node build.cjs` alone refreshes the JSON. Review the diff, test mobile and desktop layouts and check that every changed visual matches the question and its explanation. Automated checks cover structure and answer retrieval. A qualified instructor should review the driving content.

## Study pages

Try [English practice](https://freedrivingtheory.nl/english-driving-theory/), [road signs](https://freedrivingtheory.nl/dutch-road-signs/), [priority](https://freedrivingtheory.nl/dutch-priority-rules/) and the [mock exam](https://freedrivingtheory.nl/dutch-theory-mock-exam/). Each page includes a sample question and source links.

After building the standalone file, run `node guides.cjs` to generate the linked version, sitemap, robots file and CSP in `site/`. Docker builds these automatically. For a fork, set the Docker build argument `PUBLIC_ORIGIN` to your own HTTPS origin without a trailing slash. The default is `https://freedrivingtheory.nl`. The top-level HTML remains the standalone edition.

The guide build checks all 188 junction exercises against the vehicle positions and markings in their scene descriptions. This checks internal consistency. It cannot certify legal accuracy or the appearance of an illustration. The [CBR format](https://www.cbr.nl/nl/veelgestelde-vragen/hoe-gaat-het-theorie-examen-voor-de-auto) and [government traffic guide](https://www.government.nl/documents/2024/02/09/road-traffic-signs-and-regulations-in-the-netherlands) inform the scoring and examples. External practice sites and videos are supplementary comparisons only.

## Host a copy

Run the customisation build first to remove the original publisher details. For a dedicated host with free ports 80 and 443, point a hostname at the server, set `SITE_DOMAIN` to that hostname and run `docker compose up -d --build`. Retain the TLS volume. On a shared host with an existing reverse proxy, use [the loopback configuration](compose.local.yaml) instead.

```sh
docker compose -f compose.local.yaml up -d --build
```

Point a separate HTTPS virtual host at `http://127.0.0.1:18742`. Keep the application port private. Serve only the built site. Check headers and the practice flow after each release. Deploy reviewed revisions and retain a working revision for rollback.

## Private feedback inbox

Both Compose configurations start a Node 24 service on the private network. Keep the Compose project name and the reports_data volume across upgrades. Caddy forwards /api/reports to this service. A static-only host needs the same endpoint for submissions. Offline copies do not send reports. Only https://freedrivingtheory.nl uses the managed write-only endpoint and private daily AI review. Other origins submit to their own /api/reports. Self-hosted reports stay with the operator.

After building, run `node test-reports.cjs`. After a Compose rollout send a test from a question, then read the latest 50 reports on the host. For the dedicated host omit `-f compose.local.yaml`.

```sh
docker compose -f compose.local.yaml exec -T reports node reports.cjs list 50
```

Reports show UTC time, bank question ID and wording, reason and optional note. A general message has no question. Use the ID in the corresponding release's data files to check the answer and explanation. Review this inbox regularly. No email or GitHub notifications are sent. Treat notes as untrusted text and keep them private.

## Reuse

Free to study, adapt and share with attribution. Paid courses, paid access and bundled training require prior written permission under the [Free Driving Theory Free Use Licence](LICENSE). See [scope and earlier releases](NOTICE.md). Never reuse another publisher’s ads configuration.

