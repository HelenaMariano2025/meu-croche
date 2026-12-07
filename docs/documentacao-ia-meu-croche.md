# Documentação das Interações com Inteligência Artificial

**Projeto Meu Crochê**

- **Autora:** Helena Dantas
- **Disciplina:** Programação Web
- **Professor:** Fabrício Vale
- **Período:** 4º período
- **Ferramentas de IA utilizadas:** Claude e ChatGPT
- **Repositório:** https://github.com/HelenaMariano2025/meu-croche

---

## 1. Como a IA foi utilizada neste projeto

A IA foi usada como **apoio ao planejamento e à implementação**, e não como substituta das decisões do projeto. As entidades, os relacionamentos, as tecnologias, as páginas e as regras de negócio foram definidos por mim antes de qualquer pedido de código. Os prompts seguiram quatro princípios:

1. **Contexto antes de código:** cada pedido informa o objetivo, o que já existe no projeto e o que a IA deve respeitar.
2. **Escopo fechado:** os prompts listam o que deve ser feito e proíbem funcionalidades, bibliotecas ou arquivos não solicitados.
3. **Uma etapa por vez:** o sistema foi construído de forma incremental, validando cada parte antes de avançar.
4. **Explicação obrigatória:** pedi que a IA explicasse as decisões e os arquivos alterados, para que eu compreendesse o código e pudesse justificá-lo.

---

## 2. Resultados dos prompts: visão geral do sistema

Esta seção apresenta o que resultou dos prompts de planejamento (Fase 1): o objetivo, o modelo de dados, as tecnologias e a estrutura de páginas do Meu Crochê.

### 2.1 Objetivo

*Resultado da Etapa 1.1.*

O Meu Crochê é uma aplicação web para pessoas que fazem crochê organizarem seus **projetos**, acompanharem o progresso por **etapas**, registrarem fotos e anotações do desenvolvimento e controlarem o **estoque de materiais**, que podem ser vinculados aos projetos. Há também um **catálogo interno de produtos** para agilizar o cadastro de materiais.

### 2.2 Entidades e atributos

*Resultado das Etapas 1.1 e 1.4.*

As três primeiras tabelas foram conferidas na migração `001_criacao_tabelas_iniciais.sql`. As demais seguem os nomes dos arquivos de migração `003` a `008`.

| Tabela | Atributos principais |
|---|---|
| **perfis** | id (PK, FK para `auth.users`), nome, tipo_usuario (`comum` ou `admin`), criado_em |
| **projetos** | id (PK), usuario_id (FK para `perfis`), nome, categoria, status (`nao_iniciado`, `em_andamento`, `concluido`), data_inicio, observacoes, foto_url, criado_em, atualizado_em |
| **materiais** | id (PK), usuario_id (FK para `perfis`), nome, categoria, quantidade (≥ 0), unidade, quantidade_minima (≥ 0, padrão 1), observacoes, criado_em, atualizado_em; a migração 007 acrescenta os dados comerciais (marca, composição, peso, metragem, cor, preços, loja, link, imagem) |
| **etapas e demais tabelas de detalhe do projeto** | criadas nas migrações 003 e 004 (etapas, fotos das etapas e registros de acompanhamento) [CONFIRMAR NOMES E COLUNAS] |
| **movimentacoes_estoque** | migração 005: material, tipo (entrada/saída), quantidade, observação, data [CONFIRMAR COLUNAS] |
| **materiais_projetos** | migração 006: vínculo N:N entre materiais e projetos, com a quantidade utilizada [CONFIRMAR COLUNAS] |
| **catalogo_produtos** | migrações 008 e 009: produtos pré-cadastrados do catálogo [CONFIRMAR COLUNAS] |

### 2.3 Relacionamentos e cardinalidades

*Resultado da Etapa 1.4.*

