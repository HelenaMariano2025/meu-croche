BEGIN;

WITH produtos (
  nome,
  categoria,
  marca,
  composicao,
  peso_gramas,
  metragem_metros,
  preco_referencia,
  loja,
  produto_url
) AS (
  VALUES
    (
      'EuroRoma EcoAmigurumi 254m',
      'Fios',
      'EuroRoma',
      '85% algodão reciclado e 15% outras fibras',
      160,
      254,
      8.45,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/euroroma-linha-ecoamigurumi-254m'
    ),
    (
      'Círculo Cordonê 450m',
      'Linhas',
      'Círculo',
      '100% algodão mercerizado',
      100,
      450,
      22.50,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/circulo-cordone-450m'
    ),
    (
      'Círculo Fio Náutico Slim 3mm',
      'Fios',
      'Círculo',
      '100% polipropileno',
      400,
      278,
      38.99,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/circulo-fio-nautico-slim-3mm'
    ),
    (
      'Círculo Fio Náutico 5mm',
      'Fios',
      'Círculo',
      NULL,
      500,
      208,
      39.25,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/circulo-fio-nautico-5mm'
    ),
    (
      'Círculo Cléa Duplo 508m',
      'Linhas',
      'Círculo',
      '100% algodão mercerizado',
      150,
      508,
      19.45,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/circulo-linha-clea-duplo-508m-150g'
    ),
    (
      'Círculo Anne Brilho 500m',
      'Linhas',
      'Círculo',
      '95,7% algodão mercerizado e 4,3% fibra metalizada',
      150,
      500,
      26.60,
      'Sonho do Artesão',
      'https://sonhodoartesao.com.br/collections/linhas-e-fios-croche/products/linha-anne-brilho-500m-circulo'
    )
)

INSERT INTO public.catalogo_produtos (
  nome,
  categoria,
  marca,
  composicao,
  peso_gramas,
  metragem_metros,
  preco_referencia,
  loja,
  produto_url
)
SELECT
  p.nome,
  p.categoria,
  p.marca,
  p.composicao,
  p.peso_gramas,
  p.metragem_metros,
  p.preco_referencia,
  p.loja,
  p.produto_url
FROM produtos p
WHERE NOT EXISTS (
  SELECT 1
  FROM public.catalogo_produtos existente
  WHERE LOWER(existente.nome) = LOWER(p.nome)
    AND existente.loja = p.loja
);

COMMIT;