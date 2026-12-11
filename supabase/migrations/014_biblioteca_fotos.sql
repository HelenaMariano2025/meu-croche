BEGIN;

CREATE TABLE public.fotos_biblioteca (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.perfis(id) ON DELETE CASCADE,
  caminho_arquivo TEXT NOT NULL,
  legenda TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fotos_biblioteca_usuario_id_criado_em
ON public.fotos_biblioteca(usuario_id, criado_em DESC);

ALTER TABLE public.fotos_biblioteca ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar suas imagens da Biblioteca"
ON public.fotos_biblioteca FOR SELECT TO authenticated
USING (usuario_id = (SELECT auth.uid()));

CREATE POLICY "Usuário pode cadastrar imagens na própria Biblioteca"
ON public.fotos_biblioteca FOR INSERT TO authenticated
WITH CHECK (usuario_id = (SELECT auth.uid()));

CREATE POLICY "Usuário pode excluir imagens da própria Biblioteca"
ON public.fotos_biblioteca FOR DELETE TO authenticated
USING (usuario_id = (SELECT auth.uid()));

-- Transfere as imagens existentes da galeria dos projetos para a Biblioteca,
-- preservando os arquivos já armazenados e seus proprietários.
INSERT INTO public.fotos_biblioteca (usuario_id, caminho_arquivo, legenda, criado_em)
SELECT p.usuario_id, fg.caminho_arquivo, fg.legenda, fg.criado_em
FROM public.fotos_galeria fg
JOIN public.projetos p ON p.id = fg.projeto_id;

DROP TABLE public.fotos_galeria;

COMMIT;
