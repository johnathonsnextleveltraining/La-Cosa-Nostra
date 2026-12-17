do $mig$
declare d text; a text; b text;
begin
  -- 1) the green gate checks a pick when it is MADE or CHANGED, never when it is only being graded / reset
  d := pg_get_functiondef('lcn.hova_green_totals_gate()'::regprocedure);
  a := E'begin\n  if new.analyst <>';
  if position('12/17 2:30 AM' in d) = 0 then
    if position(a in d) = 0 then raise exception 'gate anchor'; end if;
    b := $q$begin
  -- 12/17 2:30 AM: grading a pick that was already made must never trip the gate (it crashed the whole grader on 12/16).
  if tg_op = 'UPDATE' then
    if new.selection is not distinct from old.selection and new.market is not distinct from old.market and new.matchup is not distinct from old.matchup
       and coalesce(old.status,'') not ilike 'Pass%' then return new; end if;
  end if;
  if new.analyst <>$q$;
    execute replace(d, a, b);
  end if;
  -- 2) one bad pick can't stop the rest: grade row by row
  d := pg_get_functiondef('lcn.grade_slate(date)'::regprocedure);
  if position('12/17 2:30 AM' in d) = 0 then
    a := substring(d from 'declare n int := 0;.*?get diagnostics n = row_count;');
    if a is null then raise exception 'grade anchor'; end if;
    b := $q$declare n int := 0; r record;
begin
  -- 12/17 2:30 AM: one pick at a time, so one that errors is skipped (and logged) instead of killing the whole run.
  for r in select p.id, lcn.grade_sel(p.selection, f.t1, f.s1, f.t2, f.s2) res
      from lcn.picks p join lcn.espn_finals(d) f on (p.matchup = f.t1||' at '||f.t2 or p.matchup = f.t2||' at '||f.t1)
     where p.slate_date = d and coalesce(p.result,'') = '' and p.market in ('Spread','Total','ML') loop
    continue when r.res is null;
    begin
      update lcn.picks p set result = r.res, status = 'Final',
        net_cents = case r.res when 'W' then p.to_win_cents when 'L' then -p.risk_cents else 0 end, updated_at = now() where p.id = r.id;
      n := n + 1;
    exception when others then raise warning 'could not grade %: %', r.id, sqlerrm;
    end;
  end loop;$q$;
    execute replace(d, a, b);
  end if;
  -- 3) the 2 AM clear never voids anything on a night the grader is broken
  d := pg_get_functiondef('lcn.nightly_clear()'::regprocedure);
  if position('12/17 2:30 AM' in d) = 0 then
    a := 'begin perform lcn.auto_grade(); exception when others then null; end;';
    if position(a in d) = 0 then raise exception 'clear anchor'; end if;
    b := $q$begin perform lcn.grade_slate(today_ct - 1); perform lcn.auto_grade();
  exception when others then
    -- 12/17 2:30 AM: grader is broken = leave every pick alone and say so (on 12/17 this voided 115 real picks)
    insert into lcn.alerts(kind,title,body,slate_date) values ('nightly_clear','⚠️ Grading is broken, nothing was voided','The grader hit an error, so last night''s picks were left alone. Tell Hova: '||left(sqlerrm,200), today_ct);
    insert into lcn.settings(key,value,loaded_from) values ('nightly_clear:last', jsonb_build_object('ran_at',now(),'skipped',sqlerrm),'hova') on conflict (key) do update set value=excluded.value;
    return jsonb_build_object('skipped', sqlerrm);
  end;
  if (select count(*) from lcn.picks where slate_date < today_ct and coalesce(result,'') = '') > 25 then
    insert into lcn.alerts(kind,title,body,slate_date) values ('nightly_clear','⚠️ Too many ungraded picks, nothing was voided','More than 25 old picks have no result. That smells like a broken feed, so they were left alone. Tell Hova.', today_ct);
    insert into lcn.settings(key,value,loaded_from) values ('nightly_clear:last', jsonb_build_object('ran_at',now(),'skipped','too many ungraded'),'hova') on conflict (key) do update set value=excluded.value;
    return jsonb_build_object('skipped','too many ungraded');
  end if;$q$;
    execute replace(d, a, b);
  end if;
end $mig$;
