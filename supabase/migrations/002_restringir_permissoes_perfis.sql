BEGIN;

-- Remove as permissões atuais de anon e authenticated.
REVOKE ALL PRIVILEGES
ON TABLE public.perfis
FROM anon, authenticated;

-- Remove também as permissões concedidas diretamente às colunas.
REVOKE ALL PRIVILEGES (id, nome, tipo_usuario, criado_em)
ON TABLE public.perfis
FROM anon, authenticated;

-- Permite que usuários autenticados consultem seus próprios perfis.
GRANT SELECT
ON TABLE public.perfis
TO authenticated;

COMMIT;
