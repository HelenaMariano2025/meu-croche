export const BUCKET_IMAGENS_BIBLIOTECA = "fotos-projetos";
export const BUCKET_ARQUIVOS_BIBLIOTECA = "arquivos-biblioteca";

export const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024;
export const MAXIMO_IMAGENS_ENVIO = 6;
export const TAMANHO_MAXIMO_ARQUIVO = 10 * 1024 * 1024;

export const LIMITE_TITULO = 120;
export const LIMITE_LEGENDA = 1000;
export const LIMITE_CATEGORIA = 60;
export const LIMITE_URL = 2000;
export const LIMITE_CONTEUDO_ANOTACAO = 10000;

export const TIPOS_REFERENCIA = [
  { valor: "imagem", rotulo: "Imagem", plural: "Imagens" },
  { valor: "link", rotulo: "Link", plural: "Links" },
  { valor: "arquivo", rotulo: "Arquivo", plural: "Arquivos e PDFs" },
  { valor: "anotacao", rotulo: "Anotação", plural: "Anotações" },
];

export const CATEGORIAS_BIBLIOTECA = [
  "Pontos",
  "Gráficos",
  "Receitas",
  "Peças",
  "Cores e fios",
  "Tutoriais",
  "Inspirações",
  "Outro",
];

export const EXTENSOES_IMAGEM = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const EXTENSOES_ARQUIVO = {
  "application/pdf": "pdf",
  "text/plain": "txt",
  "text/csv": "csv",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
};

export const ACCEPT_IMAGENS = "image/jpeg,image/png,image/webp";
export const ACCEPT_ARQUIVOS = ".pdf,.txt,.csv,.doc,.docx,.xlsx,application/pdf,text/plain,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function validarImagemBiblioteca(arquivo) {
  if (!arquivo || typeof arquivo.size !== "number" || arquivo.size <= 0) {
    return { erro: "Selecione uma imagem válida." };
  }

  const extensao = EXTENSOES_IMAGEM[arquivo.type];
  if (!extensao) {
    return { erro: "Envie imagens nos formatos JPG, PNG ou WebP." };
  }

  if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
    return { erro: "Cada imagem deve ter no máximo 5 MB." };
  }

  return { extensao };
}

export function validarLoteImagensBiblioteca(arquivos) {
  if (!Array.isArray(arquivos) || arquivos.length === 0) {
    return { erro: "Selecione pelo menos uma imagem." };
  }

  if (arquivos.length > MAXIMO_IMAGENS_ENVIO) {
    return {
      erro: `Envie no máximo ${MAXIMO_IMAGENS_ENVIO} imagens por vez.`,
    };
  }

  const itens = [];
  for (const arquivo of arquivos) {
    const validacao = validarImagemBiblioteca(arquivo);
    if (validacao.erro) {
      return { erro: validacao.erro };
    }
    itens.push({ arquivo, extensao: validacao.extensao });
  }

  return { itens };
}

export function validarArquivoBiblioteca(arquivo) {
  if (!arquivo || typeof arquivo.size !== "number" || arquivo.size <= 0) {
    return { erro: "Selecione um arquivo válido." };
  }

  const nomeArquivo = typeof arquivo.name === "string" ? arquivo.name.trim() : "";
  const extensaoNome = nomeArquivo.includes(".")
    ? nomeArquivo.split(".").pop().toLowerCase()
    : "";

  let extensao = EXTENSOES_ARQUIVO[arquivo.type];
  let tipoMime = arquivo.type;

  // Alguns navegadores enviam CSV como application/vnd.ms-excel ou vazio
  if (!extensao && extensaoNome === "csv" && (!tipoMime || tipoMime === "application/vnd.ms-excel")) {
    extensao = "csv";
    tipoMime = "text/csv";
  }

  if (!extensao) {
    return {
      erro: "Formato não permitido. Envie PDF, TXT, CSV, DOC, DOCX ou XLSX.",
    };
  }

  if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) {
    return { erro: "O arquivo deve ter no máximo 10 MB." };
  }

  return {
    extensao,
    tipoMime,
    nomeArquivo: nomeArquivo.slice(0, 255) || `arquivo.${extensao}`,
  };
}

export function validarUrlReferencia(valor) {
  if (typeof valor !== "string") {
    return { erro: "Informe um link válido." };
  }

  const urlLimpa = valor.trim();
  if (!urlLimpa) {
    return { erro: "Informe o endereço (URL) do link." };
  }

  if (urlLimpa.length > LIMITE_URL) {
    return { erro: `O link deve ter no máximo ${LIMITE_URL} caracteres.` };
  }

  try {
    const urlObj = new URL(urlLimpa);
    if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") {
      return { erro: "Use um link iniciado por http:// ou https://." };
    }
    return { url: urlObj.toString() };
  } catch {
    return { erro: "Informe uma URL válida (ex.: https://exemplo.com)." };
  }
}

export function normalizarCategoriaBiblioteca(valor) {
  if (typeof valor !== "string") return { categoria: null };
  const limpa = valor.trim();
  if (!limpa) return { categoria: null };
  if (limpa.length > LIMITE_CATEGORIA) {
    return { erro: `A categoria deve ter no máximo ${LIMITE_CATEGORIA} caracteres.` };
  }
  return { categoria: limpa };
}

export function formatarTamanhoArquivo(bytes) {
  const valor = Number(bytes);
  if (!Number.isFinite(valor) || valor <= 0) return "";
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${Math.round(valor / 1024)} KB`;
  return `${(valor / (1024 * 1024)).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MB`;
}

export function obterRotuloTipo(tipo) {
  return TIPOS_REFERENCIA.find((item) => item.valor === tipo)?.rotulo || "Referência";
}

export function obterExtensaoArquivo(nomeArquivo, tipoMime) {
  if (typeof nomeArquivo === "string" && nomeArquivo.includes(".")) {
    return nomeArquivo.split(".").pop().toUpperCase().slice(0, 6);
  }
  if (typeof tipoMime === "string" && EXTENSOES_ARQUIVO[tipoMime]) {
    return EXTENSOES_ARQUIVO[tipoMime].toUpperCase();
  }
  return "ARQ";
}

export function arquivoSuportaVisualizacao(tipoMime, nomeArquivo) {
  if (tipoMime === "application/pdf" || tipoMime === "text/plain") return true;
  if (typeof nomeArquivo === "string") {
    return /\.(pdf|txt)$/i.test(nomeArquivo);
  }
  return false;
}
