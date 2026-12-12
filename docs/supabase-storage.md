# Configuração do Supabase Storage

## 1. Objetivo

O Supabase Storage é utilizado no sistema Meu Crochê para armazenar as imagens de capa dos projetos, das etapas de execução e os arquivos enviados na Biblioteca (imagens de referência, PDFs e documentos de apoio).

Os arquivos são armazenados separadamente do banco de dados. Nas tabelas, são registrados o bucket e os caminhos dos arquivos, permitindo recuperar os itens por URLs assinadas quando necessário.

## 2. Configuração dos buckets

### 2.1 Bucket `fotos-projetos`

Utilizado para capas de projetos, fotos de etapas e imagens salvas na Biblioteca.

| Configuração | Valor |
|---|---|
| Nome | `fotos-projetos` |
| Visibilidade | Privado |
| Tamanho máximo | 5 MB por arquivo |
| Tipos permitidos | JPEG (`image/jpeg`), PNG (`image/png`) e WebP (`image/webp`) |

### 2.2 Bucket `arquivos-biblioteca`

Utilizado exclusivamente para documentos, receitas em PDF e arquivos complementares cadastrados na Biblioteca.

| Configuração | Valor |
|---|---|
| Nome | `arquivos-biblioteca` |
| Visibilidade | Privado |
| Tamanho máximo | 10 MB por arquivo |
| Tipos permitidos | PDF (`application/pdf`), Texto (`text/plain`), CSV (`text/csv`), Word (`application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`) e Planilha Excel (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`) |

Por serem privados, o acesso aos arquivos em ambos os buckets depende da autenticação e das políticas de segurança configuradas no Supabase.

## 3. Organização dos arquivos

Os arquivos são organizados por usuário. As imagens de projetos ficam em subpastas do projeto, enquanto as imagens e documentos da Biblioteca ficam em pastas independentes vinculadas ao usuário.

Estrutura utilizada:

```text
fotos-projetos/
└── ID_DO_USUARIO/
    ├── ID_DO_PROJETO/
    │   ├── capa/
    │   │   └── imagem.webp
    │   └── etapas/
    │       └── ID_DA_ETAPA/
    │           └── imagem.webp
    └── biblioteca/
        └── imagem.webp

arquivos-biblioteca/
└── ID_DO_USUARIO/
    └── biblioteca/
        └── arquivo.pdf
```

Os nomes dos arquivos são gerados com UUID para evitar conflitos entre envios.

## 4. Segurança e políticas de acesso

Devem ser configuradas políticas de armazenamento para usuários autenticados em ambos os buckets (`fotos-projetos` e `arquivos-biblioteca`).

As operações permitidas são:

- **SELECT:** consultar arquivos;
- **INSERT:** enviar arquivos;
- **UPDATE:** atualizar arquivos;
- **DELETE:** excluir arquivos.

As políticas verificam se o primeiro diretório do caminho do arquivo corresponde ao ID do usuário autenticado.

Expressão utilizada nas políticas para `fotos-projetos`:

```sql
(bucket_id = 'fotos-projetos')
AND
((storage.foldername(name))[1] = auth.uid()::text)
```

Expressão utilizada nas políticas para `arquivos-biblioteca`:

```sql
(bucket_id = 'arquivos-biblioteca')
AND
((storage.foldername(name))[1] = auth.uid()::text)
```

Dessa forma, cada usuário pode acessar e gerenciar somente os arquivos armazenados dentro de sua própria pasta.

## 5. Funcionamento no sistema

O sistema utiliza o cliente Supabase no servidor para realizar as operações de armazenamento.

### Envio de imagens e arquivos na Biblioteca

Antes do envio, o sistema valida no cliente e no servidor:

- Para **imagens** (até 6 por envio): formato JPEG, PNG ou WebP e limite de **5 MB** por imagem (`fotos-projetos`);
- Para **arquivos e PDFs**: formatos PDF, TXT, CSV, DOC, DOCX ou XLSX e limite de **10 MB** por arquivo (`arquivos-biblioteca`).

Após a validação, o arquivo é enviado ao bucket correspondente, e o registro é salvo na tabela `fotos_biblioteca` com `bucket_arquivo`, `caminho_arquivo`, `nome_arquivo`, `tipo_mime` e `tamanho_bytes`. Caso ocorra falha ao gravar no banco de dados, o arquivo enviado é removido do Storage para evitar arquivos órfãos.

### Visualização e download

Como os buckets são privados, as imagens e documentos são disponibilizados por meio de URLs assinadas (`createSignedUrl`), com validade de 1 hora (3600 segundos). Para arquivos e PDFs, são geradas URLs de visualização e URLs de download com o nome original do arquivo.

### Atualização e exclusão

Na Biblioteca, título, legenda/descrição e categoria podem ser editados diretamente no banco de dados sem necessidade de reenviar o arquivo. Ao excluir uma referência do tipo `imagem` ou `arquivo`, o registro é removido e o sistema exclui o arquivo correspondente no bucket registrado em `bucket_arquivo`.

## 6. Observações

A exclusão dos registros no banco de dados e a remoção dos arquivos no Storage são operações separadas. Portanto, uma falha na remoção de arquivos pode deixar itens sem referência no banco de dados.

A configuração dos buckets e das políticas de acesso deve ser reproduzida no projeto Supabase utilizado em cada ambiente.

## 7. Evolução da Biblioteca

- A migração `014_biblioteca_fotos.sql` criou a tabela `fotos_biblioteca`, transferiu as imagens existentes da antiga galeria de projetos e removeu `fotos_galeria`.
- A migração `015_evolucao_biblioteca.sql` evolui `fotos_biblioteca` de forma incremental e compatível com os registros existentes, adicionando `tipo` (`imagem`, `link`, `arquivo`, `anotacao`), `titulo`, `categoria`, `url`, `conteudo`, `bucket_arquivo`, `nome_arquivo`, `tipo_mime`, `tamanho_bytes`, `atualizado_em` e a política RLS de `UPDATE`.
