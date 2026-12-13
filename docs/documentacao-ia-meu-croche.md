# Documentação das Interações com Inteligência Artificial

## Projeto Meu Crochê

| Informação | Descrição |
|---|---|
| Projeto | Meu Crochê |
| Autora | Helena Dantas e Isabelle Cavalcanti|
| Disciplina | Programação Web |
| Professor | Fabrício Vale |
| Período | 4º período |
| Ferramentas de IA | Claude e ChatGPT |
| Repositório | https://github.com/HelenaMariano2025/meu-croche |

---

## 1. Como a inteligência artificial foi utilizada

As ferramentas de inteligência artificial foram utilizadas como apoio durante o planejamento, desenvolvimento, manutenção e documentação do sistema Meu Crochê. A IA auxiliou na compreensão dos requisitos, organização das funcionalidades, elaboração de estruturas iniciais, análise de erros, interpretação de mensagens do terminal e revisão de trechos de código e documentação.

A utilização ocorreu de maneira orientada e incremental. Antes de solicitar uma implementação, buscava-se apresentar o contexto do projeto, explicar o comportamento esperado e delimitar o escopo da alteração. As tarefas maiores foram divididas em etapas menores, permitindo analisar cada resultado antes de prosseguir.

A IA foi utilizada como ferramenta de apoio, e não como substituta da análise e das decisões da equipe. As sugestões eram avaliadas considerando a estrutura existente, as tecnologias adotadas e o comportamento esperado da aplicação. Quando necessário, foram solicitadas explicações sobre as alterações propostas e comandos de verificação.

Entre as principais formas de utilização, destacam-se:

- levantamento e organização de requisitos;
- apoio à modelagem do banco de dados;
- esclarecimento de conceitos do Next.js, React e Supabase;
- elaboração e revisão de componentes e funções;
- investigação de erros e problemas de integração;
- apoio à criação de consultas e migrações SQL;
- elaboração de testes e procedimentos de validação;
- revisão e organização da documentação técnica.

As solicitações foram conduzidas por etapas, evitando alterações amplas sem uma justificativa clara. Sempre que possível, foram realizadas verificações por meio da execução da aplicação, análise do código, testes automatizados, consultas ao banco de dados e inspeção do histórico do Git.

**Observação sobre os registros:** as descrições das fases posteriores do desenvolvimento representam sínteses das interações realizadas e dos resultados alcançados. Elas não devem ser interpretadas como transcrições literais de todas as conversas ou prompts enviados às ferramentas.

---

## 2. Resultados obtidos com o apoio da IA

### 2.1. Objetivo do sistema

O Meu Crochê é uma aplicação web voltada à organização e ao gerenciamento de atividades relacionadas à produção de peças de crochê. O sistema permite cadastrar projetos, acompanhar etapas de execução, registrar informações em diário, controlar materiais e estoque, associar materiais aos projetos e realizar cálculos relacionados ao custo e ao preço de venda.

Ao longo do desenvolvimento, o escopo foi ampliado para contemplar também uma biblioteca independente de fotografias, informações comerciais dos materiais, cálculo de mão de obra, acompanhamento de dias de trabalho e uma calculadora integrada.

### 2.2. Entidades e principais atributos do banco de dados

A modelagem foi evoluindo por meio das migrações SQL do Supabase. A estrutura abaixo considera o estado posterior à migração 014, incluindo as funcionalidades incorporadas ao projeto.

| Entidade | Finalidade | Principais atributos |
|---|---|---|
| `perfis` | Armazenar informações complementares dos usuários autenticados. | `id`, `nome`, `tipo_usuario`, `criado_em` |
| `projetos` | Registrar os trabalhos de crochê de cada usuário. | `id`, `usuario_id`, `nome`, `categoria`, `status`, `data_inicio`, `data_conclusao`, `dias_trabalho_manual`, `progresso`, `observacoes`, `foto_url`, `tipo_lucro`, `valor_lucro`, `tipo_mao_obra`, `valor_mao_obra`, `horas_trabalho_efetivo`, `dias_trabalho_efetivo`, `criado_em`, `atualizado_em` |
| `materiais` | Manter o cadastro de materiais e o controle de estoque. | `id`, `usuario_id`, `nome`, `categoria`, `quantidade`, `unidade`, `quantidade_minima`, `observacoes`, `marca`, `composicao`, `peso_gramas`, `metragem_metros`, `cor`, `preco_referencia`, `preco_pago`, `loja`, `produto_url`, `imagem_url`, `criado_em`, `atualizado_em` |
| `etapas_projeto` | Dividir um projeto em etapas e acompanhar sua execução. | `id`, `projeto_id`, `nome`, `descricao`, `ordem`, `concluida`, `foto_url`, `criado_em`, `atualizado_em` |
| `diario_projeto` | Registrar anotações relacionadas ao andamento de um projeto. | `id`, `projeto_id`, `titulo`, `descricao`, `data_registro`, `criado_em`, `atualizado_em` |
| `projeto_materiais` | Associar materiais aos projetos e registrar as quantidades utilizadas. | `id`, `projeto_id`, `material_id`, `quantidade_usada`, `criado_em`, `atualizado_em` |
| `movimentacoes_estoque` | Registrar entradas e saídas de materiais do estoque. | `id`, `material_id`, `usuario_id`, `tipo`, `quantidade`, `observacao`, `criado_em` |
| `catalogo_produtos` | Disponibilizar produtos de referência para consulta e preenchimento de informações de materiais. | `id`, `nome`, `categoria`, `marca`, `composicao`, `peso_gramas`, `metragem_metros`, `cor`, `preco_referencia`, `loja`, `produto_url`, `imagem_url`, `ativo`, `criado_em`, `atualizado_em` |
| `fotos_biblioteca` | Armazenar fotografias independentes dos projetos, associadas ao usuário. | `id`, `usuario_id`, `caminho_arquivo`, `legenda`, `criado_em` |

