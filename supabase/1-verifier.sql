-- Lecture seule : montre les règles actuelles et l'état de la protection. Ne modifie rien.
select 'regle' as type, schemaname || '.' || tablename || ' : ' || policyname as nom, cmd || ' ' || roles::text as detail
from pg_policies where schemaname in ('public','storage')
union all
select 'RLS', relname::text, case when relrowsecurity then 'activée' else 'DESACTIVEE' end
from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'
order by 1, 2;
