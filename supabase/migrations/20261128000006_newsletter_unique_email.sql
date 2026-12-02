-- The newsletter API upserts on `email` (ON CONFLICT (email)), which needs a
-- real unique constraint on the column, not an expression index. Emails are
-- normalised to lower case by the API; the CHECK keeps the data consistent.

update public.newsletter_subscribers set email = lower(email) where email <> lower(email);

alter table public.newsletter_subscribers
  add constraint newsletter_subscribers_email_lowercase check (email = lower(email));

alter table public.newsletter_subscribers
  add constraint newsletter_subscribers_email_key unique (email);

drop index if exists public.newsletter_email_uidx;
