# Free Driving Theory content review

This review covers the learning app and the five pages built alongside it. It records evidence and open questions. It is not a legal opinion.

## What this edition ships

| Material | Basis | Outstanding review |
| --- | --- | --- |
| The two-step junction on the home page | New diagram and independent English exercise in `src/route.js`. [RVV 1990 Annex 1](https://wetten.overheid.nl/BWBR0004825/#Bijlage1), signs B6 and B7. [Government translation](https://www.government.nl/documents/2024/02/09/road-traffic-signs-and-regulations-in-the-netherlands) as a cross-check. | Check the diagram and wording when rules change. |
| 32 street and vehicle diagrams | New drawing instructions in `src/roadplans.js` replace the two legacy raster sheets. No need to fetch photos or font files. | Have a driving instructor check the visual clue for each assessed scene. Earlier releases retain their illustrations. |
| Sign drawings, junctions and icons | Existing project code in `src/signs.js`, `src/crossing.js`, `src/junction.js` and `src/art.js`. The sign module cites RVV models. | Match schematic drawings against the current models. Keep statutory signs separate from any publisher's rendering. |
| Lessons, answers and question variations | Existing project text and generators. Each exported exercise has a reference field. Some are secondary explanations or driving advice. A link supports fact checking. It cannot license text or establish authorship. | Compare distinctive wording and scenario groupings with source notes. Trace any unclear passages back to a primary rule and independently re-author or quarantine them before release. |
| Guides, About, exports and daily exercises | Templates in `guides.cjs` and `src/about.html`, and the same underlying exercises. The local MCP server reads the JSON export. | Review changes in every published format, including previously prepared email drafts. |

## Publication checklist

1. Start from the learning goal and current primary rule. Record the article, date, reviewer and scenario identifiers. Write a new setting, sequence, choices and explanation. Do not copy, translate, trace or lightly paraphrase another course, question bank, book, screenshot, mock exam or proprietary diagram. Do not ingest a competitor catalogue.
2. For every new asset record its source, creator, creation date, permission or licence, permitted commercial and redistribution uses and attribution. Keep supporting records privately where necessary. Retain the project credit and licence. Never imply CBR endorsement.
3. Build with `node build.cjs --site` and `node guides.cjs`. The source check flags unknown exercise reference hosts and selected embedded or linked asset patterns in the bundled app. Review new domains before changing this list. It does not detect translated, paraphrased or visually similar work, prove ownership, check every outbound link or validate every secondary page.
4. Run the course, practice and navigation tests. Compare the rendered phone and desktop experience and review ambiguous wording independently. Record final sign-off with the release. Refer uncertain ownership or distinctive similarities to Dutch IP counsel.
5. For a rights report, use the contact details on the About page. Record the page or exercise number, claimed source, relevant version and evidence. Withhold disputed material during review and update affected exports and builds. Keep prior licence notices intact.

## Legal background

- [Court of Justice, C-393/09, paragraphs 45–51](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:62009CJ0393) on the originality of a graphical interface.
- [EU database protection](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=LEGISSUM:l26028) on selection, arrangement, extraction and reuse.
