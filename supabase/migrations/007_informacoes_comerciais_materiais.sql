BEGIN;

ALTER TABLE public.materiais
ADD COLUMN marca TEXT,
ADD COLUMN composicao TEXT,
ADD COLUMN peso_gramas NUMERIC(10, 2),
ADD COLUMN metragem_metros NUMERIC(10, 2),
ADD COLUMN cor TEXT,
ADD COLUMN preco_referencia NUMERIC(10, 2),
ADD COLUMN preco_pago NUMERIC(10, 2),
ADD COLUMN loja TEXT,
ADD COLUMN produto_url TEXT,
ADD COLUMN imagem_url TEXT;

ALTER TABLE public.materiais
ADD CONSTRAINT materiais_peso_gramas_check
CHECK (peso_gramas IS NULL OR peso_gramas > 0),

ADD CONSTRAINT materiais_metragem_metros_check
CHECK (metragem_metros IS NULL OR metragem_metros > 0),

ADD CONSTRAINT materiais_preco_referencia_check
CHECK (preco_referencia IS NULL OR preco_referencia >= 0),

ADD CONSTRAINT materiais_preco_pago_check
CHECK (preco_pago IS NULL OR preco_pago >= 0);

COMMIT;