- Um usuário (perfil) possui muitos projetos: **1:N**
- Um usuário possui muitos materiais: **1:N**
- Um projeto possui muitas etapas, fotos e registros de acompanhamento: **1:N**
- Um material possui muitas movimentações de estoque: **1:N**
- Projetos e materiais: **N:N**, resolvido pela tabela `materiais_projetos`, que também guarda a quantidade utilizada
- Um produto do catálogo pode servir de base para vários materiais: **1:N** (relação opcional, pois o cadastro manual continua permitido) [CONFIRMAR]

Todas as chaves estrangeiras de `perfis`, `projetos` e `materiais` usam `ON DELETE CASCADE`.

```mermaid
erDiagram
    PERFIS ||--o{ PROJETOS : possui
    PERFIS ||--o{ MATERIAIS : possui
    PROJETOS ||--o{ ETAPAS_PROJETO : tem
    PROJETOS ||--o{ MATERIAIS_PROJETOS : usa
    MATERIAIS ||--o{ MATERIAIS_PROJETOS : "é usado em"
    MATERIAIS ||--o{ MOVIMENTACOES_ESTOQUE : registra
    CATALOGO_PRODUTOS |o--o{ MATERIAIS : "serve de base"
```

*Os nomes `ETAPAS_PROJETO` e as colunas das tabelas das migrações 003 a 008 devem ser conferidos nos arquivos `.sql`.*

### 2.4 Tecnologias

*Resultado das Etapas 1.1, 1.3 e 1.6.*

Next.js (App Router) e React, JavaScript (sem TypeScript), CSS Modules, Supabase com PostgreSQL, Supabase Auth, Supabase Storage e Server Actions.

### 2.5 Páginas, rotas e renderização

*Resultado da Etapa 1.5.*

| Rota | Arquivos principais | Função | Renderização |
|---|---|---|---|
| `/` | `app/page.js` | Página inicial pública | Estática |
| `/login` | `app/login/page.js`, `FormularioLogin.js` | Entrada do usuário | Página estática com formulário (Client Component) e Server Action |
| `/cadastro` | `app/cadastro/page.js`, `FormularioCadastro.js` | Criação de conta | Página estática com formulário (Client Component) e Server Action |
| `/inicio` | `app/inicio/page.js` | Painel inicial da área logada | Dinâmica (SSR), pois depende do usuário logado |
| `/inicio/projetos` | `page.js`, `FormularioProjeto.js` | Lista e cadastro de projetos | Dinâmica (SSR) |
| `/inicio/projetos/[id]` | pasta `[id]` | Detalhes do projeto: etapas, fotos e materiais | **Rota dinâmica**, SSR |
| `/inicio/materiais` | `page.js`, `AreaMateriais.js`, `FormularioMaterial.js`, `ListaMateriais.js`, `BuscaCatalogoProdutos.js` | Materiais, estoque e busca no catálogo | Dinâmica (SSR) com componentes de cliente |
| `/api/catalogo-produtos` | `app/api/catalogo-produtos/route.js` | Route Handler que devolve produtos do catálogo para a busca | Dinâmica (resposta sob demanda) |

*Confira a coluna "Renderização" abrindo cada `page.js`: procure `'use client'`, uso de `cookies()` e `export const dynamic`. Confira também se a pasta `[id]` tem subpastas (ex.: edição).*

**Organização das pastas**

- `app/actions/`: Server Actions separadas por assunto (`authActions.js`, `projetoActions.js`, `materialActions.js`, `projetoMaterialActions.js`), mantendo a lógica do servidor fora dos componentes de interface.
- `app/inicio/`: área privada do usuário logado, com projetos e materiais.
- `app/api/catalogo-produtos/`: único Route Handler do projeto, usado pela busca do catálogo.
- `components/`: componentes compartilhados (`Cabecalho`, `CabecalhoPainel`, `Rodape`), cada um com seu CSS Module.

---

## 3. Registro cronológico dos prompts

Cada etapa registra: **data**, **evidência no repositório**, **objetivo** e **prompt**. As etapas estão em ordem cronológica.

