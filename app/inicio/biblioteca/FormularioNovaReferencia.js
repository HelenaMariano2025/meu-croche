"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  adicionarAnotacaoBiblioteca,
  adicionarArquivoBiblioteca,
  adicionarFotosBiblioteca,
  adicionarLinkBiblioteca,
} from "@/app/actions/bibliotecaActions";
import {
  ACCEPT_ARQUIVOS,
  ACCEPT_IMAGENS,
  CATEGORIAS_BIBLIOTECA,
  LIMITE_CONTEUDO_ANOTACAO,
  LIMITE_LEGENDA,
  LIMITE_TITULO,
  LIMITE_URL,
  MAXIMO_IMAGENS_ENVIO,
  formatarTamanhoArquivo,
  obterExtensaoArquivo,
  validarArquivoBiblioteca,
  validarImagemBiblioteca,
  validarUrlReferencia,
} from "@/lib/bibliotecaValidacoes.mjs";
import {
  IconeAnotacao,
  IconeArquivo,
  IconeImagem,
  IconeLink,
  IconeUpload,
} from "./IconesBiblioteca";
import styles from "./biblioteca.module.css";

const ABAS_TIPO = [
  { valor: "imagem", rotulo: "Imagens", Icone: IconeImagem },
  { valor: "link", rotulo: "Link", Icone: IconeLink },
  { valor: "arquivo", rotulo: "Arquivo / PDF", Icone: IconeArquivo },
  { valor: "anotacao", rotulo: "Anotação", Icone: IconeAnotacao },
];

