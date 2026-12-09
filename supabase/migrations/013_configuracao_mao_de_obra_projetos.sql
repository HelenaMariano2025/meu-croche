BEGIN;

ALTER TABLE public.projetos
ADD COLUMN tipo_mao_obra TEXT,
ADD COLUMN valor_mao_obra NUMERIC(10, 2),
ADD COLUMN horas_trabalho_efetivo NUMERIC(10, 2),
ADD COLUMN dias_trabalho_efetivo INTEGER;

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_tipo_mao_obra_check
CHECK (
  tipo_mao_obra IS NULL
  OR tipo_mao_obra IN ('hora', 'dia')
);

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_valor_mao_obra_check
CHECK (
  (tipo_mao_obra IS NULL AND valor_mao_obra IS NULL)
  OR
  (
    tipo_mao_obra IS NOT NULL
    AND tipo_mao_obra IN ('hora', 'dia')
    AND valor_mao_obra IS NOT NULL
    AND valor_mao_obra >= 0
  )
);

ALTER TABLE public.projetos
ADD CONSTRAINT projetos_tempo_mao_obra_check
CHECK (
  (horas_trabalho_efetivo IS NULL OR horas_trabalho_efetivo >= 0)
  AND
  (dias_trabalho_efetivo IS NULL OR dias_trabalho_efetivo >= 0)
  AND
  (
    (
      tipo_mao_obra IS NULL
      AND horas_trabalho_efetivo IS NULL
      AND dias_trabalho_efetivo IS NULL
    )
    OR
    (
      tipo_mao_obra IS NOT NULL
      AND tipo_mao_obra = 'hora'
      AND horas_trabalho_efetivo IS NOT NULL
      AND dias_trabalho_efetivo IS NULL
    )
    OR
    (
      tipo_mao_obra IS NOT NULL
      AND tipo_mao_obra = 'dia'
      AND horas_trabalho_efetivo IS NULL
      AND dias_trabalho_efetivo IS NOT NULL
    )
  )
);

COMMENT ON COLUMN public.projetos.tipo_mao_obra IS
'Modalidade de remuneração da mão de obra: por hora ou por dia. NULL indica que não foi configurada.';

COMMENT ON COLUMN public.projetos.valor_mao_obra IS
'Valor da remuneração da mão de obra, em reais por hora ou por dia, conforme a modalidade configurada.';

COMMENT ON COLUMN public.projetos.horas_trabalho_efetivo IS
'Quantidade efetiva de horas trabalhadas no projeto, informada manualmente.';

COMMENT ON COLUMN public.projetos.dias_trabalho_efetivo IS
'Quantidade efetiva de dias trabalhados no projeto, informada manualmente.';

COMMIT;