---

### FASE 1 · Planejamento e decisões técnicas (21/11 a 22/11/2026)

#### Etapa 1.1 · Prompt inicial: objetivo, entidades, banco e tecnologias

**Data:** 21/11/2026
**Evidência:** modelo implementado na migração `001_criacao_tabelas_iniciais.sql`.
**Objetivo:** apresentar o sistema com escopo fechado e obter uma validação do modelo antes de qualquer código.

**Prompt:**

> Estou desenvolvendo um sistema web acadêmico chamado **Meu Crochê**, para pessoas que fazem crochê organizarem projetos, materiais e estoque.
>
> **Informações gerenciadas:** usuários, projetos, etapas, fotos, materiais, movimentações de estoque e catálogo de produtos.
>
> **Entidades e atributos que defini:**
> - perfis (id, nome, tipo_usuario)
> - projetos (id, usuario_id, nome, categoria, status, data_inicio, observacoes, foto_url)
> - etapas do projeto (id, projeto_id, título, ordem, concluída)
> - materiais (id, usuario_id, nome, categoria, quantidade, unidade, quantidade_minima, observacoes)
> - movimentações de estoque (id, material_id, tipo, quantidade, observação, data)
> - catálogo de produtos (id, nome, categoria, marca, composição, peso, metragem, cor, preço, loja, link, imagem)
>
> **Relacionamentos:** usuário 1:N projetos; usuário 1:N materiais; projeto 1:N etapas; material 1:N movimentações; projeto N:N materiais (com quantidade utilizada).
>
> **Banco de dados:** PostgreSQL no Supabase. **Tecnologias:** Next.js (App Router), React, JavaScript sem TypeScript, CSS Modules, Supabase Auth e Supabase Storage.
>
> **Não escreva código ainda.** Valide se o modelo está coerente e aponte problemas de cardinalidade, normalização ou atributos faltando. Não altere as entidades sem justificar cada mudança.

---

#### Etapa 1.2 · Identidade visual

**Data:** 21/11/2026
**Evidência:** commit "feat: cria painel inicial do Meu Ateliê" (21/11/2026).
**Objetivo:** definir a direção visual a partir de referências do Pinterest.

**Prompt:**

> Quero criar a identidade visual do Meu Crochê com aparência de **ateliê artesanal**, sem ficar infantil e sem parecer um painel administrativo genérico. Tenho uma pasta de referências no Pinterest: https://br.pinterest.com/pinterest_de_helena/branding-visual-id-crochet/
>
> Proponha uma direção visual com: paleta de cores (tons de marrom, vinho e bege), tipografia para títulos e textos, estilo de botões e campos, aparência de cartões e navegação, e estilo das fotografias.
>
> A interface deve transmitir organização, delicadeza e trabalho artesanal, mas continuar funcional. Apresente a paleta como variáveis CSS que eu possa reutilizar nos CSS Modules.

---

#### Etapa 1.3 · Configuração inicial do projeto

**Data:** 21/11/2026
**Evidência:** commits "Initial commit from Create Next App" e "feat: cria painel inicial do Meu Ateliê" (21/11/2026).
**Objetivo:** criar a base do projeto e validar que funciona antes de avançar.

**Prompt:**

> Vamos iniciar o Meu Crochê com Next.js, JavaScript, App Router e CSS Modules, **sem bibliotecas além do necessário**.
>
> Passe os comandos do terminal, a estrutura de pastas e explique a função de cada arquivo criado. Inclua as variáveis CSS da identidade visual em um arquivo global.
>
> Não implemente funcionalidades ainda. Quero apenas deixar a base rodando e conferir se está correta.


---

#### Etapa 1.4 · Diagrama ER e tabelas no PostgreSQL

**Data:** 22/11/2026
**Evidência:** migração `001_criacao_tabelas_iniciais.sql` (commit de 22/11/2026: "docs: adiciona migracao inicial do banco de dados").
**Objetivo:** transformar o modelo validado em diagrama visual e em estrutura de tabelas.

