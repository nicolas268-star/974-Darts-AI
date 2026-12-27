-- Draft release migration; apply ONLY to an isolated database for qualification first.
BEGIN;
CREATE TABLE public.voc_responses (
 id uuid PRIMARY KEY,
 campaign_id text NOT NULL CHECK (campaign_id ~ '^[a-z0-9][a-z0-9_-]{0,47}$'),
 version smallint NOT NULL CHECK (version = 1),
 submitted_day date NOT NULL DEFAULT ((now() AT TIME ZONE 'Indian/Reunion')::date),
 answers jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'object' AND octet_length(answers::text) <= 16384)
);
CREATE INDEX voc_responses_campaign_idx ON public.voc_responses (campaign_id, version, id);
CREATE INDEX voc_responses_retention_idx ON public.voc_responses (submitted_day);
ALTER TABLE public.voc_responses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.voc_responses FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, DELETE ON TABLE public.voc_responses TO service_role;
-- No RLS policy allows anon or authenticated access. All access goes through
-- the server-only writer or sole-administrator API. No new public RPC.
COMMENT ON TABLE public.voc_responses IS 'Confidential survey answers; no account or licence linkage. Retention subject to approved purge policy.';
COMMIT;