**Evolução do modelo:** a tabela `fotos_galeria` existiu em uma etapa anterior, quando as fotografias estavam vinculadas diretamente aos projetos. Na migração 014, os registros foram transferidos para `fotos_biblioteca`, que passou a representar uma biblioteca independente de imagens. A tabela antiga foi removida. Portanto, `fotos_galeria` não faz parte do modelo atual.

A tabela `catalogo_produtos` é independente da tabela `materiais`: ela funciona como fonte de consulta de produtos e não possui chave estrangeira que estabeleça uma relação direta entre as duas entidades.

### 2.3. Relacionamentos entre as entidades

Os principais relacionamentos do modelo atual são:

- Um perfil pode possuir vários projetos.
- Um perfil pode cadastrar vários materiais.
- Um perfil pode possuir várias fotografias na biblioteca.
- Um projeto pode possuir várias etapas.
- Um projeto pode possuir vários registros no diário.
- Um projeto pode utilizar vários materiais, e um material pode estar associado a vários projetos. Esse relacionamento N:N é implementado pela tabela associativa `projeto_materiais`.
- Um material pode possuir várias movimentações de estoque.
- O catálogo de produtos é consultado de forma independente e não possui relacionamento por chave estrangeira com os materiais cadastrados pelos usuários.

Diagrama simplificado dos relacionamentos:

```mermaid
erDiagram
    PERFIS ||--o{ PROJETOS : possui
    PERFIS ||--o{ MATERIAIS : cadastra
    PERFIS ||--o{ FOTOS_BIBLIOTECA : possui
    PROJETOS ||--o{ ETAPAS_PROJETO : contem
    PROJETOS ||--o{ DIARIO_PROJETO : registra
    PROJETOS ||--o{ PROJETO_MATERIAIS : utiliza
    MATERIAIS ||--o{ PROJETO_MATERIAIS : participa
    MATERIAIS ||--o{ MOVIMENTACOES_ESTOQUE : possui
```

As chaves estrangeiras definidas nas migrações consultadas utilizam `ON DELETE CASCADE`. Assim, a exclusão de um registro principal também pode remover os registros dependentes associados, conforme as relações estabelecidas no banco de dados. As políticas de Row Level Security (RLS) complementam essa estrutura, restringindo o acesso aos dados de acordo com o usuário autenticado.

### 2.4. Tecnologias utilizadas

| Tecnologia | Utilização no projeto |
|---|---|
| Next.js | Framework utilizado na construção da aplicação web, com App Router. |
| React | Construção da interface por meio de componentes. |
| JavaScript | Linguagem utilizada no desenvolvimento da aplicação. |
| CSS Modules | Organização dos estilos dos componentes e páginas. |
| Supabase | Serviços de autenticação, banco de dados PostgreSQL e armazenamento de arquivos. |
| PostgreSQL | Sistema gerenciador do banco de dados relacional. |
| Server Actions | Execução de operações no servidor a partir da aplicação Next.js. |
| Git e GitHub | Versionamento, organização do trabalho e colaboração. |
| Render | Plataforma considerada para hospedagem e implantação da aplicação. |

### 2.5. Organização das páginas e rotas

Entre as principais rotas identificadas durante o desenvolvimento estão:

| Rota | Finalidade |
|---|---|
| `/` | Página inicial da aplicação. |
| `/login` | Autenticação de usuários. |
| `/cadastro` | Cadastro de novos usuários. |
| `/inicio` | Área principal após a autenticação. |
| `/inicio/projetos` | Listagem e gerenciamento de projetos. |
| `/inicio/projetos/[id]` | Visualização e gerenciamento de um projeto específico. |
| `/inicio/materiais` | Cadastro e controle de materiais e estoque. |
| `/inicio/biblioteca` | Biblioteca de fotografias do usuário. |
| `/inicio/calculadoras` | Acesso às calculadoras integradas. |
| `/api/catalogo-produtos` | Rota de API relacionada à consulta do catálogo de produtos. |

A organização do código separa páginas, componentes, ações de servidor e rotas de API. Entre os diretórios relevantes estão `app/actions`, `app/inicio`, `app/api/catalogo-produtos` e os diretórios de componentes associados às funcionalidades.

---