**Prompt:**

> Com base nas entidades validadas do Meu Crochê, gere o diagrama entidade-relacionamento em **Mermaid**, com chaves primárias e estrangeiras e cardinalidades (1:1, 1:N, N:N).
>
> Dê atenção ao relacionamento entre projetos e materiais: um projeto usa vários materiais e um material pode ser usado em vários projetos.
>
> Depois, explique cada relacionamento e proponha como transformar o modelo em tabelas do PostgreSQL, indicando tipos de dados, restrições (NOT NULL, CHECK, UNIQUE), valores padrão e comportamento de exclusão (ON DELETE).
>
> Não implemente nada antes de eu validar o diagrama.

---

#### Etapa 1.5 · Estrutura de páginas, rotas dinâmicas e renderização

**Data:** 22/11/2026
**Evidência:** estrutura da pasta `app/` do repositório.
**Objetivo:** definir a arquitetura da aplicação, evitando uma solução genérica.

**Prompt:**

> Com o banco definido, quero planejar a estrutura do Meu Crochê em Next.js (App Router, JavaScript, CSS Modules).
>
> As páginas que pretendo ter são: `/` (pública), `/login`, `/cadastro`, `/inicio` (painel do usuário logado), `/inicio/projetos`, `/inicio/projetos/[id]` (rota dinâmica com os detalhes do projeto) e `/inicio/materiais` (materiais, estoque e busca no catálogo). Toda a área `/inicio` deve exigir login.
>
> Para cada página, indique se deve ser Server Component ou Client Component e qual forma de renderização é mais adequada (estática, dinâmica ou com cache), justificando, considerando que os dados dos projetos e materiais dependem do usuário logado.
>
> Proponha a organização de pastas e componentes. **Não crie páginas ou funcionalidades além das listadas** e não sugira bibliotecas extras. A estrutura deve ser simples, pois sou estudante e preciso compreender cada arquivo.

---

#### Etapa 1.6 · API própria ou Server Actions

**Data:** 22/11/2026
**Evidência:** commit "feat: implementa autenticacao com Supabase" (22/11/2026); pasta `app/actions/` (`authActions.js`, `projetoActions.js`, `materialActions.js`, `projetoMaterialActions.js`) e `app/api/catalogo-produtos/route.js`.
**Objetivo:** compreender as duas abordagens exigidas na disciplina e escolher uma.

**Prompt:**

> Na disciplina, devo escolher entre criar uma **API própria** (Route Handlers) ou usar **Server Actions** do Next.js.
>
> Compare as duas abordagens quanto a vantagens, limitações, segurança e organização do código, considerando meu projeto: Supabase, autenticação com RLS e operações de cadastro, edição, exclusão e movimentação de estoque.
>
> Recomende uma opção e justifique. Eu vou tomar a decisão final e explicá-la no relatório, então inclua os pontos contrários à sua recomendação.

**O que verifiquei e decidi:** adotei **Server Actions** como abordagem principal: as operações de autenticação, projetos, materiais e vínculos ficam em arquivos separados na pasta `app/actions/`. Ao longo do desenvolvimento, usei **um Route Handler** (`app/api/catalogo-produtos/route.js`) apenas para a busca de produtos do catálogo.

---

### FASE 2 · Implementação (22/11 a 29/11/2026)

#### Etapa 2.1 · Supabase e autenticação

**Data:** 22/11/2026
**Evidência:** commits "feat: implementa autenticacao com Supabase" e "docs: adiciona migracao inicial do banco de dados"; migrações `001` e `002_restringir_permissoes_perfis.sql`.
**Objetivo:** conectar ao Supabase, implementar cadastro e login e proteger páginas privadas.

**Prompt:**

