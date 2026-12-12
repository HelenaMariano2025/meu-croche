BEGIN;

-- ============================================
-- EVOLUÇÃO DA BIBLIOTECA (COMPATÍVEL COM 014)
-- Acrescenta suporte a links, arquivos/PDFs,
-- anotações, títulos, categorias e edição.
-- ============================================

ALTER TABLE public.fotos_biblioteca
  ALTER COLUMN caminho_arquivo DROP NOT NULL;

ALTER TABLE public.fotos_biblioteca
  ADD COLUMN tipo TEXT NOT NULL DEFAULT 'imagem'
    CHECK (tipo IN ('imagem', 'link', 'arquivo', 'anotacao')),
  ADD COLUMN titulo TEXT,
  ADD COLUMN categoria TEXT,
  ADD COLUMN url TEXT,
  ADD COLUMN conteudo TEXT,
  ADD COLUMN bucket_arquivo TEXT NOT NULL DEFAULT 'fotos-projetos',
  ADD COLUMN nome_arquivo TEXT,
  ADD COLUMN tipo_mime TEXT,
  ADD COLUMN tamanho_bytes BIGINT
    CHECK (tamanho_bytes IS NULL OR tamanho_bytes > 0),
  ADD COLUMN atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.fotos_biblioteca
  ADD CONSTRAINT fotos_biblioteca_dados_por_tipo_check CHECK (
    (tipo = 'imagem' AND caminho_arquivo IS NOT NULL AND length(trim(caminho_arquivo)) > 0)
    OR (tipo = 'arquivo' AND caminho_arquivo IS NOT NULL AND length(trim(caminho_arquivo)) > 0)
    OR (tipo = 'link' AND url IS NOT NULL AND length(trim(url)) > 0 AND titulo IS NOT NULL AND length(trim(titulo)) > 0)
    OR (tipo = 'anotacao' AND titulo IS NOT NULL AND length(trim(titulo)) > 0 AND conteudo IS NOT NULL AND length(trim(conteudo)) > 0)
  );

CREATE INDEX idx_fotos_biblioteca_usuario_tipo_criado_em
ON public.fotos_biblioteca(usuario_id, tipo, criado_em DESC);

CREATE INDEX idx_fotos_biblioteca_usuario_categoria
ON public.fotos_biblioteca(usuario_id, categoria);

CREATE POLICY "Usuário pode atualizar referências da própria Biblioteca"
ON public.fotos_biblioteca
FOR UPDATE TO authenticated
USING (usuario_id = (SELECT auth.uid()))
WITH CHECK (usuario_id = (SELECT auth.uid()));

COMMIT;
