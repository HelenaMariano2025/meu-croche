"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  editarReferenciaBiblioteca,
  excluirReferenciaBiblioteca,
} from "@/app/actions/bibliotecaActions";
import {
  CATEGORIAS_BIBLIOTECA,
  LIMITE_CONTEUDO_ANOTACAO,
  LIMITE_LEGENDA,
  LIMITE_TITULO,
  LIMITE_URL,
  arquivoSuportaVisualizacao,
  formatarTamanhoArquivo,
  obterExtensaoArquivo,
  obterRotuloTipo,
  validarUrlReferencia,
} from "@/lib/bibliotecaValidacoes.mjs";
import { IconeDownload, IconeLinkExterno } from "./IconesBiblioteca";
import styles from "./biblioteca.module.css";

function formatarDataCompleta(dataISO) {
  if (!dataISO) return "";
  return new Date(dataISO).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

export function ModalEditarReferencia({ referencia, onFechar, onSucesso }) {
  const dialogoRef = useRef(null);
  const [titulo, setTitulo] = useState(referencia?.titulo || "");
  const [legenda, setLegenda] = useState(referencia?.legenda || "");
  const [categoria, setCategoria] = useState(referencia?.categoria || "");
  const [url, setUrl] = useState(referencia?.url || "");
  const [conteudo, setConteudo] = useState(referencia?.conteudo || "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (referencia && !dialogo.open) dialogo.showModal();
  }, [referencia]);

  if (!referencia) return null;

  function fechar() {
    if (salvando) return;
    onFechar();
  }

  async function handleSalvar(evento) {
    evento.preventDefault();
    setErro("");

    if (referencia.tipo === "link") {
      if (!titulo.trim()) {
        setErro("Informe o título do link.");
        return;
      }
      const urlCheck = validarUrlReferencia(url);
      if (urlCheck.erro) {
        setErro(urlCheck.erro);
        return;
      }
    }

    if (referencia.tipo === "anotacao") {
      if (!titulo.trim()) {
        setErro("Informe o título da anotação.");
        return;
      }
      if (!conteudo.trim()) {
        setErro("Escreva o texto da anotação.");
        return;
      }
    }

    const formData = new FormData();
    formData.append("titulo", titulo.trim());
    formData.append("categoria", categoria);
    if (referencia.tipo === "anotacao") {
      formData.append("conteudo", conteudo.trim());
    } else {
      formData.append("legenda", legenda.trim());
    }
    if (referencia.tipo === "link") {
      formData.append("url", url.trim());
    }

    setSalvando(true);
    try {
      const resultado = await editarReferenciaBiblioteca(referencia.id, null, formData);
      if (!resultado.success) {
        setErro(resultado.message);
        return;
      }
      onSucesso(resultado.message);
    } catch {
      setErro("Não foi possível salvar as alterações. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <dialog
      ref={dialogoRef}
      className={styles.dialogo}
      aria-labelledby="titulo-editar-referencia"
      onClick={(evento) => {
        if (evento.target === dialogoRef.current) fechar();
      }}
      onCancel={(evento) => {
        evento.preventDefault();
        fechar();
      }}
    >
      <div className={styles.modalConteudo}>
        <header className={styles.modalCabecalho}>
          <div>
            <p className={styles.modalEyebrow}>{obterRotuloTipo(referencia.tipo)}</p>
            <h2 id="titulo-editar-referencia">Editar referência</h2>
            <p>Atualize as informações sem precisar excluir ou reenviar o item.</p>
          </div>
          <button
            type="button"
            className={styles.botaoFechar}
            onClick={fechar}
            aria-label="Fechar edição"
            disabled={salvando}
          >
            ×
          </button>
        </header>

        <form onSubmit={handleSalvar} className={styles.formularioModal} noValidate>
          <div className={styles.grupoCampos}>
            <div className={styles.gradeDupla}>
              <div className={styles.campo}>
                <label htmlFor="editar-titulo">
                  Título{" "}
                  <span>
                    {referencia.tipo === "link" || referencia.tipo === "anotacao"
                      ? "Obrigatório"
                      : "Opcional"}
                  </span>
                </label>
                <input
                  id="editar-titulo"
                  type="text"
                  value={titulo}
                  onChange={(evento) => setTitulo(evento.target.value)}
                  maxLength={LIMITE_TITULO}
                  required={referencia.tipo === "link" || referencia.tipo === "anotacao"}
                  disabled={salvando}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="editar-categoria">
                  Categoria <span>Opcional</span>
                </label>
                <select
                  id="editar-categoria"
                  value={categoria}
                  onChange={(evento) => setCategoria(evento.target.value)}
                  disabled={salvando}
                >
                  <option value="">Sem categoria</option>
                  {categoria && !CATEGORIAS_BIBLIOTECA.includes(categoria) && (
                    <option value={categoria}>{categoria}</option>
                  )}
                  {CATEGORIAS_BIBLIOTECA.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {referencia.tipo === "link" && (
              <div className={styles.campo}>
                <label htmlFor="editar-url">
                  Endereço (URL) <span>Obrigatório</span>
                </label>
                <input
                  id="editar-url"
                  type="url"
                  value={url}
                  onChange={(evento) => setUrl(evento.target.value)}
                  maxLength={LIMITE_URL}
                  required
                  disabled={salvando}
                />
              </div>
            )}

            {referencia.tipo === "anotacao" ? (
              <div className={styles.campo}>
                <label htmlFor="editar-conteudo">
                  Texto da anotação <span>Obrigatório</span>
                </label>
                <textarea
                  id="editar-conteudo"
                  value={conteudo}
                  onChange={(evento) => setConteudo(evento.target.value)}
                  rows={8}
                  maxLength={LIMITE_CONTEUDO_ANOTACAO}
                  required
                  disabled={salvando}
                />
              </div>
            ) : (
              <div className={styles.campo}>
                <label htmlFor="editar-legenda">
                  {referencia.tipo === "imagem" ? "Legenda ou descrição" : "Descrição"}{" "}
                  <span>Opcional</span>
                </label>
                <textarea
                  id="editar-legenda"
                  value={legenda}
                  onChange={(evento) => setLegenda(evento.target.value)}
                  rows={4}
                  maxLength={LIMITE_LEGENDA}
                  disabled={salvando}
                />
              </div>
            )}
          </div>

          {erro && (
            <p className={styles.mensagemErro} role="alert" aria-live="polite">
              {erro}
            </p>
          )}

          <footer className={styles.rodapeFormulario}>
            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={fechar}
              disabled={salvando}
            >
              Cancelar
            </button>
            <button type="submit" className={styles.botaoSalvar} disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}

export function ModalVisualizarReferencia({ referencia, onFechar, onEditar }) {
  const dialogoRef = useRef(null);

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (referencia && !dialogo.open) dialogo.showModal();
  }, [referencia]);

  if (!referencia) return null;

  const tituloExibicao =
    referencia.titulo ||
    referencia.nome_arquivo ||
    obterRotuloTipo(referencia.tipo);

  const podeVisualizarDocumento =
    referencia.tipo === "arquivo" &&
    referencia.urlAssinada &&
    arquivoSuportaVisualizacao(referencia.tipo_mime, referencia.nome_arquivo);

  return (
    <dialog
      ref={dialogoRef}
      className={`${styles.dialogo} ${styles.dialogoAmplo}`}
      aria-labelledby="titulo-visualizar-referencia"
      onClick={(evento) => {
        if (evento.target === dialogoRef.current) onFechar();
      }}
      onCancel={(evento) => {
        evento.preventDefault();
        onFechar();
      }}
    >
      <div className={styles.modalConteudo}>
        <header className={styles.modalCabecalho}>
          <div>
            <div className={styles.badgesVisualizacao}>
              <span className={styles.badgeTipo}>{obterRotuloTipo(referencia.tipo)}</span>
              {referencia.categoria && (
                <span className={styles.badgeCategoria}>{referencia.categoria}</span>
              )}
            </div>
            <h2 id="titulo-visualizar-referencia">{tituloExibicao}</h2>
            <p className={styles.dataVisualizacao}>
              Salvo em {formatarDataCompleta(referencia.criado_em)}
            </p>
          </div>
          <button
            type="button"
            className={styles.botaoFechar}
            onClick={onFechar}
            aria-label="Fechar visualização"
          >
            ×
          </button>
        </header>

        <div className={styles.corpoVisualizacao}>
          {referencia.tipo === "imagem" && (
            <>
              {referencia.urlAssinada ? (
                <div className={styles.molduraImagemAmpliada}>
                  <Image
                    src={referencia.urlAssinada}
                    alt={referencia.legenda || tituloExibicao}
                    width={1200}
                    height={900}
                    className={styles.imagemAmpliada}
                    unoptimized
                  />
                </div>
              ) : (
                <p className={styles.mensagemErro}>Imagem indisponível no momento.</p>
              )}
              {referencia.legenda && (
                <p className={styles.textoVisualizacao}>{referencia.legenda}</p>
              )}
            </>
          )}

          {referencia.tipo === "anotacao" && (
            <div className={styles.leitorAnotacao}>
              <p className={styles.textoAnotacaoCompleto}>{referencia.conteudo}</p>
            </div>
          )}

          {referencia.tipo === "arquivo" && (
            <div className={styles.visualizacaoArquivo}>
              <div className={styles.resumoArquivoModal}>
                <span className={styles.badgeExtensao}>
                  {obterExtensaoArquivo(referencia.nome_arquivo, referencia.tipo_mime)}
                </span>
                <div className={styles.dadosDocumento}>
                  <strong>{referencia.nome_arquivo || tituloExibicao}</strong>
                  <span>{formatarTamanhoArquivo(referencia.tamanho_bytes)}</span>
                </div>
                <div className={styles.acoesArquivoModal}>
                  {referencia.urlAssinada && (
                    <a
                      href={referencia.urlAssinada}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.botaoSecundarioModal}
                    >
                      <IconeLinkExterno className={styles.iconeBotao} />
                      Abrir em nova aba
                    </a>
                  )}
                  {(referencia.urlDownload || referencia.urlAssinada) && (
                    <a
                      href={referencia.urlDownload || referencia.urlAssinada}
                      download={referencia.nome_arquivo || true}
                      className={styles.botaoSalvar}
                    >
                      <IconeDownload className={styles.iconeBotao} />
                      Baixar
                    </a>
                  )}
                </div>
              </div>

              {referencia.legenda && (
                <p className={styles.textoVisualizacao}>{referencia.legenda}</p>
              )}

              {podeVisualizarDocumento ? (
                <iframe
                  src={referencia.urlAssinada}
                  title={`Pré-visualização de ${tituloExibicao}`}
                  className={styles.visorDocumento}
                />
              ) : (
                <p className={styles.avisoVisualizacao}>
                  A pré-visualização direta no navegador está disponível para PDFs e arquivos de texto. Use o botão acima para baixar o arquivo.
                </p>
              )}
            </div>
          )}
        </div>

        <footer className={styles.rodapeFormulario}>
          <button
            type="button"
            className={styles.botaoCancelar}
            onClick={() => {
              onFechar();
              onEditar(referencia);
            }}
          >
            Editar informações
          </button>
          <button type="button" className={styles.botaoSalvar} onClick={onFechar}>
            Fechar
          </button>
        </footer>
      </div>
    </dialog>
  );
}

export function ModalConfirmarExclusao({ referencia, onFechar, onConcluir }) {
  const dialogoRef = useRef(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (referencia && !dialogo.open) dialogo.showModal();
  }, [referencia]);

  if (!referencia) return null;

  function fechar() {
    if (excluindo) return;
    setErro("");
    onFechar();
  }

  async function confirmar() {
    setErro("");
    setExcluindo(true);
    try {
      const resultado = await excluirReferenciaBiblioteca(referencia.id);
      if (!resultado.success) {
        setErro(resultado.message);
        return;
      }
      onConcluir(resultado.message);
    } catch {
      setErro("Não foi possível excluir a referência. Tente novamente.");
    } finally {
      setExcluindo(false);
    }
  }

  const possuiArquivo = referencia.tipo === "imagem" || referencia.tipo === "arquivo";
  const nomeItem =
    referencia.titulo ||
    referencia.nome_arquivo ||
    obterRotuloTipo(referencia.tipo);

  return (
    <dialog
      ref={dialogoRef}
      className={`${styles.dialogo} ${styles.dialogoPequeno}`}
      aria-labelledby="titulo-confirmacao-exclusao"
      onClick={(evento) => {
        if (evento.target === dialogoRef.current) fechar();
      }}
      onCancel={(evento) => {
        evento.preventDefault();
        fechar();
      }}
    >
      <div className={styles.confirmacao}>
        <p className={styles.modalEyebrow}>Confirmar exclusão</p>
        <h3 id="titulo-confirmacao-exclusao">Excluir “{nomeItem}”?</h3>
        <p>
          {possuiArquivo
            ? "Esta referência será removida da sua Biblioteca e o arquivo armazenado também será apagado."
            : "Esta referência será removida permanentemente da sua Biblioteca."}
        </p>

        {erro && (
          <p className={styles.mensagemErro} role="alert">
            {erro}
          </p>
        )}

        <div className={styles.acoesConfirmacao}>
          <button
            type="button"
            className={styles.botaoCancelar}
            onClick={fechar}
            disabled={excluindo}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={styles.botaoConfirmar}
            onClick={confirmar}
            disabled={excluindo}
          >
            {excluindo ? "Excluindo..." : "Excluir referência"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