## 3. Registro cronológico do uso da IA durante o desenvolvimento

Os registros a seguir organizam as principais etapas do projeto, relacionando os objetivos das solicitações, as orientações recebidas e os resultados identificáveis no código, nas migrações e no histórico do Git. As datas são apresentadas quando há registro disponível; quando não há confirmação suficiente, isso é indicado.

**Como interpretar os prompts destacados:** os exemplos em bloco ao final de cada atividade foram reconstruídos para representar solicitações claras, contextualizadas e tecnicamente úteis, com base nas tarefas e nos resultados documentados. Eles não são apresentados como cópias literais das mensagens originais, exceto quando isso estiver expressamente indicado. A intenção é demonstrar como a IA foi orientada: primeiro analisar o contexto existente, depois propor uma solução compatível, explicitar critérios e, por fim, indicar formas de validação.

### Fase 1 — Planejamento e estruturação inicial

**Período: 21 e 22/11/2026**

#### 1.1. Definição da proposta do sistema — 21/11/2026

**Objetivo da solicitação:** apresentar a ideia do Meu Crochê e organizar os requisitos iniciais de uma aplicação para gerenciamento de projetos de crochê.

**Síntese da solicitação:** a IA foi orientada a considerar o público-alvo, as funcionalidades esperadas, os dados que precisariam ser armazenados e as tecnologias previstas para o desenvolvimento.

**Resultado:** definição inicial do escopo, com cadastro de projetos e materiais, acompanhamento do trabalho e organização das informações. A modelagem inicial foi registrada na primeira migração do banco de dados.

> **Exemplo de prompt (reconstruído):**
> “Quero desenvolver uma aplicação web chamada Meu Crochê, voltada a pessoas que produzem peças de crochê. Ajude-me a transformar essa ideia em requisitos funcionais e não funcionais. Organize as funcionalidades por módulos, identifique os principais dados que precisam ser armazenados e sugira um escopo inicial viável. Antes de propor tecnologias ou código, aponte dúvidas e decisões que a equipe precisa validar.”

#### 1.2. Identidade visual e referência de interface — 21/11/2026

**Objetivo da solicitação:** explorar referências visuais para a interface do sistema e estabelecer uma identidade coerente com a proposta do Meu Crochê.

**Síntese da solicitação:** foram discutidas referências visuais, incluindo inspiração encontrada no Pinterest, e possibilidades de organização da página inicial.

**Resultado:** definição de diretrizes visuais iniciais e implementação da primeira versão da interface principal. O desenvolvimento foi registrado no histórico do Git em commits relacionados à criação do painel inicial.

> **Exemplo de prompt (reconstruído):**
> “Com base na proposta do Meu Crochê e nas referências visuais que estou compartilhando, proponha uma identidade visual acolhedora e consistente. Sugira paleta, tipografia, hierarquia visual e organização do painel inicial. Considere legibilidade, responsividade e facilidade de uso; explique as escolhas e não implemente elementos que não estejam alinhados ao público do sistema.”

#### 1.3. Configuração inicial do projeto — 21/11/2026

**Objetivo da solicitação:** estruturar a aplicação e preparar o ambiente de desenvolvimento.

**Síntese da solicitação:** a IA auxiliou na organização inicial do projeto e no esclarecimento da estrutura necessária para desenvolver a aplicação com as tecnologias escolhidas.

**Resultado:** criação da estrutura inicial do projeto e dos primeiros arquivos da aplicação.

> **Exemplo de prompt (reconstruído):**
> “Vou iniciar o Meu Crochê com Next.js e React. Oriente a configuração do projeto e a estrutura inicial de diretórios, explicando a finalidade de cada parte. Considere a versão e os comandos disponíveis no ambiente, evite adicionar dependências sem necessidade e apresente comandos verificáveis para confirmar que a aplicação inicia corretamente.”

#### 1.4. Modelagem do banco de dados — 22/11/2026

**Objetivo da solicitação:** definir as entidades iniciais, seus atributos e relacionamentos.

**Síntese da solicitação:** a IA foi utilizada como apoio para discutir a modelagem relacional e a criação das tabelas necessárias para usuários, projetos e materiais.

**Resultado:** elaboração da migração inicial, com as tabelas `perfis`, `projetos` e `materiais`, além das políticas de acesso correspondentes.

> **Exemplo de prompt (reconstruído):**
> “A partir dos requisitos do Meu Crochê, proponha um modelo relacional inicial para usuários, projetos e materiais. Para cada tabela, indique atributos, tipos, chaves primárias e estrangeiras, cardinalidades e regras de exclusão. Considere que cada usuário só pode acessar seus próprios dados. Gere uma migração SQL compatível com PostgreSQL/Supabase e explique como validar as relações e as políticas de RLS.”

#### 1.5. Organização das páginas e rotas — 22/11/2026

**Objetivo da solicitação:** compreender como organizar as páginas da aplicação usando o App Router do Next.js.

**Síntese da solicitação:** foram discutidas a estrutura de diretórios, a separação entre páginas e componentes e a utilização de rotas dinâmicas.

