BEGIN;

ALTER TABLE public.projetos
ADD COLUMN data_conclusao DATE,
ADD COLUMN dias_trabalho_manual INTEGER;

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_dias_trabalho_manual_check
CHECK (
  dias_trabalho_manual IS NULL
  OR dias_trabalho_manual >= 0
);

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_periodo_datas_check
CHECK (
  data_inicio IS NULL
  OR data_conclusao IS NULL
  OR data_conclusao >= data_inicio
);

COMMENT ON COLUMN public.projetos.data_conclusao IS
'Data em que a produção do projeto foi concluída.';

COMMENT ON COLUMN public.projetos.dias_trabalho_manual IS
'Quantidade manual de dias de trabalho. NULL indica uso do cálculo automático.';

COMMIT;
