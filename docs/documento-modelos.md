# Modelos — Meu Crochê

## 1. Visão geral do modelo de dados

O banco de dados do Meu Crochê utiliza PostgreSQL por meio do Supabase. O modelo organiza os dados de usuários, projetos, etapas, registros de acompanhamento, fotos, materiais, movimentações de estoque, vínculos entre materiais e projetos e produtos de catálogo.

As tabelas e os atributos abaixo foram conferidos nas migrações SQL presentes em `supabase/migrations/001` a `009`.

## 2. Entidades e atributos

### 2.1. `perfis`

Armazena os dados de perfil associados às contas autenticadas.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do perfil | UUID, PK e FK para `auth.users(id)`, `ON DELETE CASCADE` |
| `nome` | Nome do usuário | TEXT, obrigatório |
| `tipo_usuario` | Tipo do usuário | TEXT, obrigatório, padrão `comum`, valores permitidos: `comum` ou `admin` |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |

O perfil é criado automaticamente após a inserção de uma conta em `auth.users`, por meio da função e do gatilho `criar_perfil_usuario` / `ao_criar_usuario`.

### 2.2. `projetos`

Armazena os projetos de crochê de cada usuário.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do projeto | UUID, PK, padrão `gen_random_uuid()` |
| `usuario_id` | Usuário proprietário | UUID, FK para `perfis(id)`, obrigatório, `ON DELETE CASCADE` |
| `nome` | Nome do projeto | TEXT, obrigatório |
| `categoria` | Categoria do projeto | TEXT, obrigatório |
| `status` | Situação do projeto | TEXT, obrigatório, padrão `nao_iniciado`; valores: `nao_iniciado`, `em_andamento`, `concluido` |
| `data_inicio` | Data de início | DATE |
| `observacoes` | Observações gerais | TEXT |
| `foto_url` | URL da foto de capa | TEXT |
| `progresso` | Percentual de progresso | INTEGER, obrigatório, padrão `0`, entre `0` e `100` |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |

### 2.3. `etapas_projeto`

Representa as etapas que compõem um projeto.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador da etapa | UUID, PK, padrão `gen_random_uuid()` |
| `projeto_id` | Projeto ao qual pertence | UUID, FK para `projetos(id)`, obrigatório, `ON DELETE CASCADE` |
| `nome` | Nome da etapa | TEXT, obrigatório e não pode ser vazio |
| `descricao` | Descrição da etapa | TEXT |
| `ordem` | Posição da etapa na sequência | INTEGER, obrigatório, padrão `0` |
| `concluida` | Indica se a etapa foi concluída | BOOLEAN, obrigatório, padrão `FALSE` |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |
| `foto_url` | URL da foto associada à etapa | TEXT, adicionada pela migração `004` |

### 2.4. `diario_projeto`

Armazena registros textuais sobre o desenvolvimento de um projeto.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do registro | UUID, PK, padrão `gen_random_uuid()` |
| `projeto_id` | Projeto relacionado | UUID, FK para `projetos(id)`, obrigatório, `ON DELETE CASCADE` |
| `titulo` | Título do registro | TEXT, obrigatório e não pode ser vazio |
| `descricao` | Descrição do registro | TEXT, obrigatório e não pode ser vazio |
| `data_registro` | Data do registro | DATE, obrigatório, padrão `CURRENT_DATE` |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |

### 2.5. `fotos_biblioteca`

Armazena as imagens de referência adicionadas pelo usuário à sua Biblioteca pessoal, independentemente dos projetos.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador da imagem | UUID, PK, padrão `gen_random_uuid()` |
| `usuario_id` | Usuário proprietário | UUID, FK para `perfis(id)`, obrigatório, `ON DELETE CASCADE` |
| `caminho_arquivo` | Caminho do arquivo armazenado | TEXT, obrigatório |
| `legenda` | Legenda da imagem | TEXT |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |

Os arquivos são armazenados no bucket privado `fotos-projetos`, no diretório individual do usuário. A Biblioteca utiliza a tabela `fotos_biblioteca`, que associa diretamente cada imagem ao seu proprietário.