**Resultado:** organização inicial das páginas e diretórios da aplicação.

> **Exemplo de prompt (reconstruído):**
> “Analise os módulos do Meu Crochê e proponha uma estrutura de páginas usando o App Router do Next.js. Separe páginas, componentes reutilizáveis e rotas dinâmicas; mostre a árvore de diretórios e explique como cada rota se relaciona com uma funcionalidade. Evite duplicar componentes e preserve uma estrutura simples de manter.”

#### 1.6. Escolha entre API Routes e Server Actions — 22/11/2026

**Objetivo da solicitação:** compreender quando utilizar rotas de API e quando utilizar Server Actions.

**Síntese da solicitação:** a IA explicou as diferenças entre as abordagens e ajudou a avaliar qual delas se adequava às operações realizadas pelo sistema.

**Resultado:** adoção de Server Actions para diversas operações internas da aplicação, mantendo uma rota de API para a funcionalidade de consulta do catálogo de produtos.

> **Exemplo de prompt (reconstruído):**
> “Explique as diferenças práticas entre API Routes e Server Actions na versão do Next.js utilizada no projeto. Avalie operações como criar, editar e excluir registros no Supabase e uma consulta de catálogo que pode precisar de uma rota própria. Recomende a abordagem para cada caso, considerando segurança, validação, atualização da interface e manutenção; não escolha uma solução apenas por preferência.”

### Fase 2 — Implementação das funcionalidades principais

**Período: 22 a 29/11/2026**

#### 2.1. Integração com Supabase e autenticação — a partir de 22/11/2026

**Objetivo da solicitação:** integrar a aplicação ao Supabase e implementar o fluxo de autenticação.

**Síntese da solicitação:** a IA auxiliou na configuração da conexão, no uso das variáveis de ambiente, na autenticação e na compreensão das políticas de segurança do banco de dados.

**Resultado:** integração com Supabase Auth e PostgreSQL, criação das estruturas iniciais e implementação das operações relacionadas à autenticação. As migrações iniciais estabeleceram as tabelas e políticas de acesso.

> **Exemplo de prompt (reconstruído):**
> “Quero integrar este projeto Next.js ao Supabase usando autenticação e acesso ao PostgreSQL. Analise a estrutura atual antes de sugerir alterações. Oriente a configuração das variáveis de ambiente e dos clientes Supabase adequados ao servidor e ao navegador, explique o fluxo de cadastro, login e sessão e verifique como proteger rotas e dados com RLS. Não exponha segredos nem substitua nomes de variáveis sem conferir os arquivos existentes.”

#### 2.2. Cadastro e gerenciamento de projetos — 28 e 29/11/2026

**Objetivo da solicitação:** implementar as operações de criação, consulta, edição e exclusão de projetos.

**Síntese da solicitação:** as solicitações foram divididas em operações menores, considerando os dados do projeto, o usuário responsável e a integração com o Supabase.

**Resultado:** implementação do gerenciamento de projetos e das ações de servidor correspondentes.

> **Exemplo de prompt (reconstruído):**
> “Implemente/analise o CRUD de projetos do Meu Crochê considerando a estrutura já existente. Primeiro identifique os arquivos, a tabela e as ações relacionadas. Para criar, listar, editar e excluir, valide os campos recebidos, associe cada registro ao usuário autenticado e trate erros do Supabase. Preserve o padrão visual e arquitetural do projeto e informe como testar cada operação.”

#### 2.3. Detalhes do projeto, etapas e progresso — 28 e 29/11/2026

**Objetivo da solicitação:** permitir que cada projeto possuísse etapas próprias e que o usuário acompanhasse seu andamento.

**Síntese da solicitação:** a IA auxiliou na modelagem das etapas, na organização da página de detalhes e no cálculo/registro do progresso do projeto.

**Resultado:** criação da tabela `etapas_projeto`, inclusão do campo de progresso nos projetos e implementação da funcionalidade de acompanhamento das etapas. A migração 004 acrescentou o campo `foto_url` às etapas.

> **Exemplo de prompt (reconstruído):**
> “Quero que cada projeto tenha etapas próprias, com nome, descrição, estado de conclusão e possibilidade de acompanhar o progresso. Proponha a relação entre projetos e etapas, incluindo chaves estrangeiras e regras de exclusão. Depois, adapte a página de detalhes para listar e atualizar as etapas e explique como calcular o progresso sem criar divergência entre o estado das etapas e o percentual exibido.”

#### 2.4. Cadastro de materiais, estoque e associação com projetos — 29/11/2026

**Objetivo da solicitação:** implementar o gerenciamento de materiais e permitir sua associação aos projetos.

**Síntese da solicitação:** foram discutidas a estrutura do cadastro de materiais, a quantidade disponível, as movimentações de estoque e a relação entre materiais e projetos.

**Resultado:** utilização da tabela associativa `projeto_materiais`, criação da estrutura de movimentações de estoque e implementação das funções de apoio à associação e atualização das quantidades. As migrações 005 e 006 complementaram essa parte do sistema.