> Integre o Meu Crochê ao Supabase seguindo estas etapas, **uma por vez**, aguardando minha confirmação a cada uma:
> 1. Variáveis de ambiente e criação dos clientes Supabase (servidor e navegador).
> 2. Cadastro e login com Supabase Auth, usando Server Actions.
> 3. Tabela `perfis` vinculada a `auth.users`, criada automaticamente no cadastro.
> 4. Políticas RLS para que cada usuário acesse apenas os próprios dados.
> 5. Proteção das rotas privadas.
>
> Explique o que cada arquivo faz e por que as chaves não podem ser expostas no código público.

---

#### Etapa 2.2 · Gerenciamento de projetos (CRUD)

**Data:** 28/11/2026 (cadastro) e 29/11/2026 (edição e exclusão)
**Evidência:** commits "feat: implementa cadastro de projetos com fotos" (28/11), "feat: permitir editar projetos e aprimorar listagem" e "feat: permitir excluir projetos" (29/11).
**Objetivo:** cadastro, consulta, edição e exclusão de projetos, com foto de capa.

**Prompt:**

> Implemente o CRUD de projetos: nome, categoria, status, data de início, observações e foto de capa (Supabase Storage).
>
> Use Server Actions, separe a lógica do servidor dos componentes de interface e siga a identidade visual já criada. Use a tabela `projetos` e as políticas RLS existentes.
>
> **Antes de alterar arquivos, analise o que já existe e liste o que será criado e modificado.** Valide os campos no servidor e trate erros com mensagens claras. Não adicione funcionalidades além das pedidas.

---

#### Etapa 2.3 · Detalhes do projeto: etapas, progresso e fotos

**Data:** 28/11/2026 (detalhes e etapas) e 29/11/2026 (fotos)
**Evidência:** commits "feat: adicionar página de detalhes dos projetos" (28/11) e "feat: adicionar gerenciamento de fotos aos projetos e etapas" (29/11); migrações `003_tabelas_detalhe_projeto.sql` e `004_foto_etapas_projeto.sql`.
**Objetivo:** dividir cada projeto em etapas, acompanhar o progresso e registrar o desenvolvimento com fotos.

**Prompt:**

> Crie a página `/inicio/projetos/[id]` (rota dinâmica) com os detalhes do projeto, **em duas partes, aguardando minha confirmação entre elas**:
>
> **Parte 1: etapas e progresso.** Quero cadastrar, editar, excluir, reordenar e marcar etapas como concluídas. O progresso deve ser a porcentagem de etapas concluídas; explique se é melhor **calcular na leitura** ou **gravar no banco**. Crie as tabelas em uma migração SQL com RLS, de modo que cada usuário veja apenas as etapas dos próprios projetos.
>
> **Parte 2: fotos.** Adicione o gerenciamento de fotos dos projetos e das etapas: envio no Supabase Storage, exibição na página, substituição e exclusão. As imagens devem pertencer ao projeto ou à etapa correta. Explique as políticas de RLS e as regras do bucket e crie a migração necessária.
>
> Reaproveite os componentes e funções existentes, mantenha a identidade visual e mostre o que será alterado antes de implementar.

---

#### Etapa 2.4 · Materiais, estoque e vínculo com projetos

**Data:** 29/11/2026
**Evidência:** commits "feat: implementar gerenciamento de materiais e controle de estoque" e "feat: aprimora gerenciamento de materiais e projetos"; tabela `materiais` da migração `001`; migrações `005_movimentacoes_estoque.sql` e `006_materiais_projetos.sql`.
**Objetivo:** controlar os materiais de cada usuário, registrar entradas e saídas e usar os materiais nos projetos mantendo as quantidades corretas.

**Prompt:**

