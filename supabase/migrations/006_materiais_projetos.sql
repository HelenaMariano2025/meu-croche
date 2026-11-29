BEGIN;

-- ============================================
-- 1. ADICIONAR MATERIAL A UM PROJETO
-- ============================================

CREATE OR REPLACE FUNCTION public.adicionar_material_projeto(
  p_projeto_id UUID,
  p_material_id UUID,
  p_quantidade NUMERIC
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario_id UUID;
  v_nome_projeto TEXT;
  v_id_vinculo UUID;
BEGIN
  v_usuario_id := (SELECT auth.uid());

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF p_quantidade IS NULL
    OR p_quantidade <= 0
    OR p_quantidade::TEXT IN ('NaN', 'Infinity', '-Infinity')
    OR p_quantidade <> ROUND(p_quantidade, 2)
  THEN
    RAISE EXCEPTION 'A quantidade deve ser maior que zero.';
  END IF;

  SELECT nome
  INTO v_nome_projeto
  FROM public.projetos
  WHERE id = p_projeto_id
    AND usuario_id = v_usuario_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Projeto não encontrado.';
  END IF;

  PERFORM 1
  FROM public.materiais
  WHERE id = p_material_id
    AND usuario_id = v_usuario_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Material não encontrado.';
  END IF;

  UPDATE public.materiais
  SET
    quantidade = quantidade - p_quantidade,
    atualizado_em = NOW()
  WHERE id = p_material_id
    AND usuario_id = v_usuario_id
    AND quantidade >= p_quantidade;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Estoque insuficiente para essa utilização.';
  END IF;

  INSERT INTO public.projeto_materiais (
    projeto_id,
    material_id,
    quantidade_usada
  )
  VALUES (
    p_projeto_id,
    p_material_id,
    p_quantidade
  )
  ON CONFLICT (projeto_id, material_id)
  DO UPDATE SET
    quantidade_usada =
      public.projeto_materiais.quantidade_usada + EXCLUDED.quantidade_usada,
    atualizado_em = NOW()
  RETURNING id INTO v_id_vinculo;

  INSERT INTO public.movimentacoes_estoque (
    material_id,
    usuario_id,
    tipo,
    quantidade,
    observacao
  )
  VALUES (
    p_material_id,
    v_usuario_id,
    'saida',
    p_quantidade,
    'Utilizado no projeto: ' || v_nome_projeto
  );

  RETURN v_id_vinculo;
END;
$$;

-- ============================================
-- 2. REMOVER MATERIAL E DEVOLVER AO ESTOQUE
-- ============================================

CREATE OR REPLACE FUNCTION public.remover_material_projeto(
  p_projeto_id UUID,
  p_material_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario_id UUID;
  v_nome_projeto TEXT;
  v_nome_material TEXT;
  v_quantidade_usada NUMERIC(10, 2);
BEGIN
  v_usuario_id := (SELECT auth.uid());

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  SELECT nome
  INTO v_nome_projeto
  FROM public.projetos
  WHERE id = p_projeto_id
    AND usuario_id = v_usuario_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Projeto não encontrado.';
  END IF;

 SELECT nome
 INTO v_nome_material
 FROM public.materiais
 WHERE id = p_material_id
   AND usuario_id = v_usuario_id
 FOR UPDATE;

 IF NOT FOUND THEN
   RAISE EXCEPTION 'Material não encontrado.';
 END IF;

 SELECT quantidade_usada
 INTO v_quantidade_usada
 FROM public.projeto_materiais
 WHERE projeto_id = p_projeto_id
   AND material_id = p_material_id
 FOR UPDATE;

 IF NOT FOUND THEN
   RAISE EXCEPTION 'Material não encontrado neste projeto.';
 END IF;

  DELETE FROM public.projeto_materiais
  WHERE projeto_id = p_projeto_id
   AND material_id = p_material_id;

  UPDATE public.materiais
  SET
    quantidade = quantidade + v_quantidade_usada,
    atualizado_em = NOW()
  WHERE id = p_material_id
    AND usuario_id = v_usuario_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Não foi possível devolver o material ao estoque.';
  END IF;

  INSERT INTO public.movimentacoes_estoque (
    material_id,
    usuario_id,
    tipo,
    quantidade,
    observacao
  )
  VALUES (
    p_material_id,
    v_usuario_id,
    'entrada',
    v_quantidade_usada,
    'Devolvido do projeto: ' || v_nome_projeto
      || ' (material: ' || v_nome_material || ')'
  );

  RETURN TRUE;
END;
$$;


-- ============================================
-- 3. ATUALIZAR QUANTIDADE DE MATERIAL NO PROJETO
-- ============================================

CREATE OR REPLACE FUNCTION public.atualizar_quantidade_material_projeto(
  p_projeto_id UUID,
  p_material_id UUID,
  p_nova_quantidade NUMERIC
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario_id UUID;
  v_nome_projeto TEXT;
  v_nome_material TEXT;
  v_quantidade_atual NUMERIC(10, 2);
  v_diferenca NUMERIC(10, 2);
  v_tipo_movimentacao TEXT;
BEGIN
  v_usuario_id := (SELECT auth.uid());

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF p_nova_quantidade IS NULL
    OR p_nova_quantidade <= 0
    OR p_nova_quantidade::TEXT IN ('NaN', 'Infinity', '-Infinity')
    OR p_nova_quantidade <> ROUND(p_nova_quantidade, 2)
  THEN
    RAISE EXCEPTION 'A quantidade deve ser maior que zero.';
  END IF;

  SELECT nome
  INTO v_nome_projeto
  FROM public.projetos
  WHERE id = p_projeto_id
    AND usuario_id = v_usuario_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Projeto não encontrado.';
  END IF;

  SELECT nome
  INTO v_nome_material
  FROM public.materiais
  WHERE id = p_material_id
    AND usuario_id = v_usuario_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Material não encontrado.';
  END IF;

  SELECT quantidade_usada
  INTO v_quantidade_atual
  FROM public.projeto_materiais
  WHERE projeto_id = p_projeto_id
    AND material_id = p_material_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Material não encontrado neste projeto.';
  END IF;

  v_diferenca := p_nova_quantidade - v_quantidade_atual;

  IF v_diferenca = 0 THEN
    RETURN TRUE;
  END IF;

  IF v_diferenca > 0 THEN
    UPDATE public.materiais
    SET
      quantidade = quantidade - v_diferenca,
      atualizado_em = NOW()
    WHERE id = p_material_id
      AND usuario_id = v_usuario_id
      AND quantidade >= v_diferenca;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Estoque insuficiente para essa utilização.';
    END IF;

    v_tipo_movimentacao := 'saida';
  ELSE
    UPDATE public.materiais
    SET
      quantidade = quantidade + ABS(v_diferenca),
      atualizado_em = NOW()
    WHERE id = p_material_id
      AND usuario_id = v_usuario_id;

    v_tipo_movimentacao := 'entrada';
  END IF;

  UPDATE public.projeto_materiais
  SET
    quantidade_usada = p_nova_quantidade,
    atualizado_em = NOW()
  WHERE projeto_id = p_projeto_id
    AND material_id = p_material_id;

  INSERT INTO public.movimentacoes_estoque (
    material_id,
    usuario_id,
    tipo,
    quantidade,
    observacao
  )
  VALUES (
    p_material_id,
    v_usuario_id,
    v_tipo_movimentacao,
    ABS(v_diferenca),
    CASE
      WHEN v_tipo_movimentacao = 'saida'
        THEN 'Acréscimo de material no projeto: ' || v_nome_projeto
      ELSE 'Devolução parcial de material do projeto: ' || v_nome_projeto
    END
    || ' (material: ' || v_nome_material || ')'
  );

  RETURN TRUE;
END;
$$;

-- ============================================
-- 4. PERMISSÕES DAS FUNÇÕES
-- ============================================

REVOKE ALL ON FUNCTION public.adicionar_material_projeto(UUID, UUID, NUMERIC)
FROM PUBLIC;

REVOKE ALL ON FUNCTION public.remover_material_projeto(UUID, UUID)
FROM PUBLIC;

REVOKE ALL ON FUNCTION public.atualizar_quantidade_material_projeto(UUID, UUID, NUMERIC)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.adicionar_material_projeto(UUID, UUID, NUMERIC)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.remover_material_projeto(UUID, UUID)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.atualizar_quantidade_material_projeto(UUID, UUID, NUMERIC)
TO authenticated;

COMMIT;