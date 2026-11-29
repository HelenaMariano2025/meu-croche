-- ============================================
-- 1. TABELA DE MOVIMENTAÇÕES DO ESTOQUE
-- ============================================

CREATE TABLE public.movimentacoes_estoque (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  material_id UUID NOT NULL
    REFERENCES public.materiais(id) ON DELETE CASCADE,

  usuario_id UUID NOT NULL
    REFERENCES public.perfis(id) ON DELETE CASCADE,

  tipo TEXT NOT NULL
    CHECK (tipo IN ('entrada', 'saida')),

  quantidade NUMERIC(10, 2) NOT NULL
    CHECK (
      quantidade > 0
      AND quantidade <> 'NaN'::NUMERIC
      AND quantidade <> 'Infinity'::NUMERIC
      AND quantidade <> '-Infinity'::NUMERIC
    ),

  observacao TEXT,

  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_movimentacoes_usuario_material
ON public.movimentacoes_estoque (
  usuario_id,
  material_id,
  criado_em DESC
);

-- ============================================
-- 2. SEGURANÇA DA TABELA
-- ============================================

ALTER TABLE public.movimentacoes_estoque
ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar suas movimentações"
ON public.movimentacoes_estoque
FOR SELECT
TO authenticated
USING (auth.uid() = usuario_id);

-- ============================================
-- 3. FUNÇÃO PARA REGISTRAR MOVIMENTAÇÕES
-- ============================================

CREATE OR REPLACE FUNCTION public.registrar_movimentacao_estoque(
  p_material_id UUID,
  p_tipo TEXT,
  p_quantidade NUMERIC,
  p_observacao TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_usuario_id UUID;
  v_movimentacao_id UUID;
BEGIN
  v_usuario_id := auth.uid();

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF p_tipo IS NULL OR p_tipo NOT IN ('entrada', 'saida') THEN
    RAISE EXCEPTION 'Tipo de movimentação inválido.';
  END IF;

  IF p_quantidade IS NULL
    OR p_quantidade <= 0
    OR p_quantidade::TEXT IN ('NaN', 'Infinity', '-Infinity')
  THEN
    RAISE EXCEPTION 'A quantidade deve ser maior que zero.';
  END IF;

  UPDATE public.materiais
  SET
    quantidade = quantidade +
      CASE
        WHEN p_tipo = 'entrada' THEN p_quantidade
        ELSE -p_quantidade
      END,
    atualizado_em = NOW()
  WHERE id = p_material_id
    AND usuario_id = v_usuario_id
    AND (
      p_tipo = 'entrada'
      OR quantidade >= p_quantidade
    );

  IF NOT FOUND THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.materiais
      WHERE id = p_material_id
        AND usuario_id = v_usuario_id
    ) THEN
      RAISE EXCEPTION 'Material não encontrado.';
    ELSE
      RAISE EXCEPTION 'Estoque insuficiente para essa saída.';
    END IF;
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
    p_tipo,
    p_quantidade,
    NULLIF(TRIM(p_observacao), '')
  )
  RETURNING id INTO v_movimentacao_id;

  RETURN v_movimentacao_id;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_movimentacao_estoque(
  UUID, TEXT, NUMERIC, TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.registrar_movimentacao_estoque(
  UUID, TEXT, NUMERIC, TEXT
) TO authenticated;