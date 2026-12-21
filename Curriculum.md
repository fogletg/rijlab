# English car theory course

Reviewed 19 December 2026 for Dutch category B. The [CBR subject list](https://www.cbr.nl/nl/rijbewijs-halen/auto/theorie-examen-auto/onderwerpen-in-het-theorie-examen) defines eight areas. This course starts with eligibility and vehicle checks, then moves from everyday decisions to more complex situations. The order and relative numbers of practice questions are teaching choices. They do not predict the distribution of exam questions.

## Coverage by chapter

| Chapter | Lessons | Questions | CBR area | Evidence and review limits |
| --- | ---: | ---: | --- | --- |
| 1. Driving laws and responsibilities | 5 | 76 | Wetgeving | Licence, registration, insurance, fitness and trailer entitlement. Check disqualifications, enforcement and exceptions in more detail before claiming complete coverage. |
| 2. Know your vehicle | 7 | 45 | Voertuigkennis | Tyres, controls, defects, inspections, plates and loading. Add more scenarios for mirrors, trailer brakes, coupling and light defects. |
| 3. Using the road | 12 | 214 | Gebruik van de weg | Road position, speed, passing and parking. Numerical variants account for much of the volume. Check restricted lanes and local exceptions separately. |
| 4. Who goes first? | 7 | 197 | Voorrang en voor laten gaan | Junctions, turns, trams and pedestrians. The build independently checks 188 diagram answer keys. It cannot verify every drawing or real-world exception. |
| 5. Special roads and manoeuvres | 6 | 38 | Bijzondere wegen, weggedeelten, weggebruikers en manoeuvres | Special manoeuvres, motorway lanes, processions, emergency vehicles and works. Add more varied reversing and merging decisions. |
| 6. Driving safely and emergencies | 8 | 91 | Veilig rijden met het voertuig en reageren in noodsituaties | Restraints, lights, distraction, breakdowns, tunnels and collisions. Head restraints and warning triangles are explained. Dedicated scored examples would strengthen them. |
| 7. Signs, signals and road markings | 10 | 293 | Verkeerstekens en aanwijzingen | Signs, signals and conflicting instructions. Markings also appear in chapters 3 to 5. Check every sign variant and authorised hand signal against current annexes before promising completeness. |
| 8. Recognising risks and responsible driving | 13 | 136 | Verantwoorde verkeersdeelname en milieubewust rijden | Hazards, stopping distance, weather, fatigue, assistance and fuel use. More hazard scenarios with restricted views would improve variety. |
| Total | 68 | 1,090 | All eight areas represented | Counts include variants. |

## Checks against the category B requirements

Use the [current Dutch regulation](https://wetten.overheid.nl/BWBR0015601/) alongside [RVV 1990](https://wetten.overheid.nl/BWBR0004825/). The [consolidated text of 1 April 2026](https://openwet.nl/nl/BWBR0015601/2026-04-01.html) was used to compare the scope of articles 1 to 3. This is a topic and teaching audit. It does not certify individual answers or establish that every statutory exception is tested.

* Article 1 covers seven groups of legislation. Check driving conduct and entitlement in chapter 1, traffic rules across chapters 3 to 7, sign placement in chapter 7, licence categories in chapter 1, vehicle requirements in chapter 2, registration in chapters 1 and 2, and compulsory liability insurance in chapter 1. Remaining work includes review against each cross-referenced provision, particularly administrative rules for signs.
* Article 2 covers attention and attitude (8), substances and fatigue (1 and 8), stopping distances and conditions (8), restricted sight (4, 5 and 8), road types (3 and 5), vulnerable users (3, 4 and 8), fuel use (8) and tunnels (6). The review added a moped car example and a decision about emotional distraction.
* Article 3 covers incidents (6), mechanical defects (2), electronic systems (8), restraints (6), loading and occupants (2 and 6). The [2026 change](https://zoek.officielebekendmakingen.nl/stcrt-2025-40398.html) prompted six new questions on driver assistance. Four further questions cover vehicle faults. See [RDW on inspections](https://www.rdw.nl/apk/over-de-apk), [government guidance on warnings](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/verkeersveiligheid/wat-moet-ik-verplicht-in-mijn-auto-hebben) and [head restraint guidance](https://www.bovag.nl/techneutentaal/actieve-hoofdsteun).

## Reproducing the audit

Run `node build.cjs --site` and `node guides.cjs`. The build writes Coverage.csv with each exercise, teaching text, source links and automatic review signals. Run `node test-course.cjs`, `node test-practice.cjs`, `node test-coach.cjs`, `node test-mcp.cjs` and `node test-reports.cjs`. Run `node test-navigation.cjs` with Playwright and Chromium for the browser checks. Treat a clean automated result as a structural check only. Verify content against current legislation and official guidance before changing the answer key.

## Updating the course

Use public rules to write independent lessons, questions, examples and artwork. Do not reproduce a publisher's lesson breakdown, illustrations or wording. Keep the teaching order in src/route.js. Append new lesson and question IDs without reusing existing IDs. Older tests keep their original question pools. Earlier chapter completion flags stay in the backup under previousRoute. The new route uses actual completed lessons and answer history to calculate progress, so a partially overlapping chapter cannot be marked complete by an earlier short test.