### 2.6. `materiais`

Armazena os materiais pertencentes a cada usuário e as informações de estoque.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do material | UUID, PK, padrão `gen_random_uuid()` |
| `usuario_id` | Usuário proprietário | UUID, FK para `perfis(id)`, obrigatório, `ON DELETE CASCADE` |
| `nome` | Nome do material | TEXT, obrigatório |
| `categoria` | Categoria do material | TEXT, obrigatório |
| `quantidade` | Quantidade disponível | NUMERIC(10,2), obrigatório, padrão `0`, maior ou igual a `0` |
| `unidade` | Unidade de medida | TEXT, obrigatório |
| `quantidade_minima` | Limite mínimo de estoque | NUMERIC(10,2), obrigatório, padrão `1`, maior ou igual a `0` |
| `observacoes` | Observações | TEXT |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |
| `marca` | Marca do material | TEXT, opcional |
| `composicao` | Composição do material | TEXT, opcional |
| `peso_gramas` | Peso em gramas | NUMERIC(10,2), opcional, quando informado deve ser maior que `0` |
| `metragem_metros` | Metragem em metros | NUMERIC(10,2), opcional, quando informada deve ser maior que `0` |
| `cor` | Cor do material | TEXT, opcional |
| `preco_referencia` | Preço de referência | NUMERIC(10,2), opcional, maior ou igual a `0` |
| `preco_pago` | Preço efetivamente pago | NUMERIC(10,2), opcional, maior ou igual a `0` |
| `loja` | Loja onde o produto é vendido | TEXT, opcional |
| `produto_url` | Endereço do produto | TEXT, opcional |
| `imagem_url` | URL da imagem do material | TEXT, opcional |

Os campos comerciais foram acrescentados pela migração `007_informacoes_comerciais_materiais.sql`.

### 2.7. `movimentacoes_estoque`

Registra entradas e saídas de materiais do estoque.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador da movimentação | UUID, PK, padrão `gen_random_uuid()` |
| `material_id` | Material movimentado | UUID, FK para `materiais(id)`, obrigatório, `ON DELETE CASCADE` |
| `usuario_id` | Usuário responsável | UUID, FK para `perfis(id)`, obrigatório, `ON DELETE CASCADE` |
| `tipo` | Tipo da movimentação | TEXT, obrigatório; valores: `entrada` ou `saida` |
| `quantidade` | Quantidade movimentada | NUMERIC(10,2), obrigatória, maior que `0` |
| `observacao` | Observação da movimentação | TEXT |
| `criado_em` | Data e hora da movimentação | TIMESTAMPTZ, padrão `NOW()` |

A função SQL `registrar_movimentacao_estoque` atualiza a quantidade do material e registra a movimentação. Para saídas, verifica se há estoque suficiente antes de efetivar a operação.

### 2.8. `projeto_materiais`

Tabela associativa que representa o relacionamento muitos-para-muitos entre projetos e materiais.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do vínculo | UUID, PK, padrão `gen_random_uuid()` |
| `projeto_id` | Projeto relacionado | UUID, FK para `projetos(id)`, obrigatório, `ON DELETE CASCADE` |
| `material_id` | Material relacionado | UUID, FK para `materiais(id)`, obrigatório, `ON DELETE CASCADE` |
| `quantidade_usada` | Quantidade do material utilizada no projeto | NUMERIC(10,2), obrigatória, maior que `0` |
| `criado_em` | Data e hora de criação do vínculo | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |

A combinação `(projeto_id, material_id)` possui restrição `UNIQUE`, impedindo mais de um vínculo para o mesmo par de projeto e material. As funções SQL de inclusão, atualização e remoção do vínculo ajustam o estoque e registram as movimentações correspondentes.

### 2.9. `catalogo_produtos`

Armazena produtos pré-cadastrados que podem servir de referência no formulário de materiais.