> Implemente a área de materiais em três partes, **uma por vez**, aguardando minha confirmação:
>
> **Parte 1: materiais.** CRUD com nome, categoria, quantidade disponível, unidade de medida, quantidade mínima e observações. O sistema deve identificar estoque baixo quando a quantidade for menor ou igual à mínima; explique onde essa regra deve ficar (banco ou aplicação).
>
> **Parte 2: movimentações de estoque.** Entrada e saída com quantidade e observação, atualizando a quantidade do material e gerando um histórico. **O estoque não pode ficar negativo**, mesmo se duas operações ocorrerem quase ao mesmo tempo. Compare atualizar pela aplicação e usar uma função SQL/RPC com transação, e explique qual garante consistência.
>
> **Parte 3: vínculo com projetos.** Na página de detalhes do projeto, permita escolher materiais do **meu próprio estoque** e informar a quantidade utilizada, descontando-a do estoque. Também preciso consultar, alterar e remover vínculos, ajustando o estoque corretamente. Reaproveite as funções de movimentação, evite duplicação de lógica e quantidades negativas, e verifique as permissões para que ninguém vincule materiais de outro usuário ao próprio projeto.
>
> Respeite as políticas RLS e a organização de arquivos atual.

---

#### Etapa 2.5 · Informações comerciais e catálogo de produtos

**Data:** [DD/MM/2026]
**Evidência:** migrações `007_informacoes_comerciais_materiais.sql`, `008_catalogo_produtos.sql` e `009_produtos_iniciais_catalogo.sql`, rota `app/api/catalogo-produtos/route.js` e componente `BuscaCatalogoProdutos.js` (ainda sem commit).
**Objetivo:** ampliar o cadastro de materiais e agilizá-lo com produtos pré-cadastrados.

**Prompt:**

> Quero ampliar os materiais em duas partes, **uma por vez**:
>
> **Parte 1: informações comerciais.** Acrescente marca, composição, peso (g), metragem (m), cor, preço de referência, preço pago, loja, link e imagem. Proponha uma **migração SQL** que não apague dados existentes, com todos os novos campos **opcionais**, e atualize o formulário e a exibição.
>
> **Parte 2: catálogo de produtos.** Crie um catálogo interno com fios, linhas, agulhas e acessórios. Ao selecionar um produto no formulário de materiais, os campos devem ser preenchidos automaticamente, **mantendo o cadastro manual disponível**. O catálogo deve ficar separado dos materiais pessoais. A busca deve funcionar enquanto o usuário digita, dentro da página `/inicio/materiais`, sem criar uma página separada; explique se essa consulta deve usar uma Server Action ou uma rota de API (Route Handler) e por quê.
>
> Proponha a tabela, as permissões (leitura para usuários autenticados; edição restrita) e a integração com o formulário, explicando cada decisão. Depois, crie uma migração separada com os produtos iniciais.

---

### FASE 3 · Melhorias e aperfeiçoamento ( a 07/12/2026)

#### Etapa 3.1 · Imagens, página de materiais e detalhes do projeto

**Data:** [DD/MM/2026]
**Evidência:** arquivos `AreaMateriais.js`, `ListaMateriais.js`, `FormularioMaterial.js`, `BuscaCatalogoProdutos.js` e `materiais.module.css`, em `app/inicio/materiais/` (alterações ainda sem commit) [CONFIRMAR]; [commit ou arquivo alterado da correção das imagens e dos detalhes do projeto].
**Objetivo:** corrigir a exibição das imagens e melhorar a usabilidade e a organização visual das páginas de materiais e de detalhes do projeto.

**Prompt:**

> Quero revisar três pontos do Meu Crochê, **um de cada vez**, preservando o que já funciona. **Antes de modificar qualquer componente, analise o código atual.**
>
> 1. **Imagens:** as imagens de projetos e produtos não aparecem corretamente. Analise como os arquivos são enviados ao Supabase Storage, qual caminho é salvo no banco e como a URL é montada. Verifique permissões do bucket e a configuração do Next.js para imagens externas. Liste as causas prováveis **antes** de corrigir.
> 2. **Página de materiais:** melhore a busca, os filtros (situação do estoque, categoria e cor), a ordenação, os indicadores de estoque baixo/normal, as mensagens de feedback e os cartões responsivos. Melhore também a exibição dos resultados do catálogo, com imagem, dados comerciais e opção de selecionar.
> 3. **Detalhes do projeto:** reorganize a página para apresentar informações, progresso, etapas, materiais e fotos de forma integrada, permitindo adicionar, substituir e excluir fotos. Evite excesso de cartões e bordas e use os tons de marrom, vinho e bege.
>
> Preserve a identidade visual e as funcionalidades existentes.


