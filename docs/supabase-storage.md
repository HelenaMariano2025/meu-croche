# Configuração do Supabase Storage

## 1. Objetivo

O Supabase Storage é utilizado no sistema Meu Crochê para armazenar as imagens de capa dos projetos, das etapas de execução e as referências salvas na Biblioteca.

Os arquivos são armazenados separadamente do banco de dados. Nas tabelas, são registrados os caminhos dos arquivos, permitindo recuperar as imagens quando necessário.

## 2. Configuração do bucket

Foi criado no Supabase Storage o bucket `fotos-projetos`, com as seguintes configurações:

| Configuração | Valor |
|---|---|
| Nome | `fotos-projetos` |
| Visibilidade | Privado |
| Tamanho máximo | 5 MB |
| Tipos permitidos | JPEG, PNG e WebP |

Por ser privado, o acesso aos arquivos depende da autenticação e das políticas de segurança configuradas no Supabase.

## 3. Organização dos arquivos

Os arquivos são organizados por usuário. As imagens de projetos ficam em subpastas do projeto, enquanto as referências da Biblioteca ficam em uma pasta independente.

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
```

Os nomes dos arquivos são gerados com UUID para evitar conflitos entre imagens.

## 4. Segurança e políticas de acesso

Foram configuradas políticas de armazenamento para usuários autenticados.

As operações permitidas são:

- **SELECT:** consultar arquivos;
- **INSERT:** enviar arquivos;
- **UPDATE:** atualizar arquivos;
- **DELETE:** excluir arquivos.

As políticas verificam se o primeiro diretório do caminho do arquivo corresponde ao ID do usuário autenticado.

Expressão utilizada nas políticas:

```sql
(bucket_id = 'fotos-projetos')
AND
((storage.foldername(name))[1] = auth.uid()::text)
```

Dessa forma, cada usuário pode acessar e gerenciar somente os arquivos armazenados dentro de sua própria pasta.

## 5. Funcionamento no sistema

O sistema utiliza o cliente Supabase no servidor para realizar as operações de armazenamento.

### Envio de imagens

Antes do envio, o sistema verifica:

- Se o arquivo foi selecionado;
- Se o formato é JPEG, PNG ou WebP;
- Se o tamanho não ultrapassa 5 MB.

Após a validação, o arquivo é enviado ao bucket `fotos-projetos`, e seu caminho é registrado no banco de dados.

### Visualização

Como o bucket é privado, as imagens são disponibilizadas por meio de URLs assinadas, com validade limitada.

### Atualização e exclusão

Ao substituir uma imagem, o sistema envia o novo arquivo, atualiza o caminho registrado no banco de dados e tenta remover o arquivo anterior.

Ao excluir uma foto, o caminho é desvinculado do registro correspondente e o arquivo é removido do Storage.

As imagens da Biblioteca são independentes dos projetos. Seus caminhos são registrados na tabela `fotos_biblioteca`, vinculados diretamente ao usuário. Ao excluir uma referência, o registro é removido e o sistema tenta remover também o arquivo correspondente do bucket.

## 6. Observações

A exclusão dos registros no banco de dados e a remoção dos arquivos no Storage são operações separadas. Portanto, uma falha na remoção de arquivos pode deixar imagens sem referência no banco de dados.

A configuração do bucket e das políticas de acesso deve ser reproduzida no projeto Supabase utilizado em cada ambiente.

## 7. Imagens da Biblioteca

A Biblioteca utiliza o mesmo bucket privado `fotos-projetos`. Os arquivos são armazenados em `ID_DO_USUARIO/biblioteca/` e os registros ficam na tabela `fotos_biblioteca`, associados diretamente ao usuário. A migração `014_biblioteca_fotos.sql` transfere os registros existentes da antiga galeria dos projetos para a Biblioteca, preservando os caminhos dos arquivos, e remove a tabela antiga `fotos_galeria`.
