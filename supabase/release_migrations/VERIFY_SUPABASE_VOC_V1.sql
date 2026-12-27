-- Must be run on the target test database after applying migration.
SELECT relrowsecurity FROM pg_class WHERE oid = 'public.voc_responses'::regclass;
SELECT role_name, privilege, has_table_privilege(role_name,'public.voc_responses',privilege) AS allowed
FROM (VALUES ('anon'),('authenticated'),('service_role')) AS roles(role_name)
CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) AS rights(privilege);
-- Expected: anon/authenticated all false; service_role SELECT/INSERT/DELETE true, UPDATE false.
SELECT count(*) AS policies FROM pg_policies WHERE schemaname='public' AND tablename='voc_responses';
-- Expected: zero. No test insert on production.