> **Exemplo de prompt (reconstruído):**
> “Analise como o Meu Crochê deve cadastrar materiais, controlar quantidades e associar materiais a vários projetos. Modele a relação N:N por uma tabela associativa e proponha o registro de entradas e saídas de estoque. Considere unidades, validação para impedir quantidades inválidas, usuário proprietário e consistência das atualizações. Mostre quais mudanças exigem migração e quais arquivos da aplicação precisam ser integrados.”

#### 2.5. Informações comerciais dos materiais e catálogo de produtos — data não confirmada

**Objetivo da solicitação:** ampliar o cadastro de materiais com informações comerciais e oferecer uma fonte de consulta de produtos.

**Síntese da solicitação:** a IA auxiliou na definição dos campos adicionais dos materiais e na estrutura de um catálogo que pudesse ser consultado pela aplicação.

**Resultado:** inclusão de atributos como marca, composição, peso, metragem, cor, preços, loja, endereço do produto e imagem. Foi criada a tabela `catalogo_produtos`, com dados iniciais inseridos por migração, além da rota `/api/catalogo-produtos` e do componente `BuscaCatalogoProdutos.js`.

> **Exemplo de prompt (reconstruído):**
> “Amplie o cadastro de materiais para registrar marca, composição, peso, metragem, cor, preço pago, loja, URL e imagem. Além disso, preciso consultar um catálogo de produtos para facilitar o preenchimento. Avalie se o catálogo deve ser independente dos materiais cadastrados pelo usuário, proponha os campos e a migração SQL e descreva como a busca deve preencher o formulário sem sobrescrever dados pessoais já existentes.”

### Fase 3 — Refatorações e melhorias de interface

**Período: dezembro de 2026; datas específicas conforme histórico do Git**

#### 3.1. Refatoração das páginas e componentes — registros em 07/12/2026

**Objetivo da solicitação:** melhorar a organização interna de páginas e componentes, facilitando a manutenção e a evolução das funcionalidades.

**Síntese da solicitação:** a IA foi utilizada como apoio na análise da estrutura existente e na reorganização de componentes relacionados a materiais, projetos e detalhes dos projetos.

**Resultados identificados no histórico do Git:**

- `50cce83` — alterações de refatoração na área de materiais, com arquivos em `app/inicio/materiais/`;
- `8cbd784` — alterações de refatoração na área de projetos, com arquivos em `app/inicio/projetos/`;
- `19d19fc` — reorganização de componentes relacionados à página de detalhes do projeto.

Esses registros são apresentados como evidências das alterações realizadas, sem atribuir aos commits funcionalidades que não estejam demonstradas pelos arquivos modificados.

> **Exemplo de prompt (reconstruído):**
> “Analise esta página e seus componentes antes de refatorar. Identifique responsabilidades misturadas, trechos repetidos e oportunidades de separar componentes sem alterar o comportamento. Proponha uma divisão incremental, liste os arquivos que serão modificados e preserve nomes de rotas, ações, validações e estilos. Faça uma etapa por vez e, ao final, indique como comparar o comportamento antes e depois.”

#### 3.2. Correção da exclusão de imagens no Storage — dezembro de 2026

**Objetivo da solicitação:** corrigir o tratamento dos arquivos armazenados no Supabase Storage durante a exclusão de projetos.

**Síntese da solicitação:** a IA auxiliou na investigação do fluxo de exclusão e na identificação da necessidade de remover os arquivos associados no armazenamento, além dos registros do banco de dados.

**Resultado:** ajuste registrado no commit `3acacc1`, relacionado à exclusão de imagens no Supabase Storage quando um projeto é removido.

> **Exemplo de prompt (reconstruído):**
> “Ao excluir um projeto, também precisamos remover do Supabase Storage os arquivos de imagem associados a ele. Investigue o fluxo atual e identifique de onde vêm os caminhos dos arquivos. Diferencie a exclusão do registro no banco da remoção do objeto no Storage, trate falhas parciais e evite apagar arquivos que pertençam a outros registros. Apresente a menor correção possível e um roteiro de teste.”

### Fase 4 — Documentação e revisão

**Período: 07/12/2026**

#### 4.1. Organização da documentação do projeto

**Objetivo da solicitação:** organizar a documentação técnica e descrever a estrutura e o funcionamento do sistema.

**Síntese da solicitação:** a IA auxiliou na estruturação dos documentos, na revisão de informações técnicas e na separação dos conteúdos por finalidade.

**Resultado:** preparação e atualização dos documentos do projeto, incluindo documentação de visão, modelos e configuração.

> **Exemplo de prompt (reconstruído):**
> “Examine a estrutura e os arquivos reais do repositório e proponha uma documentação dividida por finalidade: visão do produto, modelo de dados e configuração/execução. Use somente funcionalidades, tabelas, rotas e variáveis que existam no código ou nas migrações. Aponte informações que precisam de confirmação em vez de presumir, e mantenha os documentos objetivos para quem for instalar ou manter o sistema.”

#### 4.2. Atualização do README

**Objetivo da solicitação:** tornar o README mais informativo para quem precisasse conhecer, instalar e executar o projeto.

