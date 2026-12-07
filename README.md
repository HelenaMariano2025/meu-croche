# Meu Crochê

Sistema web para organização de projetos de crochê. Cada usuária cadastra seus projetos, acompanha as etapas com fotos, controla o estoque de materiais e vincula os materiais usados em cada peça.

Projeto acadêmico da disciplina de **Programação Web** (4º período), desenvolvido por **Helena Dantas**, com orientação do professor **Fabrício Vale**.

## Funcionalidades

- **Autenticação:** cadastro e login com Supabase Auth. Um perfil é criado automaticamente no cadastro.
- **Projetos:** cadastro, listagem, edição e exclusão, com nome, categoria, status (`não iniciado`, `em andamento`, `concluído`), data de início, observações e foto de capa.
- **Detalhes do projeto:** página dinâmica com etapas e gerenciamento de fotos dos projetos e das etapas.
- **Materiais:** cadastro, listagem, edição e exclusão, com categoria, quantidade, unidade, quantidade mínima e informações comerciais (marca, composição, peso, metragem, cor, preços, loja, link e imagem).
- **Controle de estoque:** entradas e saídas com histórico de movimentações. O banco impede estoque negativo.
- **Projetos e materiais:** vínculo entre materiais do estoque e projetos, com a quantidade utilizada.
- **Catálogo de produtos:** busca de produtos pré-cadastrados no formulário de materiais, sem impedir o cadastro manual.
- **Segurança:** cada usuária acessa apenas os próprios dados, por meio de políticas RLS (Row Level Security) do PostgreSQL.

## Tecnologias

- [Next.js](https://nextjs.org/docs) (App Router) e [React](https://react.dev/)
- JavaScript (sem TypeScript)
- CSS Modules
- [Supabase](https://supabase.com/docs): PostgreSQL, Auth e Storage
- Server Actions para as operações de dados

## Rotas

| Rota | Descrição |
|---|---|
| `/` | Página inicial pública |
| `/login` | Entrada do usuário |
| `/cadastro` | Criação de conta |
| `/inicio` | Painel inicial da área logada |
| `/inicio/projetos` | Lista e cadastro de projetos |
| `/inicio/projetos/[id]` | Detalhes do projeto (rota dinâmica) |
| `/inicio/materiais` | Materiais, estoque e busca no catálogo |
| `/api/catalogo-produtos` | Route Handler que devolve os produtos do catálogo para a busca |

## Estrutura do projeto

```
app/
├── actions/              Server Actions (auth, projetos, materiais, vínculos)
├── api/catalogo-produtos/ Route Handler da busca no catálogo
├── cadastro/             Página de cadastro
├── login/                Página de login
├── inicio/               Área privada (painel, projetos e materiais)
├── globals.css           Estilos globais e variáveis da identidade visual
└── layout.js
components/               Cabeçalho, cabeçalho do painel e rodapé
supabase/migrations/      Migrações SQL do banco de dados
```

## Banco de dados

As migrações ficam em `supabase/migrations/` e devem ser executadas **em ordem**:

| Arquivo | Conteúdo |
|---|---|
| `001_criacao_tabelas_iniciais.sql` | Perfis, projetos e materiais, com RLS e criação automática de perfil |
| `002_restringir_permissoes_perfis.sql` | Restrição das permissões da tabela de perfis |
| `003_tabelas_detalhe_projeto.sql` | Tabelas de detalhe do projeto (etapas) |
| `004_foto_etapas_projeto.sql` | Fotos das etapas |
| `005_movimentacoes_estoque.sql` | Histórico de entradas e saídas de estoque |
| `006_materiais_projetos.sql` | Vínculo entre materiais e projetos |
| `007_informacoes_comerciais_materiais.sql` | Dados comerciais dos materiais |
| `008_catalogo_produtos.sql` | Tabela do catálogo de produtos |
| `009_produtos_iniciais_catalogo.sql` | Produtos iniciais do catálogo |

## Como executar

### Pré-requisitos

- Node.js (versão compatível com a versão do Next.js usada no projeto)
- Uma conta e um projeto no [Supabase](https://supabase.com/)

### Passo a passo

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/HelenaMariano2025/meu-croche.git
   cd meu-croche
   npm install
   ```

2. Crie um arquivo `.env.local` na raiz do projeto com as credenciais do seu projeto Supabase:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
   ```

   Nunca publique chaves secretas no repositório.

3. No painel do Supabase, abra o **SQL Editor** e execute os arquivos de `supabase/migrations/` na ordem numérica.

4. Crie no **Storage** do Supabase o bucket usado para as imagens e configure suas políticas de acesso.

5. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

6. Acesse [http://localhost:3000](http://localhost:3000).

### Outros comandos

```bash
npm run build   # gera a versão de produção
npm run start   # executa a versão de produção
npm run lint    # verifica o código com o ESLint
```

## Documentação do uso de IA

O uso de ferramentas de inteligência artificial (Claude e ChatGPT) durante o desenvolvimento está documentado em [`docs/documentacao-ia-meu-croche.md`](docs/documentacao-ia-meu-croche.md).

## Referências

- [Documentação do Next.js](https://nextjs.org/docs)
- [Documentação do React](https://react.dev/)
- [Documentação do Supabase](https://supabase.com/docs)
- [Documentação do PostgreSQL](https://www.postgresql.org/docs/)
