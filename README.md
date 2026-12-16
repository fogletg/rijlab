# Free Driving Theory | Dutch Car Theory Practice in English

[Start practising for free](https://freedrivingtheory.nl/) · [Question data](data/manifest.json) · [Security](SECURITY.md) · [Reuse](NOTICE.md)

**You’re free to use, modify and share this project’s code and learning materials with credit.** You need written permission before using them in paid courses or charging for access. [Read the licence](LICENSE).

Independent study material for the Dutch category B car theory exam. Study 66 lessons across 13 chapters, practise with 1,080 exercises including variations, compare two roads, work out crossing order and review explanations for mistakes. The mock exam gives you 30 minutes for 52 questions. Two are unscored and you need 44 of 50 scored answers.

These are original study exercises. CBR does not supply or endorse them. Some road illustrations are AI generated. Check the linked sources for current rules and the [CBR website](https://www.cbr.nl/) for exam requirements. Please report unclear questions with the exact wording, the conflicting rule and a primary source.

## Daily five and saved progress

Guido van de Graaf built this beta with AI assistance. Errors are possible. Use the report link on an explanation to include the question number in a public GitHub report. Do not include personal data. See [About us and contact](https://freedrivingtheory.nl/about-us/#contact). Self-hosted copies keep credit and use local feedback instructions unless a report repository is configured.

Open [Daily five](https://freedrivingtheory.nl/#daily) for a 30-day calendar download, a prompt to paste into an AI assistant or a link to share with a study partner. The calendar uses local times and includes the questions and a link for each date. Import once and enable notifications in your calendar. These controls do not enrol you in a mailing list or send automatic messages.

Progress saves the mock exam, guided chapter test, lesson practice, 10 random questions, visual practice, Daily five and other practice separately, plus the 100 most recent results. Practice and Progress show a separate resume action for each unfinished activity. Previous single-session saves and backups are supported. Use **Progress → Backup & restore** to transfer a private file between browsers. Importing replaces local progress after confirmation. The countdown on a timed exam keeps its original deadline. Only import backups you trust.

After generating the site, run `node test-course.cjs` for all examples and `node test-practice.cjs` to check daily sets, calendar structure, scoring and progress restoration.

## Optional listmonk email series

The [original campaign](email-drafts-2026-12-13.json) is an upstream example only. Generate fresh drafts for your own host. To refresh them, run `node draft-emails.cjs YYYY-MM-DD` after building the study pages. Use a start date matching the local dates of your audience. It creates a JSON file for review. The script runs offline and has no access to subscribers. The JSON is editorial material, not an API submission.

Use a separate list with confirmed opt-in and a dedicated sender identity verified in your sending region. Do not import contacts from other projects. In listmonk, use the subject and HTML body for each day, select only that practice list and leave tracking off. Use the HTML editor so the unsubscribe template expression remains intact. Preview with a test subscriber, check the question IDs and unsubscribe flow, then schedule only approved campaigns. Keep SMTP credentials, API tokens and subscriber data out of this project. Changing the question selection algorithm requires regenerating unsent drafts.

## Run locally

Run `node build.cjs --site` in a reviewed checkout to regenerate the current standalone edition before opening `index.html` in a modern browser. The checked-in HTML supplies the embedded picture sheets. No sign-in or package installation is required. Study history stays in the browser. Opening another copy or clearing site data can disconnect you from that history.

## Practise with an AI assistant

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

Use IDs 1 to 1080 and chapter names exactly as returned. Types are `choice`, `multi`, `order`, `image` and `number`. The text interface uses scene descriptions and Dutch sign codes. Use the website for visual recognition. The assistant controls when it requests the answer. This is a study aid with a public answer key.

The website URL cannot be used as a remote MCP endpoint. Check how your AI client handles conversation data before sharing personal information.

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

After building the standalone file, run `node guides.cjs` to generate the linked version and CSP in `site/`. Set `PUBLIC_ORIGIN` to your own HTTPS origin to generate canonical links, a sitemap and share metadata. Without it, pages request no indexing and email generation is disabled. Run `node test-selfhost.cjs` to verify the build in a temporary directory.

The guide build checks all 188 junction exercises against the vehicle positions and markings in their scene descriptions. This checks internal consistency. It cannot certify legal accuracy or the appearance of an illustration. The [CBR format](https://www.cbr.nl/nl/veelgestelde-vragen/hoe-gaat-het-theorie-examen-voor-de-auto) and [government traffic guide](https://www.government.nl/documents/2024/02/09/road-traffic-signs-and-regulations-in-the-netherlands) inform the scoring and examples. External practice sites and videos are supplementary comparisons only.

## Host a copy

Every build starts without a publisher or feedback destination. The project name and creator credit remain. Identify your own operator and review the privacy text and licence before publishing. Use a separate hostname for each installation because browser progress is scoped to the origin.

**Local preview** with Docker

```sh
docker build -t rijlab-preview .
docker run --rm -p 127.0.0.1:18742:8080 rijlab-preview
```

Open http://127.0.0.1:18742. The noindex setting is not access control.

**Dedicated server** with DNS pointing to it and ports 80 and 443 free

Set `SITE_DOMAIN=practice.example.org` in a local ignored `.env` file, substituting your hostname. Run `docker compose up -d --build`. Compose derives the HTTPS origin and Caddy uses the same hostname. Retain the TLS volume.

**Existing reverse proxy**

Set `PUBLIC_ORIGIN=https://practice.example.org` in `.env` and run `docker compose -f compose.local.yaml up -d --build`. Point the HTTPS virtual host at `http://127.0.0.1:18742`. Keep the application port private.

**Build settings and upgrades**

Use lowercase HTTPS origins without a trailing slash. Compose passes the values at build time. For plain Docker use `--build-arg PUBLIC_ORIGIN=https://practice.example.org` and the same flag for optional settings. Rebuild whenever the domain or publisher changes. Runtime variables alone cannot rewrite static pages. For Node builds export the variables in your shell before running `node guides.cjs`.

* Set `REPORT_REPO=owner/repository` only for an issue tracker you manage. Reports are public.
* Set `ADS_PUBLISHER_ID` only for your own verified Google publisher (pub- plus 16 digits). This writes a DIRECT declaration in the generated ads.txt only. It does not enable ads or load scripts.
* Existing deployments including the original site must set their own origin, publisher and report destination before rebuilding to retain them. Check /ads.txt, /robots.txt, /sitemap.xml and a question report link after rollout. Replace any previously generated email drafts. Serve only the built site. Check headers and the practice flow after each release. Deploy reviewed revisions and retain a working revision for rollback.

## Reuse

Free to study, adapt and share with attribution. Paid courses, paid access and bundled training require prior written permission under the [Free Driving Theory Free Use Licence](LICENSE). See [scope and earlier releases](NOTICE.md). Never reuse another publisher’s ads configuration.