| Atributo | Descrição | Restrições |
|---|---|---|
| `id` | Identificador do produto | UUID, PK, padrão `gen_random_uuid()` |
| `nome` | Nome do produto | TEXT, obrigatório e não pode ser vazio |
| `categoria` | Categoria do produto | TEXT, obrigatório e não pode ser vazia |
| `marca` | Marca | TEXT |
| `composicao` | Composição | TEXT |
| `peso_gramas` | Peso em gramas | NUMERIC(10,2), opcional, maior que `0` quando informado |
| `metragem_metros` | Metragem em metros | NUMERIC(10,2), opcional, maior que `0` quando informada |
| `cor` | Cor | TEXT |
| `preco_referencia` | Preço de referência | NUMERIC(10,2), opcional, maior ou igual a `0` |
| `loja` | Loja | TEXT |
| `produto_url` | Endereço do produto | TEXT |
| `imagem_url` | URL da imagem | TEXT |
| `ativo` | Indica se o produto está ativo | BOOLEAN, obrigatório, padrão `TRUE` |
| `criado_em` | Data e hora de criação | TIMESTAMPTZ, padrão `NOW()` |
| `atualizado_em` | Data e hora da última atualização | TIMESTAMPTZ, padrão `NOW()` |

O catálogo possui política de leitura para usuários autenticados. As migrações não definem uma chave estrangeira entre `catalogo_produtos` e `materiais`: a seleção de um produto serve para preencher informações do cadastro, sem criar vínculo persistente entre as tabelas.

## 3. Relacionamentos e cardinalidades

| Entidade de origem | Relacionamento | Entidade de destino | Cardinalidade |
|---|---|---|---|
| `perfis` | possui | `projetos` | 1:N |
| `perfis` | possui | `materiais` | 1:N |
| `projetos` | possui | `etapas_projeto` | 1:N |
| `projetos` | possui | `diario_projeto` | 1:N |
| `perfis` | possui | `fotos_biblioteca` | 1:N |
| `projetos` | associa-se a | `materiais` | N:N, por meio de `projeto_materiais` |
| `materiais` | registra | `movimentacoes_estoque` | 1:N |

O relacionamento N:N entre projetos e materiais é resolvido pela tabela associativa `projeto_materiais`, que armazena também a quantidade utilizada.

O catálogo de produtos não possui relacionamento referencial com `materiais` nas migrações atuais. Ele funciona como fonte de dados para auxiliar o preenchimento do cadastro.

## 4. Diagrama entidade-relacionamento

```mermaid
erDiagram
    PERFIS ||--o{ PROJETOS : possui
    PERFIS ||--o{ MATERIAIS : possui

    PROJETOS ||--o{ ETAPAS_PROJETO : possui
    PROJETOS ||--o{ DIARIO_PROJETO : registra
    PERFIS ||--o{ FOTOS_BIBLIOTECA : possui

    PROJETOS ||--o{ PROJETO_MATERIAIS : utiliza
    MATERIAIS ||--o{ PROJETO_MATERIAIS : participa

    MATERIAIS ||--o{ MOVIMENTACOES_ESTOQUE : registra

    PERFIS {
        uuid id PK
        text nome
        text tipo_usuario
        timestamptz criado_em
    }

    PROJETOS {
        uuid id PK
        uuid usuario_id FK
        text nome
        text categoria
        text status
        date data_inicio
        text observacoes
        text foto_url
        integer progresso
        timestamptz criado_em
        timestamptz atualizado_em
    }

    ETAPAS_PROJETO {
        uuid id PK
        uuid projeto_id FK
        text nome
        text descricao
        integer ordem
        boolean concluida
        text foto_url
        timestamptz criado_em
        timestamptz atualizado_em
    }

    DIARIO_PROJETO {
        uuid id PK
        uuid projeto_id FK
        text titulo
        text descricao
        date data_registro
        timestamptz criado_em
        timestamptz atualizado_em
    }

    FOTOS_BIBLIOTECA {
        uuid id PK
        uuid usuario_id FK
        text caminho_arquivo
        text legenda
        timestamptz criado_em
    }

    MATERIAIS {
        uuid id PK
        uuid usuario_id FK
        text nome
        text categoria
        numeric quantidade
        text unidade
        numeric quantidade_minima
        text observacoes
        text marca
        text composicao
        numeric peso_gramas
        numeric metragem_metros
        text cor
        numeric preco_referencia
        numeric preco_pago
        text loja
        text produto_url
        text imagem_url
        timestamptz criado_em
        timestamptz atualizado_em
    }

    MOVIMENTACOES_ESTOQUE {
        uuid id PK
        uuid material_id FK
        uuid usuario_id FK
        text tipo
        numeric quantidade
        text observacao
        timestamptz criado_em
    }

    PROJETO_MATERIAIS {
        uuid id PK
        uuid projeto_id FK
        uuid material_id FK
        numeric quantidade_usada
        timestamptz criado_em
        timestamptz atualizado_em
    }
```

