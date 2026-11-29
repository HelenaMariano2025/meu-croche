
BEGIN;

-- ============================================
-- 1. PROGRESSO DOS PROJETOS
-- ============================================

ALTER TABLE public.projetos
ADD COLUMN progresso INTEGER NOT NULL DEFAULT 0
CHECK (progresso BETWEEN 0 AND 100);

-- ============================================
-- 2. ETAPAS DOS PROJETOS
-- ============================================

CREATE TABLE public.etapas_projeto (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id UUID NOT NULL
    REFERENCES public.projetos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL CHECK (length(trim(nome)) > 0),
  descricao TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  concluida BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_etapas_projeto_projeto_id
ON public.etapas_projeto(projeto_id);

ALTER TABLE public.etapas_projeto ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar etapas dos próprios projetos"
ON public.etapas_projeto
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = etapas_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode cadastrar etapas nos próprios projetos"
ON public.etapas_projeto
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = etapas_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode atualizar etapas dos próprios projetos"
ON public.etapas_projeto
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = etapas_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = etapas_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode excluir etapas dos próprios projetos"
ON public.etapas_projeto
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = etapas_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

-- ============================================
-- 3. DIÁRIO DOS PROJETOS
-- ============================================

CREATE TABLE public.diario_projeto (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id UUID NOT NULL
    REFERENCES public.projetos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) > 0),
  descricao TEXT NOT NULL CHECK (length(trim(descricao)) > 0),
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_diario_projeto_projeto_id_data
ON public.diario_projeto(projeto_id, data_registro DESC, criado_em DESC);

ALTER TABLE public.diario_projeto ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar diário dos próprios projetos"
ON public.diario_projeto
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = diario_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode cadastrar registros nos próprios projetos"
ON public.diario_projeto
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = diario_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode atualizar diário dos próprios projetos"
ON public.diario_projeto
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = diario_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = diario_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode excluir registros dos próprios projetos"
ON public.diario_projeto
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = diario_projeto.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

-- ============================================
-- 4. GALERIA DOS PROJETOS
-- ============================================

CREATE TABLE public.fotos_galeria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id UUID NOT NULL
    REFERENCES public.projetos(id) ON DELETE CASCADE,
  caminho_arquivo TEXT NOT NULL,
  legenda TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fotos_galeria_projeto_id
ON public.fotos_galeria(projeto_id);

ALTER TABLE public.fotos_galeria ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar fotos dos próprios projetos"
ON public.fotos_galeria
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = fotos_galeria.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode cadastrar fotos nos próprios projetos"
ON public.fotos_galeria
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = fotos_galeria.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode excluir fotos dos próprios projetos"
ON public.fotos_galeria
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    WHERE p.id = fotos_galeria.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
  )
);

-- ============================================
-- 5. MATERIAIS UTILIZADOS NOS PROJETOS
-- ============================================

CREATE TABLE public.projeto_materiais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  projeto_id UUID NOT NULL
    REFERENCES public.projetos(id) ON DELETE CASCADE,
  material_id UUID NOT NULL
    REFERENCES public.materiais(id) ON DELETE CASCADE,
  quantidade_usada NUMERIC(10, 2) NOT NULL
    CHECK (quantidade_usada > 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT projeto_material_unico
    UNIQUE (projeto_id, material_id)
);

CREATE INDEX idx_projeto_materiais_projeto_id
ON public.projeto_materiais(projeto_id);

CREATE INDEX idx_projeto_materiais_material_id
ON public.projeto_materiais(material_id);

ALTER TABLE public.projeto_materiais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário pode visualizar materiais dos próprios projetos"
ON public.projeto_materiais
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    JOIN public.materiais m ON m.id = projeto_materiais.material_id
    WHERE p.id = projeto_materiais.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
      AND m.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode associar materiais aos próprios projetos"
ON public.projeto_materiais
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    JOIN public.materiais m ON m.id = projeto_materiais.material_id
    WHERE p.id = projeto_materiais.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
      AND m.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode atualizar materiais dos próprios projetos"
ON public.projeto_materiais
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    JOIN public.materiais m ON m.id = projeto_materiais.material_id
    WHERE p.id = projeto_materiais.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
      AND m.usuario_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    JOIN public.materiais m ON m.id = projeto_materiais.material_id
    WHERE p.id = projeto_materiais.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
      AND m.usuario_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Usuário pode remover materiais dos próprios projetos"
ON public.projeto_materiais
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.projetos p
    JOIN public.materiais m ON m.id = projeto_materiais.material_id
    WHERE p.id = projeto_materiais.projeto_id
      AND p.usuario_id = (SELECT auth.uid())
      AND m.usuario_id = (SELECT auth.uid())
  )
);

COMMIT;
