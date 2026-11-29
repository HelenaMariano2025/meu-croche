BEGIN;

ALTER TABLE public.etapas_projeto
ADD COLUMN foto_url TEXT;

COMMIT;