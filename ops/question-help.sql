-- Apply in the official feedback project. No learner or event table.
create table rijlab_private.question_help_counts (
 study_day date not null,
 question_no integer not null check (question_no between 1 and 1080),
 requests bigint not null default 1,
 primary key (study_day, question_no)
);
alter table rijlab_private.question_help_counts enable row level security;
revoke all on rijlab_private.question_help_counts from public, anon, authenticated;
grant usage on schema rijlab_private to service_role;
grant select,insert,update,delete on rijlab_private.question_help_counts to service_role;

create function public.rijlab_count_help(p_question integer)
returns void language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'Europe/Amsterdam')::date;
begin
 insert into rijlab_private.question_help_counts as c(study_day,question_no)
 values(today,p_question)
 on conflict(study_day,question_no) do update set requests=c.requests+1;
 delete from rijlab_private.question_help_counts where study_day < today - 89;
end $$;
revoke all on function public.rijlab_count_help(integer) from public, anon, authenticated;
grant execute on function public.rijlab_count_help(integer) to service_role;
