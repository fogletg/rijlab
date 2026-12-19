# Five-second learning start

The official homepage sends at most one counter increment per visible initial load. Direct quiz links, restored lesson routes, offline copies, other domains, Global Privacy Control and Do Not Track are excluded. The clock begins once the homepage is ready, excluding network load. A lesson, open chapter unit or question entering the page counts as a start. The first control activated by keyboard or pointer is mapped to a fixed category. No coordinates, raw button text, session IDs, learner IDs, answers or progress are transmitted. Aggregate totals are pruned on incoming writes to the most recent 90 calendar days. Ordinary network metadata is visible to the hosting provider.

Before enabling, apply start-counts.sql in the official feedback project, deploy start-counts.ts as rijlab-start and verify with a controlled browser test. The endpoint accepts public counts only and has no read route. Its site key identifies the public client and is not a secret. Origin checks and an in-memory throttle limit casual misuse. Forged traffic, blockers and failed requests during page exit can bias results. Keep this change in draft until verified. Removing the watchStart call disables collection.

Run node test-startmetric.cjs and the course tests. The Wednesday review uses this query with the prior seven days for comparison.

```sql
select layout,first_action,
 sum(visits) as measured,
 sum(visits) filter (where outcome='within_5s') as quick,
 round(100.0*sum(case when outcome='within_5s' then visits else 0 end)/sum(visits),1) as quick_pct
from rijlab_metrics.start_counts
where study_day >= (now() at time zone 'Europe/Amsterdam')::date - 7
  and study_day < (now() at time zone 'Europe/Amsterdam')::date
group by grouping sets ((), (layout), (first_action))
order by measured desc;
```

Include all outcomes in the denominator. The within_30s bucket means over five seconds and at most thirty. A tab hidden before five seconds without a start is an early exit. A later exit without a start or a 30-second timeout counts as no_start. Use the result as a usability signal. Only an observed usability session can establish whether a person needed help.
