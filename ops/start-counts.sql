create schema rijlab_metrics;
revoke all on schema rijlab_metrics from public, anon, authenticated;
grant usage on schema rijlab_metrics to service_role;
create table rijlab_metrics.start_counts (
 study_day date not null,
 layout text not null check(layout in ('compact','wide')),
 first_action text not null check(first_action in ('first_lesson','continue','other_primary','chapters','progress','signs','options','saved','plan','other','none')),
 outcome text not null check(outcome in ('within_5s','within_30s','no_start','left_early')),
 visits bigint not null default 1,
 primary key(study_day,layout,first_action,outcome)
);
alter table rijlab_metrics.start_counts enable row level security;
revoke all on rijlab_metrics.start_counts from public, anon, authenticated;
grant select,insert,update,delete on rijlab_metrics.start_counts to service_role;
create function public.rijlab_count_start(p_layout text,p_first text,p_outcome text)
returns void language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'Europe/Amsterdam')::date;
begin
 insert into rijlab_metrics.start_counts as counter(study_day,layout,first_action,outcome)
 values(today,p_layout,p_first,p_outcome)
 on conflict (study_day,layout,first_action,outcome) do update set visits=counter.visits+1;
 delete from rijlab_metrics.start_counts where study_day < today - 89;
end $$;
revoke all on function public.rijlab_count_start(text,text,text) from public, anon, authenticated;
grant execute on function public.rijlab_count_start(text,text,text) to service_role;