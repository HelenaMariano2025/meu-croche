BEGIN;

ALTER TABLE public.projetos
ADD COLUMN tipo_lucro TEXT NOT NULL DEFAULT 'fixo',
ADD COLUMN valor_lucro NUMERIC(10, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_tipo_lucro_check
CHECK (tipo_lucro IN ('fixo', 'percentual'));

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_valor_lucro_check
CHECK (valor_lucro >= 0);

COMMENT ON COLUMN public.projetos.tipo_lucro IS
'Define se o lucro desejado é um valor fixo em reais ou um percentual sobre o custo dos materiais.';

COMMENT ON COLUMN public.projetos.valor_lucro IS
'Valor fixo em reais ou percentual de acréscimo sobre o custo dos materiais.';

COMMIT;