**Resultado:** revisão do README e inclusão de orientações de configuração e execução.

> **Exemplo de prompt (reconstruído):**
> “Revise o README do Meu Crochê para que uma pessoa que acabou de clonar o repositório consiga entender o projeto e executá-lo. Confira os comandos e scripts no package.json, liste as variáveis de ambiente necessárias sem incluir valores secretos, explique a configuração do Supabase e a execução local. Não invente comandos, serviços ou funcionalidades; sinalize qualquer informação que não esteja confirmada.”

### Fase 5 — Novas funcionalidades e evolução do sistema

**Período: 08 a 11/12/2026**

Nesta fase, a IA foi utilizada para apoiar a implementação de funcionalidades adicionais, sempre considerando a estrutura já existente no projeto. Os itens abaixo são sínteses das solicitações e dos resultados, não transcrições literais dos prompts.

#### 5.1. Diário do projeto — 09/12/2026

**Objetivo:** permitir o registro de anotações e acontecimentos relacionados à execução de cada projeto.

**Resultado:** criação e integração das operações do diário, utilizando a tabela `diario_projeto` e ações em `app/actions/diarioActions.js`. A implementação foi registrada no commit `b9cab4e`.

> **Exemplo de prompt (reconstruído):**
> “Quero adicionar um diário a cada projeto para registrar acontecimentos e observações ao longo da produção. Analise os padrões atuais de páginas, Server Actions e acesso ao Supabase. Proponha a tabela relacionada a projetos, as políticas de RLS e as operações de listar, criar, editar ou excluir registros conforme o padrão já adotado. Garanta que um registro não possa ser associado a projeto de outro usuário e descreva os testes necessários.”

#### 5.2. Reordenação das etapas — 09/12/2026

**Objetivo:** permitir que o usuário alterasse a ordem das etapas de um projeto.

**Resultado:** inclusão do campo `ordem` e implementação da lógica de reordenação, com alteração registrada na migração 010 e no commit `4180f37`.

> **Exemplo de prompt (reconstruído):**
> “Preciso permitir que a pessoa reorganize as etapas de um projeto. Verifique como as etapas são atualmente consultadas e ordenadas. Proponha uma coluna persistente de ordenação, uma migração segura para preencher valores existentes e uma ação que atualize a ordem sem gerar posições duplicadas ou inconsistentes. Considere atualização da interface, tratamento de erros e teste após recarregar a página.”

#### 5.3. Informações de custo dos materiais — 09/12/2026

**Objetivo:** registrar informações que permitissem considerar os custos dos materiais utilizados nos projetos.

**Resultado:** inclusão de campos comerciais e de custo, como `preco_pago`, `peso_gramas` e `metragem_metros`, por meio da migração 007. A implementação foi registrada no commit `85aebe6`.

> **Exemplo de prompt (reconstruído):**
> “Quero usar os dados dos materiais para calcular custos dos projetos. Confira os campos atuais e identifique quais informações são necessárias, como preço pago, unidade, peso e metragem. Diferencie preço de compra de preço de referência e explique como evitar cálculos incompatíveis entre unidades. Proponha a migração mínima e indique como os valores serão utilizados sem quebrar materiais já cadastrados.”

#### 5.4. Registro de dias de trabalho — 09/12/2026

**Objetivo:** permitir o registro de informações relacionadas ao período de execução dos projetos.

**Resultado:** inclusão dos campos `data_conclusao` e `dias_trabalho_manual` na tabela de projetos, além de funções auxiliares em `lib/diasTrabalho.mjs`. A alteração foi registrada na migração 011 e no commit `b9000e9`.

> **Exemplo de prompt (reconstruído):**
> “Preciso registrar o período de trabalho de cada projeto e permitir informar manualmente os dias quando necessário. Analise os campos existentes e proponha uma solução que considere data de início, data de conclusão e quantidade manual de dias. Explique a regra de prioridade entre cálculo automático e valor informado, implemente uma função auxiliar testável e apresente casos de teste para datas ausentes, projeto em andamento e projeto concluído.”

#### 5.5. Configuração de lucro e preço de venda — 09/12/2026

**Objetivo:** permitir que o usuário configurasse o lucro desejado no cálculo do preço de venda.

**Resultado:** inclusão dos campos `tipo_lucro` e `valor_lucro`, contemplando as modalidades de lucro fixo e percentual. A alteração foi registrada na migração 012 e no commit `ca7933c`.

> **Exemplo de prompt (reconstruído):**
> “Adicione ao cálculo do preço de venda uma configuração de lucro fixo ou percentual. Antes de alterar o código, localize como o custo total é calculado e onde o preço é apresentado. Defina claramente as fórmulas para as duas modalidades, valide valores negativos ou inválidos, proponha os campos persistidos no banco e mostre exemplos numéricos para conferir se o resultado está correto.”

#### 5.6. Calculadora integrada — 09/12/2026

**Objetivo:** disponibilizar ferramentas de cálculo relacionadas à produção e à precificação.

**Resultado:** criação da área `/inicio/calculadoras` e do componente `CalculadoraIntegrada.js`, com implementação registrada no commit `e377bfd`.

