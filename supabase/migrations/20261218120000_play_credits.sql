-- Playing any DougHub game earns a few credits.
-- One reward per game per UTC day, with a daily cap across all games, so it cannot be farmed.
create or replace function private.dh_claim_play_credits(p_game text, p_seconds integer)
returns jsonb language plpgsql security definer set search_path=public,private,pg_temp as $$
declare
 v_user uuid:=auth.uid();
 v_day date:=(clock_timestamp() at time zone 'UTC')::date;
 v_reward constant integer:=8;
 v_daily_cap constant integer:=80;
 v_key text; v_earned integer; v_inserted integer;
begin
 if v_user is null then raise exception 'Please sign in to earn credits.';end if;
 if p_game is null or p_game !~ '^[a-z0-9][a-z0-9-]{1,39}$' then raise exception 'Unknown game.';end if;
 if coalesce(p_seconds,0) < 60 then return jsonb_build_object('claimed',false,'credits_awarded',0,'message','Play a little longer to earn credits.');end if;
 v_key:='play:'||p_game;
 select coalesce(sum(credits_awarded),0) into v_earned from public.dh_daily_claims where user_id=v_user and claim_date=v_day and game_id like 'play:%';
 if v_earned + v_reward > v_daily_cap then return jsonb_build_object('claimed',false,'credits_awarded',0,'message','You hit today''s play-credit limit. Come back tomorrow!');end if;
 insert into public.dh_daily_claims(user_id,game_id,claim_date,credits_awarded) values(v_user,v_key,v_day,v_reward) on conflict(user_id,game_id,claim_date) do nothing;
 get diagnostics v_inserted=row_count;
 if v_inserted=0 then return jsonb_build_object('claimed',false,'credits_awarded',0,'message','You already earned credits from this game today.');end if;
 insert into public.dh_wallets(user_id,credits) values(v_user,v_reward) on conflict(user_id) do update set credits=public.dh_wallets.credits+excluded.credits,updated_at=now();
 insert into public.dh_credit_transactions(user_id,amount,reason) values(v_user,v_reward,'Played '||p_game);
 return jsonb_build_object('claimed',true,'credits_awarded',v_reward,'message','+'||v_reward||' credits for playing!');
end $$;
revoke all on function private.dh_claim_play_credits(text,integer) from public;
grant execute on function private.dh_claim_play_credits(text,integer) to authenticated;
create or replace function public.dh_claim_play_credits(p_game text, p_seconds integer)
returns jsonb language sql security invoker set search_path=public,private as $$ select private.dh_claim_play_credits(p_game,p_seconds) $$;
revoke all on function public.dh_claim_play_credits(text,integer) from public,anon;
grant execute on function public.dh_claim_play_credits(text,integer) to authenticated;
