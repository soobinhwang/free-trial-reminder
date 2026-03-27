-- 구독 무료체험 종료일 관리 테이블
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  service_name text not null,
  trial_end_date date not null,
  monthly_price integer,
  status text not null default 'active'
    check (status in ('active', 'expired', 'cancelled')),
  saved_amount integer,
  created_at timestamptz not null default now(),
  notification_3d_sent boolean not null default false,
  notification_0d_sent boolean not null default false,
  user_decision text not null default 'pending'
    check (user_decision in ('pending', 'cancel', 'continue'))
);

create index if not exists subscriptions_user_id_idx on subscriptions(user_id);
create index if not exists subscriptions_trial_end_date_idx on subscriptions(trial_end_date);