> **Exemplo de prompt (reconstruído):**
> “Quero reunir as ferramentas de cálculo em uma página de calculadoras do Meu Crochê. Analise quais cálculos já existem e quais podem ser reutilizados. Proponha a organização da rota e dos componentes sem duplicar regras de negócio; mantenha cada cálculo isolado e validável. Indique entradas, unidades, fórmulas, tratamento de valores inválidos e exemplos para testar os resultados.”

#### 5.7. Custo de mão de obra — 09/12/2026

**Objetivo:** incluir o custo do trabalho realizado na composição do custo de um projeto.

**Resultado:** inclusão de campos para configuração da mão de obra e registro do tempo de trabalho, contemplando os tipos de cálculo previstos pela aplicação. A implementação incluiu `tipo_mao_obra`, `valor_mao_obra`, `horas_trabalho_efetivo` e `dias_trabalho_efetivo`, além da função auxiliar em `lib/calculoMaoDeObra.mjs`. A alteração foi registrada na migração 013 e no commit `8fa6e6f`.

> **Exemplo de prompt (reconstruído):**
> “Inclua o custo de mão de obra na formação do preço do projeto. Considere remuneração por hora ou por dia e o tempo efetivamente trabalhado. Analise os campos já existentes para dias e custos, proponha os atributos persistidos e uma função de cálculo independente da interface. Explique as fórmulas, como tratar dados incompletos e como evitar somar duas vezes o mesmo período. Inclua testes para cada modalidade.”

#### 5.8. Ajuste na exclusão de imagens do Storage — dezembro de 2026

**Objetivo:** garantir que a exclusão de projetos também tratasse corretamente os arquivos de imagem armazenados.

**Resultado:** correção registrada no commit `3acacc1`, relacionada à remoção de imagens no Supabase Storage durante a exclusão de projetos.

> **Exemplo de prompt (reconstruído):**
> “O fluxo de exclusão de projeto ainda pode deixar arquivos no Storage ou falhar durante a operação. Analise a implementação atual e o retorno real das chamadas do Supabase. Verifique se a aplicação está usando o caminho do objeto, e não uma URL pública/assinada como identificador. Proponha uma correção pequena, trate o caso em que não há arquivo e informe comandos ou passos para validar a exclusão.”

#### 5.9. Galeria de fotografias dos projetos — 10/12/2026

**Objetivo:** disponibilizar uma funcionalidade para armazenar e visualizar fotografias relacionadas ao trabalho realizado.

**Resultado:** implementação inicial de uma galeria de fotografias associada aos projetos, registrada no commit `134f6ec` e na PR #25. Posteriormente, a organização das fotografias foi evoluída para uma biblioteca independente.

> **Exemplo de prompt (reconstruído):**
> “Quero permitir que cada projeto tenha uma galeria de fotografias. Analise o uso atual do Supabase Storage e a estrutura de dados do projeto. Proponha como registrar o caminho do arquivo, controlar o acesso por usuário, exibir imagens e excluir tanto o registro quanto o objeto armazenado. Considere políticas de segurança, bucket privado, URLs assinadas e comportamento quando o upload ou a exclusão falhar.”

#### 5.10. Biblioteca independente de fotografias — 10/12/2026

**Objetivo:** permitir que o usuário organizasse fotografias sem vinculá-las obrigatoriamente a um projeto específico.

**Resultado:** criação da tabela `fotos_biblioteca`, da migração 014, das ações em `app/actions/bibliotecaActions.js` e da página `/inicio/biblioteca`, com o componente `BibliotecaFotos.js`. A funcionalidade foi incorporada por meio do commit `0772877`. A migração também transferiu os registros da estrutura antiga para a nova biblioteca e removeu a tabela anterior `fotos_galeria`.

> **Exemplo de prompt (reconstruído):**
> “A galeria vinculada a projetos não atende ao caso de fotografias que a pessoa deseja guardar sem associar a um projeto. Proponha uma biblioteca independente por usuário. Analise a tabela e os arquivos atuais, planeje uma migração que preserve os registros existentes, crie políticas RLS e operações de upload, listagem e exclusão. Explique como migrar os dados antigos com segurança e como validar persistência, exibição por URL assinada e exclusão.”

### Fase 6 — Documentação, testes e preparação para implantação

**Período: 10 a 13/12/2026**

#### 6.1. Documentação de configuração e arquitetura — 10/12/2026

**Objetivo:** consolidar instruções de configuração, visão do sistema, modelos de dados e informações sobre armazenamento.

**Resultado:** atualização do README e criação/organização dos documentos:

- `docs/documento-de-visao.md`;
- `docs/documento-modelos.md`;
- `docs/supabase-storage.md`.

A documentação foi registrada no commit `a682f5e` e na PR #26.

> **Exemplo de prompt (reconstruído):**
> “Com base no repositório e nas migrações existentes, escreva instruções de configuração e documentação da arquitetura. Confira versões, scripts, variáveis de ambiente, bucket do Storage, políticas e sequência de migrações. Separe visão do sistema, modelo de dados e configuração. Não exponha credenciais e não descreva como concluído algo que ainda não foi testado.”