`catalogo_produtos` não aparece ligado às demais entidades no diagrama porque não há chave estrangeira que estabeleça esse relacionamento no banco atual.

## 5. Regras e integridade dos dados

- As tabelas de dados pessoais e operacionais utilizam UUIDs como identificadores.
- Projetos e materiais pertencem a um perfil por meio de `usuario_id`.
- As tabelas dependentes de projetos utilizam chaves estrangeiras com `ON DELETE CASCADE`.
- A quantidade de materiais não pode ser negativa.
- A quantidade mínima de estoque não pode ser negativa.
- Quantidades registradas em movimentações e vínculos com projetos devem ser maiores que zero.
- O tipo de movimentação aceita somente `entrada` ou `saida`.
- O status do projeto aceita somente `nao_iniciado`, `em_andamento` ou `concluido`.
- O progresso armazenado em `projetos.progresso` deve estar entre `0` e `100`.
- A combinação de projeto e material em `projeto_materiais` é única.
- Políticas de Row Level Security (RLS) restringem a consulta e as operações aos dados autorizados para o usuário autenticado.
- As funções SQL de movimentação e associação de materiais verificam a propriedade dos registros e a disponibilidade de estoque antes de efetivar as alterações.

## 6. Migrações relacionadas

| Migração | Conteúdo |
|---|---|
| `001_criacao_tabelas_iniciais.sql` | Criação de `perfis`, `projetos` e `materiais`, além da criação automática de perfis |
| `002_restringir_permissoes_perfis.sql` | Restrições adicionais de permissões da tabela `perfis` |
| `003_tabelas_detalhe_projeto.sql` | Progresso dos projetos, `etapas_projeto`, `diario_projeto`, `fotos_galeria` e `projeto_materiais` |
| `004_foto_etapas_projeto.sql` | Inclusão de `foto_url` em `etapas_projeto` |
| `005_movimentacoes_estoque.sql` | Criação de `movimentacoes_estoque` e função de registro de movimentações |
| `006_materiais_projetos.sql` | Funções para adicionar, atualizar e remover materiais de projetos, ajustando o estoque |
| `007_informacoes_comerciais_materiais.sql` | Inclusão dos campos comerciais em `materiais` |
| `008_catalogo_produtos.sql` | Criação e permissões de leitura de `catalogo_produtos` |
| `009_produtos_iniciais_catalogo.sql` | Inserção dos produtos iniciais do catálogo |
| `014_biblioteca_fotos.sql` | Criação de `fotos_biblioteca`, transferência dos registros da antiga `fotos_galeria` e remoção da tabela antiga |

## 7. Observação sobre o modelo

Este documento descreve o modelo de dados adotado pelo projeto. O catálogo é apresentado como entidade/tabela independente, sem relacionamento por chave estrangeira com materiais. As fotos das etapas são armazenadas por meio do campo `foto_url` da própria tabela `etapas_projeto`. As imagens de referência são armazenadas na tabela `fotos_biblioteca`, associadas diretamente ao usuário, sem vínculo com um projeto específico. A tabela antiga `fotos_galeria`, criada na migração `003`, é substituída pela Biblioteca na migração `014`.