---

### FASE 4 · Documentação e revisão (07/12/2026)

#### Etapa 4.1 · Documento de registro das interações com IA

**Data:** 07/12/2026
**Evidência:** este documento (`docs/documentacao-ia-meu-croche.md`).
**Objetivo:** organizar o registro da evolução dos prompts, em ordem cronológica, conforme a orientação do professor.

**Prompt:**

> Quero que você organize e estruture um documento que registre a evolução das minhas interações com inteligência artificial durante o desenvolvimento do projeto
>
> Foi orientado que devemos documentar os prompts utilizados, demonstrando como a IA foi conduzida desde o planejamento inicial até a implementação do sistema. O registro deve evidenciar que as solicitações foram elaboradas de forma consciente, com orientações específicas e acompanhamento das decisões tomadas
>
> O prompt inicial deve contemplar o objetivo do sistema, as informações gerenciadas, as entidades, seus atributos e relacionamentos (modelo conceitual ou diagrama entidade-relacionamento), o banco de dados e as tecnologias escolhidas. Também deve especificar as características esperadas, como páginas, funcionalidades, rotas dinâmicas e estratégias de renderização, evitando soluções genéricas ou incompatíveis com os requisitos do projeto
>
> Organize o documento cronologicamente, utilizando as datas dos commits e os prompts que representem as diferentes etapas do desenvolvimento, desde a modelagem e o planejamento até as decisões técnicas e implementações
>
> Utilize o documento anexado, que contém o histórico de commits (`git log`), as migrações do banco de dados e a estrutura da pasta `app/`, para conferir os registros e relacioná-los à evolução do repositório
>
> O resultado deve ser um documento objetivo, organizado e coerente com o desenvolvimento real do projeto, demonstrando como a IA foi utilizada como ferramenta de apoio ao planejamento, à análise e à implementação, e não como responsável autônoma por todo o desenvolvimento

---

#### Etapa 4.2 · Atualização do README

**Data:** 07/12/2026
**Evidência:** arquivo `README.md` do repositório.
**Objetivo:** substituir o README padrão do `create-next-app` por uma descrição real do projeto.

**Prompt:**

>  Analise a estrutura do repositório, o código-fonte, as dependências e as funcionalidades implementadas para identificar as tecnologias, ferramentas e configurações realmente utilizadas no projeto
>
> Substitua o conteúdo padrão gerado pelo `create-next-app` por uma documentação profissional, objetiva e organizada em Markdown
>
> Inclua o objetivo do sistema, suas principais funcionalidades, tecnologias, pré-requisitos, instalação, variáveis de ambiente, configuração do banco de dados e execução local
>
> Utilize apenas informações confirmadas pelo código e pela configuração do projeto, sem inventar funcionalidades ou incluir explicações genéricas
>
> Evite redundâncias, excesso de texto e seções desnecessárias
>
> Edite diretamente o `README.md` e, ao finalizar, apresente um breve resumo das alterações realizadas


---

## 4. Referências

- Repositório do projeto: https://github.com/HelenaMariano2025/meu-croche
- Referências visuais (Pinterest): https://br.pinterest.com/pinterest_de_helena/branding-visual-id-crochet/
- Documentação do Next.js: https://nextjs.org/docs
- Documentação do React: https://react.dev/
- Documentação do Supabase: https://supabase.com/docs
- Documentação do PostgreSQL: https://www.postgresql.org/docs/