#### 6.2. Testes de integração e validação — 11/12/2026

**Objetivo:** verificar o funcionamento das funcionalidades implementadas e sua integração com o Supabase.

**Síntese da solicitação:** a IA auxiliou na organização de um roteiro de testes e na análise de problemas encontrados durante a validação, especialmente em operações de exclusão e persistência de dados.

**Resultados registrados:** foram realizados testes de funcionalidades de projetos e etapas, além da validação da Biblioteca de Fotografias. Na biblioteca, foram testados o cadastro de duas imagens, a persistência após recarregar a página, a exibição das imagens por meio de URLs assinadas e a exclusão. Também foi ajustado o fluxo de exclusão de projetos para tratar corretamente o retorno da operação no Supabase.

As alterações foram registradas no commit `7447160` e na PR #28. Os testes descritos representam as verificações efetivamente relatadas durante o desenvolvimento; não significam que todos os cenários possíveis da aplicação tenham sido exaustivamente testados.

> **Exemplo de prompt (reconstruído):**
> “Monte um roteiro de testes de integração para o Meu Crochê cobrindo autenticação, projetos, etapas, materiais, estoque, diário e Biblioteca de Fotografias com Supabase. Para cada cenário, informe pré-condições, ação, resultado esperado e evidência a observar. Priorize persistência após recarregar, isolamento entre usuários, upload/exibição/exclusão de imagens e tratamento de erros. Ao analisar um defeito, peça primeiro a saída do terminal e o código relevante antes de sugerir alterações.”

#### 6.3. Preparação da implantação no Render — 13/12/2026

**Objetivo:** preparar a aplicação para hospedagem na plataforma Render.

**Síntese da solicitação:** a IA auxiliou na interpretação das configurações de implantação, incluindo repositório conectado, branch utilizada, comandos de build e inicialização e variáveis de ambiente necessárias.

**Resultado:** foram analisadas e configuradas as opções do serviço Web no Render. A conclusão da implantação e a validação da aplicação publicada devem ser registradas somente após a confirmação de um deploy bem-sucedido.

> **Exemplo de prompt (reconstruído):**
> “Ajude a preparar o deploy deste projeto Next.js no Render usando o repositório e a branch corretos. Confira no package.json os comandos reais de build e inicialização, verifique se há diretório raiz específico e liste as variáveis de ambiente que precisam ser cadastradas no painel. Diferencie configuração de deploy de deploy concluído e indique como verificar logs, build e funcionamento da aplicação publicada.”

#### 6.4. Consolidação desta documentação — 13/12/2026

**Objetivo:** revisar o histórico de utilização da IA e consolidar as informações sobre as etapas de desenvolvimento, as funcionalidades implementadas e as evidências disponíveis no repositório.

**Resultado:** revisão da documentação para alinhar a descrição do modelo de dados ao estado atual do banco, corrigir relacionamentos que foram alterados durante a evolução do sistema e distinguir funcionalidades implementadas de atividades cuja conclusão ainda depende de validação.

---

> **Exemplo de prompt (reconstruído):**
> “Revise esta documentação comparando cada afirmação com o histórico do Git, os arquivos do projeto e as migrações SQL. Organize os acontecimentos cronologicamente, corrija nomes de tabelas, rotas e commits, diferencie funcionalidades implementadas de atividades pendentes e identifique datas ou detalhes sem evidência. Acrescente exemplos de prompts representativos por etapa, mas não os apresente como transcrições literais quando não houver registro exato.”

## 4. Considerações sobre o uso da inteligência artificial

A utilização de ferramentas de inteligência artificial contribuiu para agilizar a pesquisa de soluções, esclarecer dúvidas técnicas e organizar o desenvolvimento do Meu Crochê. O apoio foi especialmente útil na compreensão de tecnologias novas, na divisão de tarefas complexas em etapas menores e na investigação de problemas de integração.

Ao mesmo tempo, o desenvolvimento exigiu avaliação crítica das respostas. Sugestões de código e modelagem precisaram ser comparadas com a estrutura real do projeto, e as alterações foram verificadas por meio de execução, testes, consultas e análise do histórico de versões.

A experiência demonstrou que a IA pode funcionar como ferramenta de apoio ao desenvolvimento de software, desde que suas respostas sejam avaliadas e que as decisões finais permaneçam sob responsabilidade da equipe. A documentação também diferencia as evidências verificáveis — como migrações, arquivos, commits e pull requests — das sínteses utilizadas para descrever as interações.

---

## 5. Referências

- Repositório do projeto Meu Crochê: https://github.com/HelenaMariano2025/meu-croche
- Pinterest — referência visual utilizada durante o planejamento: https://www.pinterest.com/
- Documentação oficial do Next.js: https://nextjs.org/docs
- Documentação oficial do React: https://react.dev/
- Documentação oficial do Supabase: https://supabase.com/docs
- Documentação oficial do PostgreSQL: https://www.postgresql.org/docs/
- Documentação oficial do Render: https://render.com/docs
