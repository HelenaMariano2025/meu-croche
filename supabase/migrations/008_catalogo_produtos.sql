BEGIN;

-- ============================================
-- 1. CATÁLOGO DE PRODUTOS
-- ============================================

CREATE TABLE public.catalogo_produtos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  nome TEXT NOT NULL,
  categoria TEXT NOT NULL,
  marca TEXT,
  composicao TEXT,

  peso_gramas NUMERIC(10, 2),
  metragem_metros NUMERIC(10, 2),
  cor TEXT,

  preco_referencia NUMERIC(10, 2),

  loja TEXT,
  produto_url TEXT,
  imagem_url TEXT,

  ativo BOOLEAN NOT NULL DEFAULT TRUE,

  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT catalogo_produtos_nome_check
    CHECK (TRIM(nome) <> ''),

  CONSTRAINT catalogo_produtos_categoria_check
    CHECK (TRIM(categoria) <> ''),

  CONSTRAINT catalogo_produtos_peso_check
    CHECK (peso_gramas IS NULL OR peso_gramas > 0),

  CONSTRAINT catalogo_produtos_metragem_check
    CHECK (metragem_metros IS NULL OR metragem_metros > 0),

  CONSTRAINT catalogo_produtos_preco_check
    CHECK (preco_referencia IS NULL OR preco_referencia >= 0)
);

-- ============================================
-- 2. ÍNDICES PARA PESQUISA
-- ============================================

CREATE INDEX idx_catalogo_produtos_nome
ON public.catalogo_produtos (nome);

CREATE INDEX idx_catalogo_produtos_categoria
ON public.catalogo_produtos (categoria);

CREATE INDEX idx_catalogo_produtos_marca
ON public.catalogo_produtos (marca);

-- ============================================
-- 3. PERMISSÕES
-- ============================================

ALTER TABLE public.catalogo_produtos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários autenticados podem consultar o catálogo"
ON public.catalogo_produtos
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

GRANT SELECT ON public.catalogo_produtos TO authenticated;

REVOKE INSERT, UPDATE, DELETE
ON public.catalogo_produtos
FROM anon, authenticated;

COMMIT;