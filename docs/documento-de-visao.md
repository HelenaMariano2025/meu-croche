# Documento de Visão — Meu Crochê

## 1. Visão geral

O **Meu Crochê** é uma aplicação web voltada a pessoas que fazem crochê e desejam organizar seus projetos artesanais e controlar os materiais utilizados na produção. O sistema reúne, em um único ambiente, o cadastro de projetos, o acompanhamento de etapas, o registro do desenvolvimento por meio de fotos e anotações e o controle do estoque de materiais.

A aplicação também disponibiliza um catálogo interno de produtos para facilitar o preenchimento dos dados de materiais. O cadastro manual permanece disponível.

## 2. Problema e necessidade

O desenvolvimento de peças de crochê envolve diferentes projetos, etapas de execução, registros do progresso e materiais com quantidades que precisam ser acompanhadas. O Meu Crochê busca centralizar essas informações, facilitando a organização do trabalho artesanal e o acompanhamento dos recursos disponíveis.

## 3. Objetivo do sistema

Oferecer uma aplicação web na qual cada usuário possa:

- Organizar seus projetos de crochê;
- Acompanhar o andamento dos projetos por meio de etapas e percentual de progresso;
- Registrar fotos e anotações sobre o desenvolvimento dos projetos;
- Cadastrar e consultar materiais;
- Controlar entradas e saídas do estoque;
- Associar materiais aos projetos e registrar as quantidades utilizadas;
- Consultar um catálogo de produtos para agilizar o cadastro de materiais.

## 4. Público-alvo

Pessoas que praticam crochê e desejam manter organizados seus projetos, materiais, estoque e registros de produção.

## 5. Escopo funcional

### 5.1. Contas e perfis

- Cadastro e autenticação de usuários;
- Criação automática de um perfil associado à conta;
- Separação dos dados de cada usuário, de modo que cada pessoa acesse seus próprios projetos e materiais.

### 5.2. Projetos

- Cadastro de projetos com nome, categoria, status, data de início, observações e foto de capa;
- Consulta, edição e exclusão de projetos;
- Exibição dos detalhes de um projeto em uma rota própria;
- Acompanhamento do percentual de progresso.

Os status previstos para os projetos são `nao_iniciado`, `em_andamento` e `concluido`.

### 5.3. Etapas e acompanhamento

- Cadastro, edição, exclusão e reordenação de etapas;
- Marcação de etapas como concluídas;
- Registro de título e descrição das etapas;
- Registro de fotos associadas às etapas;
- Registro de anotações no diário do projeto, com título, descrição e data;
- Galeria de fotos do projeto, com legenda opcional.

### 5.4. Materiais e estoque

- Cadastro, consulta, edição e exclusão de materiais;
- Registro de nome, categoria, quantidade, unidade de medida, quantidade mínima e observações;
- Identificação de estoque baixo quando a quantidade disponível for menor ou igual à quantidade mínima;
- Registro de entradas e saídas de materiais;
- Consulta ao histórico de movimentações;
- Impedimento de saídas que deixem o estoque negativo.

O cadastro também comporta informações comerciais opcionais: marca, composição, peso, metragem, cor, preço de referência, preço pago, loja, endereço do produto e imagem.

### 5.5. Materiais utilizados nos projetos

- Associação de materiais do estoque do próprio usuário a seus projetos;
- Registro da quantidade utilizada;
- Desconto da quantidade utilizada no estoque;
- Atualização ou remoção do vínculo, com ajuste correspondente no estoque e registro de movimentação.

### 5.6. Catálogo de produtos

- Consulta a um catálogo interno de produtos pré-cadastrados;
- Busca de produtos para auxiliar o preenchimento do cadastro de materiais;
- Preenchimento dos campos disponíveis a partir do produto selecionado;
- Manutenção da possibilidade de cadastrar materiais manualmente.

O catálogo é mantido separado dos materiais pessoais. Na implementação atual, ele é consultado pelos usuários autenticados e não possui vínculo por chave estrangeira com a tabela `materiais`; seus dados servem como referência para o preenchimento do formulário.

## 6. Organização das páginas e rotas

| Rota | Finalidade |
|---|---|
| `/` | Página inicial pública |
| `/login` | Entrada de usuários |
| `/cadastro` | Criação de conta |
| `/inicio` | Painel inicial da área autenticada |
| `/inicio/projetos` | Listagem e gerenciamento de projetos |
| `/inicio/projetos/[id]` | Detalhes de um projeto, etapas, progresso, materiais e registros |
| `/inicio/materiais` | Gerenciamento de materiais, estoque e busca no catálogo |
| `/api/catalogo-produtos` | Rota de API utilizada na busca de produtos do catálogo |

As rotas da área `/inicio` são destinadas a usuários autenticados. A rota `/inicio/projetos/[id]` utiliza um segmento dinâmico para identificar o projeto consultado.

## 7. Tecnologias e arquitetura

- **Next.js (App Router):** estrutura da aplicação web e organização das rotas;
- **React:** construção dos componentes da interface;
- **JavaScript:** linguagem utilizada, sem TypeScript;
- **CSS Modules:** estilização modular dos componentes e páginas;
- **Supabase:** serviços de backend e integração com o banco de dados;
- **PostgreSQL:** banco de dados relacional;
- **Supabase Auth:** autenticação de usuários;
- **Supabase Storage:** armazenamento de imagens;
- **Server Actions:** abordagem principal para operações realizadas no servidor;
- **Route Handler:** utilizado na rota `/api/catalogo-produtos` para a busca no catálogo.

A aplicação utiliza políticas de Row Level Security (RLS) para restringir o acesso aos dados de acordo com o usuário autenticado.

## 8. Identidade visual

A identidade visual busca transmitir a ideia de um ateliê artesanal, com aparência delicada e organizada, sem caráter infantil ou aparência genérica de painel administrativo. A direção visual utiliza tons de marrom, vinho e bege, mantendo a interface funcional e consistente.

## 9. Fora do escopo documentado

Este documento descreve o escopo identificado no planejamento, nos registros de desenvolvimento e nas migrações presentes no repositório. Não pressupõe funcionalidades adicionais que não estejam descritas nesses materiais.