export default function FormularioNovaReferencia({ aberto, onFechar, onSucesso }) {
  const dialogoRef = useRef(null);
  const inputImagensRef = useRef(null);
  const inputArquivoRef = useRef(null);
  const imagensAtivasRef = useRef([]);

  const [tipoAtivo, setTipoAtivo] = useState("imagem");
  const [enviando, setEnviando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");
  const [arrastandoImagem, setArrastandoImagem] = useState(false);
  const [arrastandoArquivo, setArrastandoArquivo] = useState(false);

  // Campos de imagens (multi-upload)
  const [imagensSelecionadas, setImagensSelecionadas] = useState([]);
  const [categoriaImagem, setCategoriaImagem] = useState("");

  // Campos de link
  const [tituloLink, setTituloLink] = useState("");
  const [urlLink, setUrlLink] = useState("");
  const [categoriaLink, setCategoriaLink] = useState("");
  const [descricaoLink, setDescricaoLink] = useState("");

  // Campos de arquivo
  const [arquivoSelecionado, setArquivoSelecionado] = useState(null);
  const [tituloArquivo, setTituloArquivo] = useState("");
  const [categoriaArquivo, setCategoriaArquivo] = useState("");
  const [descricaoArquivo, setDescricaoArquivo] = useState("");

  // Campos de anotação
  const [tituloAnotacao, setTituloAnotacao] = useState("");
  const [categoriaAnotacao, setCategoriaAnotacao] = useState("");
  const [conteudoAnotacao, setConteudoAnotacao] = useState("");

  useEffect(() => {
    imagensAtivasRef.current = imagensSelecionadas;
  }, [imagensSelecionadas]);

  useEffect(() => {
    return () => {
      imagensAtivasRef.current.forEach((item) => URL.revokeObjectURL(item.previa));
    };
  }, []);

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) {
      dialogo.showModal();
    } else if (!aberto && dialogo.open) {
      dialogo.close();
    }
  }, [aberto]);

  function limparTudo() {
    imagensAtivasRef.current.forEach((item) => URL.revokeObjectURL(item.previa));
    setImagensSelecionadas([]);
    setCategoriaImagem("");
    setTituloLink("");
    setUrlLink("");
    setCategoriaLink("");
    setDescricaoLink("");
    setArquivoSelecionado(null);
    setTituloArquivo("");
    setCategoriaArquivo("");
    setDescricaoArquivo("");
    setTituloAnotacao("");
    setCategoriaAnotacao("");
    setConteudoAnotacao("");
    setErroFormulario("");
    if (inputImagensRef.current) inputImagensRef.current.value = "";
    if (inputArquivoRef.current) inputArquivoRef.current.value = "";
  }

  function fecharModal() {
    if (enviando) return;
    setErroFormulario("");
    onFechar();
  }

  function adicionarArquivosImagem(fileList) {
    const lista = Array.from(fileList || []);
    if (lista.length === 0) return;

    setErroFormulario("");
    const novas = [];
    const erros = [];

    for (const arquivo of lista) {
      if (imagensSelecionadas.length + novas.length >= MAXIMO_IMAGENS_ENVIO) {
        erros.push(`Você pode enviar no máximo ${MAXIMO_IMAGENS_ENVIO} imagens por vez.`);
        break;
      }

      const validacao = validarImagemBiblioteca(arquivo);
      if (validacao.erro) {
        erros.push(`${arquivo.name}: ${validacao.erro}`);
        continue;
      }

      const jaExiste = imagensSelecionadas.some(
        (item) =>
          item.arquivo.name === arquivo.name &&
          item.arquivo.size === arquivo.size &&
          item.arquivo.lastModified === arquivo.lastModified
      );
      if (jaExiste) continue;

      novas.push({
        id: crypto.randomUUID(),
        arquivo,
        previa: URL.createObjectURL(arquivo),
        titulo: "",
        legenda: "",
      });
    }

    if (novas.length > 0) {
      setImagensSelecionadas((anterior) => [...anterior, ...novas]);
    }
    if (erros.length > 0) {
      setErroFormulario(erros[0]);
    }
    if (inputImagensRef.current) {
      inputImagensRef.current.value = "";
    }
  }

  function atualizarMetadadoImagem(id, campo, valor) {
    setImagensSelecionadas((anterior) =>
      anterior.map((item) => (item.id === id ? { ...item, [campo]: valor } : item))
    );
  }

  function removerImagemSelecionada(id) {
    setImagensSelecionadas((anterior) => {
      const alvo = anterior.find((item) => item.id === id);
      if (alvo) URL.revokeObjectURL(alvo.previa);
      return anterior.filter((item) => item.id !== id);
    });
    setErroFormulario("");
  }

  function selecionarArquivoDocumento(arquivo) {
    if (!arquivo) return;
    setErroFormulario("");

    const validacao = validarArquivoBiblioteca(arquivo);
    if (validacao.erro) {
      setErroFormulario(validacao.erro);
      if (inputArquivoRef.current) inputArquivoRef.current.value = "";
      return;
    }

    setArquivoSelecionado(arquivo);
    if (!tituloArquivo.trim()) {
      const semExt = arquivo.name.replace(/\.[^/.]+$/, "").trim();
      setTituloArquivo(semExt.slice(0, LIMITE_TITULO));
    }
    if (inputArquivoRef.current) inputArquivoRef.current.value = "";
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErroFormulario("");

    if (tipoAtivo === "imagem") {
      if (imagensSelecionadas.length === 0) {
        setErroFormulario("Selecione pelo menos uma imagem para adicionar.");
        return;
      }

      const formData = new FormData();
      formData.append("categoria", categoriaImagem);
      for (const item of imagensSelecionadas) {
        formData.append("fotos", item.arquivo);
        formData.append("titulos", item.titulo.trim());
        formData.append("legendas", item.legenda.trim());
      }

      setEnviando(true);
      try {
        const res = await adicionarFotosBiblioteca(null, formData);
        if (!res.success) {
          setErroFormulario(res.message);
          return;
        }
        limparTudo();
        onSucesso(res.message);
      } catch {
        setErroFormulario("Ocorreu um erro ao enviar as imagens. Tente novamente.");
      } finally {
        setEnviando(false);
      }
      return;
    }

    if (tipoAtivo === "link") {
      if (!tituloLink.trim()) {
        setErroFormulario("Informe o título do link.");
        return;
      }
      const urlCheck = validarUrlReferencia(urlLink);
      if (urlCheck.erro) {
        setErroFormulario(urlCheck.erro);
        return;
      }

      const formData = new FormData();
      formData.append("titulo", tituloLink.trim());
      formData.append("url", urlCheck.url);
      formData.append("categoria", categoriaLink);
      formData.append("legenda", descricaoLink.trim());

      setEnviando(true);
      try {
        const res = await adicionarLinkBiblioteca(null, formData);
        if (!res.success) {
          setErroFormulario(res.message);
          return;
        }
        limparTudo();
        onSucesso(res.message);
      } catch {
        setErroFormulario("Não foi possível salvar o link. Tente novamente.");
      } finally {
        setEnviando(false);
      }
      return;
    }

    if (tipoAtivo === "arquivo") {
      if (!arquivoSelecionado) {
        setErroFormulario("Selecione um arquivo para enviar.");
        return;
      }

      const formData = new FormData();
      formData.append("arquivo", arquivoSelecionado);
      formData.append("titulo", tituloArquivo.trim());
      formData.append("categoria", categoriaArquivo);
      formData.append("legenda", descricaoArquivo.trim());

      setEnviando(true);
      try {
        const res = await adicionarArquivoBiblioteca(null, formData);
        if (!res.success) {
          setErroFormulario(res.message);
          return;
        }
        limparTudo();
        onSucesso(res.message);
      } catch {
        setErroFormulario("Não foi possível enviar o arquivo. Tente novamente.");
      } finally {
        setEnviando(false);
      }
      return;
    }

    if (tipoAtivo === "anotacao") {
      if (!tituloAnotacao.trim()) {
        setErroFormulario("Informe o título da anotação.");
        return;
      }
      if (!conteudoAnotacao.trim()) {
        setErroFormulario("Escreva o conteúdo da anotação.");
        return;
      }

      const formData = new FormData();
      formData.append("titulo", tituloAnotacao.trim());
      formData.append("categoria", categoriaAnotacao);
      formData.append("conteudo", conteudoAnotacao.trim());

      setEnviando(true);
      try {
        const res = await adicionarAnotacaoBiblioteca(null, formData);
        if (!res.success) {
          setErroFormulario(res.message);
          return;
        }
        limparTudo();
        onSucesso(res.message);
      } catch {
        setErroFormulario("Não foi possível salvar a anotação. Tente novamente.");
      } finally {
        setEnviando(false);
      }
    }
  }

  return (
    <dialog
      ref={dialogoRef}
      className={styles.dialogo}
      aria-labelledby="titulo-nova-referencia"
      onClick={(evento) => {
        if (evento.target === dialogoRef.current) fecharModal();
      }}
      onCancel={(evento) => {
        evento.preventDefault();
        fecharModal();
      }}
    >
      <div className={styles.modalConteudo}>
        <header className={styles.modalCabecalho}>
          <div>
            <p className={styles.modalEyebrow}>Acervo pessoal</p>
            <h2 id="titulo-nova-referencia">Nova referência</h2>
            <p>Escolha o tipo de material que deseja guardar na sua Biblioteca.</p>
          </div>
          <button
            type="button"
            className={styles.botaoFechar}
            onClick={fecharModal}
            aria-label="Fechar janela de cadastro"
            disabled={enviando}
          >
            ×
          </button>
        </header>

        <div className={styles.seletorTipos} role="tablist" aria-label="Tipo de referência">
          {ABAS_TIPO.map(({ valor, rotulo, Icone }) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={tipoAtivo === valor}
              className={`${styles.abaTipo} ${tipoAtivo === valor ? styles.abaTipoAtiva : ""}`}
              onClick={() => {
                if (enviando) return;
                setErroFormulario("");
                setTipoAtivo(valor);
              }}
              disabled={enviando}
            >
              <Icone className={styles.abaIcone} />
              <span>{rotulo}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className={styles.formularioModal} noValidate>
          {tipoAtivo === "imagem" && (
            <div className={styles.grupoCampos}>
              <div className={styles.campo}>
                <label htmlFor="imagens-biblioteca">
                  Imagens de referência <span>Obrigatório</span>
                </label>
                <input
                  ref={inputImagensRef}
                  id="imagens-biblioteca"
                  type="file"
                  accept={ACCEPT_IMAGENS}
                  multiple
                  className={styles.inputOculto}
                  onChange={(evento) => adicionarArquivosImagem(evento.target.files)}
                  disabled={enviando}
                />
                <div
                  className={`${styles.areaSoltar} ${arrastandoImagem ? styles.areaSoltarAtiva : ""}`}
                  onDragOver={(evento) => {
                    evento.preventDefault();
                    setArrastandoImagem(true);
                  }}
                  onDragLeave={() => setArrastandoImagem(false)}
                  onDrop={(evento) => {
                    evento.preventDefault();
                    setArrastandoImagem(false);
                    adicionarArquivosImagem(evento.dataTransfer.files);
                  }}
                >
                  <IconeUpload className={styles.iconeUpload} />
                  <strong>Arraste e solte suas imagens aqui</strong>
                  <span>Formatos JPG, PNG ou WebP · até 5 MB por imagem (máx. {MAXIMO_IMAGENS_ENVIO})</span>
                  <button
                    type="button"
                    className={styles.botaoSelecionarArquivo}
                    onClick={() => inputImagensRef.current?.click()}
                    disabled={enviando || imagensSelecionadas.length >= MAXIMO_IMAGENS_ENVIO}
                  >
                    Selecionar do dispositivo
                  </button>
                </div>
              </div>

              {imagensSelecionadas.length > 0 && (
                <div className={styles.listaPrevias} aria-label="Imagens selecionadas para envio">
                  <div className={styles.cabecalhoPrevias}>
                    <span>
                      {imagensSelecionadas.length}{" "}
                      {imagensSelecionadas.length === 1 ? "imagem selecionada" : "imagens selecionadas"}
                    </span>
                    <small>Adicione título ou legenda opcionais antes de enviar.</small>
                  </div>

                  {imagensSelecionadas.map((item, indice) => (
                    <div key={item.id} className={styles.itemPrevia}>
                      <div className={styles.miniaturaPrevia}>
                        <Image
                          src={item.previa}
                          alt={`Pré-visualização da imagem ${item.arquivo.name}`}
                          fill
                          unoptimized
                          sizes="96px"
                        />
                      </div>

                      <div className={styles.camposPrevia}>
                        <div className={styles.topoPrevia}>
                          <span className={styles.nomeArquivoPrevia}>
                            {item.arquivo.name} · {formatarTamanhoArquivo(item.arquivo.size)}
                          </span>
                          <button
                            type="button"
                            className={styles.botaoRemoverPrevia}
                            onClick={() => removerImagemSelecionada(item.id)}
                            aria-label={`Remover imagem ${item.arquivo.name}`}
                            disabled={enviando}
                          >
                            Remover
                          </button>
                        </div>

                        <div className={styles.gradePrevia}>
                          <div className={styles.campoCompacto}>
                            <label htmlFor={`titulo-img-${item.id}`}>
                              Título (imagem {indice + 1})
                            </label>
                            <input
                              id={`titulo-img-${item.id}`}
                              type="text"
                              value={item.titulo}
                              onChange={(evento) =>
                                atualizarMetadadoImagem(item.id, "titulo", evento.target.value)
                              }
                              placeholder="Ex.: Ponto pipoca em relevo"
                              maxLength={LIMITE_TITULO}
                              disabled={enviando}
                            />
                          </div>

                          <div className={styles.campoCompacto}>
                            <label htmlFor={`legenda-img-${item.id}`}>Legenda ou descrição</label>
                            <input
                              id={`legenda-img-${item.id}`}
                              type="text"
                              value={item.legenda}
                              onChange={(evento) =>
                                atualizarMetadadoImagem(item.id, "legenda", evento.target.value)
                              }
                              placeholder="Ex.: Agulha 3,5 mm, fio 100% algodão"
                              maxLength={LIMITE_LEGENDA}
                              disabled={enviando}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.campo}>
                <label htmlFor="categoria-imagem">
                  Categoria <span>Opcional</span>
                </label>
                <select
                  id="categoria-imagem"
                  value={categoriaImagem}
                  onChange={(evento) => setCategoriaImagem(evento.target.value)}
                  disabled={enviando}
                >
                  <option value="">Sem categoria</option>
                  {CATEGORIAS_BIBLIOTECA.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {tipoAtivo === "link" && (
            <div className={styles.grupoCampos}>
              <div className={styles.campo}>
                <label htmlFor="link-titulo">
                  Título do link <span>Obrigatório</span>
                </label>
                <input
                  id="link-titulo"
                  type="text"
                  value={tituloLink}
                  onChange={(evento) => setTituloLink(evento.target.value)}
                  placeholder="Ex.: Vídeo aula de quadrado da vovó"
                  maxLength={LIMITE_TITULO}
                  required
                  disabled={enviando}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="link-url">
                  Endereço (URL) <span>Obrigatório</span>
                </label>
                <input
                  id="link-url"
                  type="url"
                  value={urlLink}
                  onChange={(evento) => setUrlLink(evento.target.value)}
                  placeholder="https://..."
                  maxLength={LIMITE_URL}
                  required
                  disabled={enviando}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="link-categoria">
                  Categoria <span>Opcional</span>
                </label>
                <select
                  id="link-categoria"
                  value={categoriaLink}
                  onChange={(evento) => setCategoriaLink(evento.target.value)}
                  disabled={enviando}
                >
                  <option value="">Sem categoria</option>
                  {CATEGORIAS_BIBLIOTECA.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.campo}>
                <label htmlFor="link-descricao">
                  Descrição <span>Opcional</span>
                </label>
                <textarea
                  id="link-descricao"
                  value={descricaoLink}
                  onChange={(evento) => setDescricaoLink(evento.target.value)}
                  placeholder="Anote por que salvou este link ou detalhes importantes..."
                  rows={3}
                  maxLength={LIMITE_LEGENDA}
                  disabled={enviando}
                />
              </div>
            </div>
          )}

          {tipoAtivo === "arquivo" && (
            <div className={styles.grupoCampos}>
              <div className={styles.campo}>
                <label htmlFor="arquivo-biblioteca">
                  Arquivo ou PDF <span>Obrigatório</span>
                </label>
                <input
                  ref={inputArquivoRef}
                  id="arquivo-biblioteca"
                  type="file"
                  accept={ACCEPT_ARQUIVOS}
                  className={styles.inputOculto}
                  onChange={(evento) => selecionarArquivoDocumento(evento.target.files?.[0])}
                  disabled={enviando}
                />

                {!arquivoSelecionado ? (
                  <div
                    className={`${styles.areaSoltar} ${arrastandoArquivo ? styles.areaSoltarAtiva : ""}`}
                    onDragOver={(evento) => {
                      evento.preventDefault();
                      setArrastandoArquivo(true);
                    }}
                    onDragLeave={() => setArrastandoArquivo(false)}
                    onDrop={(evento) => {
                      evento.preventDefault();
                      setArrastandoArquivo(false);
                      selecionarArquivoDocumento(evento.dataTransfer.files?.[0]);
                    }}
                  >
                    <IconeUpload className={styles.iconeUpload} />
                    <strong>Arraste um PDF ou documento aqui</strong>
                    <span>PDF, TXT, CSV, DOC, DOCX ou XLSX · até 10 MB</span>
                    <button
                      type="button"
                      className={styles.botaoSelecionarArquivo}
                      onClick={() => inputArquivoRef.current?.click()}
                      disabled={enviando}
                    >
                      Selecionar arquivo
                    </button>
                  </div>
                ) : (
                  <div className={styles.previaDocumento}>
                    <span className={styles.badgeExtensao}>
                      {obterExtensaoArquivo(arquivoSelecionado.name, arquivoSelecionado.type)}
                    </span>
                    <div className={styles.dadosDocumento}>
                      <strong>{arquivoSelecionado.name}</strong>
                      <span>{formatarTamanhoArquivo(arquivoSelecionado.size)}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.botaoRemoverPrevia}
                      onClick={() => {
                        setArquivoSelecionado(null);
                        setErroFormulario("");
                      }}
                      disabled={enviando}
                    >
                      Trocar
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.gradeDupla}>
                <div className={styles.campo}>
                  <label htmlFor="arquivo-titulo">
                    Título <span>Opcional</span>
                  </label>
                  <input
                    id="arquivo-titulo"
                    type="text"
                    value={tituloArquivo}
                    onChange={(evento) => setTituloArquivo(evento.target.value)}
                    placeholder="Nome de exibição do arquivo"
                    maxLength={LIMITE_TITULO}
                    disabled={enviando}
                  />
                </div>

                <div className={styles.campo}>
                  <label htmlFor="arquivo-categoria">
                    Categoria <span>Opcional</span>
                  </label>
                  <select
                    id="arquivo-categoria"
                    value={categoriaArquivo}
                    onChange={(evento) => setCategoriaArquivo(evento.target.value)}
                    disabled={enviando}
                  >
                    <option value="">Sem categoria</option>
                    {CATEGORIAS_BIBLIOTECA.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.campo}>
                <label htmlFor="arquivo-descricao">
                  Descrição <span>Opcional</span>
                </label>
                <textarea
                  id="arquivo-descricao"
                  value={descricaoArquivo}
                  onChange={(evento) => setDescricaoArquivo(evento.target.value)}
                  placeholder="Informações sobre a receita, gráfico ou tabela..."
                  rows={3}
                  maxLength={LIMITE_LEGENDA}
                  disabled={enviando}
                />
              </div>
            </div>
          )}

          {tipoAtivo === "anotacao" && (
            <div className={styles.grupoCampos}>
              <div className={styles.gradeDupla}>
                <div className={styles.campo}>
                  <label htmlFor="anotacao-titulo">
                    Título <span>Obrigatório</span>
                  </label>
                  <input
                    id="anotacao-titulo"
                    type="text"
                    value={tituloAnotacao}
                    onChange={(evento) => setTituloAnotacao(evento.target.value)}
                    placeholder="Ex.: Receita base de sousplat"
                    maxLength={LIMITE_TITULO}
                    required
                    disabled={enviando}
                  />
                </div>

                <div className={styles.campo}>
                  <label htmlFor="anotacao-categoria">
                    Categoria <span>Opcional</span>
                  </label>
                  <select
                    id="anotacao-categoria"
                    value={categoriaAnotacao}
                    onChange={(evento) => setCategoriaAnotacao(evento.target.value)}
                    disabled={enviando}
                  >
                    <option value="">Sem categoria</option>
                    {CATEGORIAS_BIBLIOTECA.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.campo}>
                <label htmlFor="anotacao-conteudo">
                  Anotação <span>Obrigatório</span>
                </label>
                <textarea
                  id="anotacao-conteudo"
                  value={conteudoAnotacao}
                  onChange={(evento) => setConteudoAnotacao(evento.target.value)}
                  placeholder="Escreva carreiras, pontos, medidas ou lembretes..."
                  rows={7}
                  maxLength={LIMITE_CONTEUDO_ANOTACAO}
                  required
                  disabled={enviando}
                />
                <small>
                  {conteudoAnotacao.length.toLocaleString("pt-BR")} /{" "}
                  {LIMITE_CONTEUDO_ANOTACAO.toLocaleString("pt-BR")} caracteres
                </small>
              </div>
            </div>
          )}

          {erroFormulario && (
            <p className={styles.mensagemErro} role="alert" aria-live="polite">
              {erroFormulario}
            </p>
          )}

          <footer className={styles.rodapeFormulario}>
            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={fecharModal}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.botaoSalvar}
              disabled={enviando}
            >
              {enviando
                ? "Salvando na Biblioteca..."
                : tipoAtivo === "imagem" && imagensSelecionadas.length > 1
                  ? `Salvar ${imagensSelecionadas.length} imagens`
                  : "Salvar referência"}
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
