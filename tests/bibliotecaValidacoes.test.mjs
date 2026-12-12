import test from "node:test";
import assert from "node:assert/strict";
import {
  TAMANHO_MAXIMO_ARQUIVO,
  TAMANHO_MAXIMO_IMAGEM,
  arquivoSuportaVisualizacao,
  formatarTamanhoArquivo,
  normalizarCategoriaBiblioteca,
  obterExtensaoArquivo,
  validarArquivoBiblioteca,
  validarImagemBiblioteca,
  validarLoteImagensBiblioteca,
  validarUrlReferencia,
} from "../lib/bibliotecaValidacoes.mjs";

test("aceita imagens JPG, PNG e WebP dentro do limite de 5 MB", () => {
  for (const [type, expected] of [
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
  ]) {
    const res = validarImagemBiblioteca({ type, size: 1024 * 500 });
    assert.equal(res.extensao, expected);
    assert.equal(res.erro, undefined);
  }
});

test("rejeita imagem com formato inválido ou maior que 5 MB", () => {
  assert.ok(validarImagemBiblioteca({ type: "image/svg+xml", size: 500 }).erro);
  assert.ok(validarImagemBiblioteca({ type: "image/jpeg", size: TAMANHO_MAXIMO_IMAGEM + 1 }).erro);
  assert.ok(validarImagemBiblioteca({ type: "image/png", size: 0 }).erro);
});

test("valida lote de imagens respeitando o limite máximo de 6 por envio", () => {
  const seis = Array.from({ length: 6 }, () => ({ type: "image/png", size: 1024 }));
  const sete = Array.from({ length: 7 }, () => ({ type: "image/png", size: 1024 }));

  assert.equal(validarLoteImagensBiblioteca(seis).itens.length, 6);
  assert.ok(validarLoteImagensBiblioteca(sete).erro);
  assert.ok(validarLoteImagensBiblioteca([]).erro);
});

test("aceita PDF, TXT, CSV, DOCX e XLSX dentro do limite de 10 MB", () => {
  assert.equal(
    validarArquivoBiblioteca({ name: "receita.pdf", type: "application/pdf", size: 2048 }).extensao,
    "pdf"
  );
  assert.equal(
    validarArquivoBiblioteca({ name: "pontos.csv", type: "application/vnd.ms-excel", size: 1024 }).extensao,
    "csv"
  );
  assert.equal(
    validarArquivoBiblioteca({ name: "notas.txt", type: "text/plain", size: 512 }).extensao,
    "txt"
  );
});

test("rejeita arquivos executáveis ou maiores que 10 MB", () => {
  assert.ok(validarArquivoBiblioteca({ name: "script.js", type: "application/javascript", size: 100 }).erro);
  assert.ok(validarArquivoBiblioteca({ name: "grande.pdf", type: "application/pdf", size: TAMANHO_MAXIMO_ARQUIVO + 1 }).erro);
});

test("valida URLs http e https e bloqueia protocolos perigosos", () => {
  assert.equal(
    validarUrlReferencia("  https://exemplo.com/ponto?a=1 ").url,
    "https://exemplo.com/ponto?a=1"
  );
  assert.equal(
    validarUrlReferencia("http://blog.teste.org").url,
    "http://blog.teste.org/"
  );
  assert.ok(validarUrlReferencia("javascript:alert(1)").erro);
  assert.ok(validarUrlReferencia("data:text/html,<h1>x</h1>").erro);
  assert.ok(validarUrlReferencia("sem-protocolo.com").erro);
  assert.ok(validarUrlReferencia("").erro);
});

test("normaliza categoria opcional e rejeita categoria muito longa", () => {
  assert.deepEqual(normalizarCategoriaBiblioteca("   "), { categoria: null });
  assert.deepEqual(normalizarCategoriaBiblioteca(" Pontos "), { categoria: "Pontos" });
  assert.ok(normalizarCategoriaBiblioteca("a".repeat(61)).erro);
});

test("formata tamanho e identifica extensão e suporte a visualização", () => {
  assert.equal(formatarTamanhoArquivo(500), "500 B");
  assert.equal(formatarTamanhoArquivo(2048), "2 KB");
  assert.equal(obterExtensaoArquivo("receita-bolsa.pdf", "application/pdf"), "PDF");
  assert.equal(arquivoSuportaVisualizacao("application/pdf", "receita.pdf"), true);
  assert.equal(arquivoSuportaVisualizacao("application/msword", "receita.doc"), false);
});
