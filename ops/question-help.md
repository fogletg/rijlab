# Question help

Open /#question-help to find the learner's own practice list. For the official site, apply question-help.sql to the existing feedback project and deploy question-help.ts as rijlab-help. Only the server uses the service key. The public endpoint accepts a question number and never returns counts. Update both bounds if the bank grows.

Learners opt in on their own browser. Privacy lets them turn sharing off. Timed marks only count when submitted, and only with a previous opt-in. A tab counts a question at most once while session storage survives. The counter keeps totals for 90 calendar days, pruning on writes. Infrastructure may log normal request metadata. There are no learner identifiers in the aggregate table.

Review the previous seven complete days alongside the week before. Match question_no to the one-based ID in data/part-*.json. Read the prompt, check the illustration and inspect reports before rewriting. Popular questions get more requests. This ranks the volume of requests and cannot measure the percentage of learners who struggle. Blockers, forged requests and opt-in rates can affect counts.

```sql
with days as (select (now() at time zone 'Europe/Amsterdam')::date as today)
select question_no,
 sum(case when study_day >= today-7 then requests else 0 end) as recent,
 sum(case when study_day < today-7 then requests else 0 end) as previous
from rijlab_private.question_help_counts cross join days
where study_day >= today-14 and study_day < today
group by question_no
having sum(case when study_day >= today-7 then requests else 0 end) >= 3
order by recent desc,question_no limit 20;
```

Run node test-help-count.cjs and, with Playwright and Chromium, node test-help.cjs after building. Test on-device rewriting on a supported device. The button appears only if a model is already available. The external Gemini link has no query or response data attached. Copying is local and users choose whether to paste into an existing chat.
