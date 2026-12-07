# Orientações do projeto Meu Crochê

## 1. Sobre o projeto

O **Meu Crochê** é um sistema web para organizar projetos e materiais de crochê. A aplicação funciona como um espaço digital pessoal, permitindo acompanhar projetos, organizar materiais e controlar o estoque.

Antes de implementar novas funcionalidades, consulte a documentação do projeto em `INTERACOES_COM_IA.md` quando precisar compreender requisitos, decisões e funcionalidades já planejadas ou desenvolvidas.

## 2. Tecnologias

- Next.js com React.
- JavaScript, sem TypeScript.
- Supabase com PostgreSQL e autenticação.
- Supabase Storage para armazenamento de imagens.
- CSS Modules e CSS global, respeitando a organização existente.
- Server Actions para operações executadas no servidor.

## 3. Regras de desenvolvimento

- Utilizar JavaScript, não TypeScript.
- Manter o código simples, organizado e legível.
- Priorizar nomes de variáveis, funções e componentes em português.
- Criar componentes reutilizáveis quando necessário.
- Evitar bibliotecas e dependências desnecessárias.
- Respeitar a estrutura de pastas e os padrões existentes.
- Evitar duplicação de código.
- Não criar funcionalidades que não foram solicitadas.
- Não modificar arquivos sem explicar o motivo.
- Garantir que as páginas funcionem em diferentes tamanhos de tela.
- Preservar as funcionalidades que já estão funcionando.

## 4. Identidade visual

Manter a identidade visual já estabelecida na página inicial do sistema.

- Estética de ateliê artesanal com inspiração vintage.
- Aparência acolhedora, organizada e elegante.
- Evitar aparência infantil e visual genérico de painel administrativo.
- Utilizar fontes serifadas nos títulos e sem serifa nos textos.
- Não utilizar emojis como substitutos de ícones.
- Reutilizar componentes e estilos existentes sempre que possível.

Paleta de cores:

- Creme: `#F5F2ED`
- Branco: `#FFFFFF`
- Vinho: `#713B3D`
- Marrom: `#512C20`
- Terracota: `#A94F24`
- Rosa antigo: `#E9DDD8`
- Verde oliva: `#626044`

Manter boa legibilidade, contraste, espaçamento e consistência visual.

## 5. Organização e acesso

A aplicação possui duas áreas:

**Área pública**
- `/`: apresentação do sistema.
- `/login`: acesso à conta.
- `/cadastro`: criação de conta.

**Área privada**
- `/inicio`: painel principal do usuário.
- Demais páginas privadas devem exigir autenticação.

O cadastro público não deve permitir que o usuário escolha se tornar administrador.

Respeitar os níveis de acesso definidos no projeto. Usuários comuns devem acessar apenas seus próprios projetos e materiais. Funcionalidades administrativas devem respeitar as permissões existentes.

## 6. Segurança

- Nunca expor chaves secretas ou informações sensíveis.
- Utilizar variáveis de ambiente para credenciais.
- Proteger páginas e operações que exigem autenticação.
- Verificar autenticação e autorização no servidor.
- Garantir que cada usuário só possa acessar os dados permitidos.
- Respeitar e utilizar as políticas de segurança RLS do Supabase.
- Não confiar apenas na ocultação de botões ou elementos da interface para controlar permissões.
- Validar os dados recebidos antes de realizar operações no banco.

## 7. Forma de trabalho

- Implementar uma funcionalidade por vez.
- Antes de modificar arquivos, analisar a estrutura existente e os códigos relacionados.
- Explicar o que será alterado e por quê.
- Informar quais arquivos serão criados ou modificados.
- Não apagar ou substituir códigos existentes sem explicar a necessidade.
- Apresentar alterações em etapas pequenas e compreensíveis.
- Sempre que possível, permitir que cada etapa seja testada antes de continuar.
- Não avançar para outra funcionalidade sem autorização.
- Não instalar dependências sem necessidade justificada.
- Verificar erros de compilação, execução e lint ao finalizar as alterações.
- Não realizar commits ou envios ao GitHub sem solicitação.

## 8. Documentação do Next.js

A versão instalada do Next.js pode apresentar diferenças em relação às versões anteriores.

Antes de escrever ou modificar código relacionado ao Next.js:

- Consultar a documentação disponível em `node_modules/next/dist/docs/`.
- Verificar as orientações específicas da versão instalada.
- Respeitar avisos de descontinuação e mudanças de API.

<!-- BEGIN:nextjs-agent-rules -->

**## This is NOT the Next.js you know**

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->