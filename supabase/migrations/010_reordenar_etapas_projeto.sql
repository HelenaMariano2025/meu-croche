CREATE OR REPLACE FUNCTION public.reordenar_etapas_projeto(
  p_projeto_id UUID,
  p_etapas_ids UUID[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_usuario_id UUID;
  v_quantidade_etapas BIGINT;
  v_quantidade_ids BIGINT;
  v_quantidade_ids_unicos BIGINT;
BEGIN
  v_usuario_id := auth.uid();

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF p_projeto_id IS NULL OR p_etapas_ids IS NULL THEN
    RAISE EXCEPTION 'Dados de reordenação inválidos.';
  END IF;

  IF cardinality(p_etapas_ids) = 0 THEN
    RAISE EXCEPTION 'A lista de etapas não pode estar vazia.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.projetos
    WHERE id = p_projeto_id
      AND usuario_id = v_usuario_id
  ) THEN
    RAISE EXCEPTION 'Projeto não encontrado ou sem permissão.';
  END IF;

  SELECT COUNT(*)
  INTO v_quantidade_etapas
  FROM public.etapas_projeto
  WHERE projeto_id = p_projeto_id;

  SELECT
    COUNT(*),
    COUNT(DISTINCT etapa_id)
  INTO
    v_quantidade_ids,
    v_quantidade_ids_unicos
  FROM unnest(p_etapas_ids) AS ids(etapa_id);

  IF v_quantidade_ids <> v_quantidade_ids_unicos THEN
    RAISE EXCEPTION 'A lista contém etapas duplicadas.';
  END IF;

  IF v_quantidade_ids <> v_quantidade_etapas THEN
    RAISE EXCEPTION 'A lista não corresponde a todas as etapas do projeto.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(p_etapas_ids) AS ids(etapa_id)
    LEFT JOIN public.etapas_projeto AS etapa
      ON etapa.id = ids.etapa_id
     AND etapa.projeto_id = p_projeto_id
    WHERE etapa.id IS NULL
  ) THEN
    RAISE EXCEPTION 'A lista contém etapas inválidas.';
  END IF;

  UPDATE public.etapas_projeto AS etapa
  SET ordem = ids.nova_ordem - 1
  FROM unnest(p_etapas_ids) WITH ORDINALITY
    AS ids(etapa_id, nova_ordem)
  WHERE etapa.id = ids.etapa_id
    AND etapa.projeto_id = p_projeto_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reordenar_etapas_projeto(UUID, UUID[])
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.reordenar_etapas_projeto(UUID, UUID[])
TO authenticated;
