"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  TIPOS_REFERENCIA,
  arquivoSuportaVisualizacao,
  formatarTamanhoArquivo,
  obterExtensaoArquivo,
  obterRotuloTipo,
} from "@/lib/bibliotecaValidacoes.mjs";
import FormularioNovaReferencia from "./FormularioNovaReferencia";
import {
  ModalConfirmarExclusao,
  ModalEditarReferencia,
  ModalVisualizarReferencia,
} from "./ModaisBiblioteca";
import {
  IconeAnotacao,
  IconeArquivo,
  IconeBusca,
  IconeColecaoVazia,
  IconeDownload,
  IconeLink,
  IconeLinkExterno,
} from "./IconesBiblioteca";
import styles from "./biblioteca.module.css";

function formatarDataCurta(dataISO) {
  if (!dataISO) return "";
  return new Date(dataISO).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

function extrairDominio(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function correspondePeriodo(dataISO, periodo) {
  if (periodo === "todos" || !dataISO) return true;
  const data = new Date(dataISO);
  if (Number.isNaN(data.getTime())) return true;

  const agora = new Date();
  if (periodo === "ano") {
    return data.getFullYear() === agora.getFullYear();
  }

  const dias = periodo === "7d" ? 7 : 30;
  const limite = new Date(agora.getTime() - dias * 24 * 60 * 60 * 1000);
  return data >= limite;
}

export default function BibliotecaFotos({ referencias = [] }) {
  const router = useRouter();

  const [busca, setBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroPeriodo, setFiltroPeriodo] = useState("todos");

  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [referenciaVisualizando, setReferenciaVisualizando] = useState(null);
  const [referenciaEditando, setReferenciaEditando] = useState(null);
  const [referenciaExcluindo, setReferenciaExcluindo] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const categoriasDisponiveis = useMemo(() => {
    return [
      ...new Set(referencias.map((item) => item.categoria).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [referencias]);

  const referenciasFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");

    return referencias.filter((item) => {
      const correspondeTipo =
        filtroTipo === "todos" || item.tipo === filtroTipo;
      const correspondeCat =
        filtroCategoria === "todas" || item.categoria === filtroCategoria;
      const correspondeData = correspondePeriodo(item.criado_em, filtroPeriodo);

      if (!correspondeTipo || !correspondeCat || !correspondeData) return false;
      if (!termo) return true;

      const camposBusca = [
        item.titulo,
        item.legenda,
        item.conteudo,
        item.nome_arquivo,
        item.url,
        item.categoria,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pt-BR");

      return camposBusca.includes(termo);
    });
  }, [busca, filtroCategoria, filtroPeriodo, filtroTipo, referencias]);

  const possuiFiltrosAtivos = Boolean(
    busca.trim() ||
      filtroTipo !== "todos" ||
      filtroCategoria !== "todas" ||
      filtroPeriodo !== "todos"
  );

  function limparFiltros() {
    setBusca("");
    setFiltroTipo("todos");
    setFiltroCategoria("todas");
    setFiltroPeriodo("todos");
  }

  function tratarSucesso(mensagem) {
    setModalNovoAberto(false);
    setReferenciaEditando(null);
    setReferenciaExcluindo(null);
    setFeedback({ success: true, message: mensagem });
    router.refresh();
  }

  return (
    <>
      <header className={styles.cabecalhoPagina}>
        <div className={styles.introducao}>
          <p className={styles.subtitulo}>Seu espaço de consulta</p>
          <h1 className={styles.titulo}>Biblioteca</h1>
          <p className={styles.descricao}>
            Reúna imagens de pontos, links de tutoriais, receitas em PDF e anotações pessoais em um único acervo.
          </p>
        </div>

        <button
          type="button"
          className={styles.botaoPrincipal}
          onClick={() => {
            setFeedback(null);
            setModalNovoAberto(true);
          }}
        >
          <span aria-hidden="true">+</span> Nova referência
        </button>
      </header>

      <section className={styles.galeria} aria-labelledby="titulo-referencias">
        {feedback && (
          <div
            className={feedback.success ? styles.alertaSucesso : styles.alertaErro}
            role="status"
            aria-live="polite"
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className={styles.fecharAlerta}
              onClick={() => setFeedback(null)}
              aria-label="Fechar aviso"
            >
              ×
            </button>
          </div>
        )}

        {referencias.length > 0 && (
          <>
            <div className={styles.ferramentas} role="search" aria-label="Buscar e filtrar referências">
              <div className={styles.buscaCampo}>
                <IconeBusca className={styles.iconeBusca} />
                <input
                  id="busca-biblioteca"
                  type="search"
                  value={busca}
                  onChange={(evento) => setBusca(evento.target.value)}
                  placeholder="Buscar por título, legenda, anotação ou arquivo..."
                  aria-label="Buscar referências na Biblioteca"
                />
              </div>

              <label className={styles.filtroCampo}>
                <span>Tipo</span>
                <select
                  value={filtroTipo}
                  onChange={(evento) => setFiltroTipo(evento.target.value)}
                >
                  <option value="todos">Todos os tipos</option>
                  {TIPOS_REFERENCIA.map((tipo) => (
                    <option key={tipo.valor} value={tipo.valor}>
                      {tipo.plural}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.filtroCampo}>
                <span>Categoria</span>
                <select
                  value={filtroCategoria}
                  onChange={(evento) => setFiltroCategoria(evento.target.value)}
                >
                  <option value="todas">Todas</option>
                  {categoriasDisponiveis.map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {categoria}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.filtroCampo}>
                <span>Cadastro</span>
                <select
                  value={filtroPeriodo}
                  onChange={(evento) => setFiltroPeriodo(evento.target.value)}
                >
                  <option value="todos">Qualquer data</option>
                  <option value="7d">Últimos 7 dias</option>
                  <option value="30d">Últimos 30 dias</option>
                  <option value="ano">Este ano</option>
                </select>
              </label>
            </div>

            <div className={styles.resumoLista}>
              <p id="titulo-referencias">
                Exibindo <strong>{referenciasFiltradas.length}</strong> de{" "}
                <strong>{referencias.length}</strong>{" "}
                {referencias.length === 1 ? "referência" : "referências"}
              </p>
              {possuiFiltrosAtivos && (
                <button type="button" onClick={limparFiltros}>
                  Limpar filtros
                </button>
              )}
            </div>
          </>
        )}

        {referencias.length === 0 ? (
          <div className={styles.vazio}>
            <div className={styles.iconeVazio}>
              <IconeColecaoVazia />
            </div>
            <h2 id="titulo-referencias">Sua Biblioteca está vazia</h2>
            <p>
              Guarde fotos de pontos, links de aulas, receitas em PDF e anotações rápidas para consultar sempre que iniciar uma nova peça.
            </p>
            <button
              type="button"
              className={styles.botaoPrincipal}
              onClick={() => {
                setFeedback(null);
                setModalNovoAberto(true);
              }}
            >
              Adicionar primeira referência
            </button>
          </div>
        ) : referenciasFiltradas.length === 0 ? (
          <div className={styles.vazio}>
            <h2>Nenhuma referência encontrada</h2>
            <p>
              {busca.trim()
                ? `Não encontramos resultados para "${busca.trim()}" com os filtros atuais.`
                : "Nenhuma referência corresponde aos filtros selecionados."}
            </p>
            <button
              type="button"
              className={styles.botaoSecundario}
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className={styles.gradeReferencias}>
            {referenciasFiltradas.map((item) => {
              const rotuloTipo = obterRotuloTipo(item.tipo);
              const dataFormatada = formatarDataCurta(item.criado_em);

              return (
                <article
                  key={item.id}
                  className={`${styles.cartaoReferencia} ${styles[`cartao_${item.tipo}`] || ""}`}
                >
                  {/* ÁREA VISUAL / CABEÇALHO ESPECÍFICO DO TIPO */}
                  {item.tipo === "imagem" && (
                    <div className={styles.areaMidiaImagem}>
                      <div className={styles.molduraPolaroid}>
                        {item.urlAssinada ? (
                          <button
                            type="button"
                            className={styles.botaoFoto}
                            onClick={() => setReferenciaVisualizando(item)}
                            aria-label={`Ampliar imagem ${item.titulo || item.legenda || "da Biblioteca"}`}
                          >
                            <Image
                              src={item.urlAssinada}
                              alt={item.titulo || item.legenda || "Referência de crochê salva na Biblioteca"}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
                              unoptimized
                            />
                            {item.legenda && (
                              <span className={styles.descricaoFoto}>
                                {item.legenda}
                              </span>
                            )}
                          </button>
                        ) : (
                          <div className={styles.fotoIndisponivel}>
                            Imagem indisponível
                          </div>
                        )}

                        <h2 className={styles.tituloPolaroid}>
                          {item.titulo || "Imagem de referência"}
                        </h2>
                      </div>
                    </div>
                  )}

                  {item.tipo === "link" && (
                    <div className={styles.cabecalhoVisualLink}>
                      <span className={styles.seloVisualIcone}>
                        <IconeLink className={styles.iconeSelo} />
                      </span>
                      <span className={styles.dominioLink}>{extrairDominio(item.url)}</span>
                    </div>
                  )}

                  {item.tipo === "arquivo" && (
                    <div className={styles.cabecalhoVisualArquivo}>
                      <span className={styles.seloVisualIcone}>
                        <IconeArquivo className={styles.iconeSelo} />
                      </span>
                      <div className={styles.metaArquivoCard}>
                        <span className={styles.badgeExtensao}>
                          {obterExtensaoArquivo(item.nome_arquivo, item.tipo_mime)}
                        </span>
                        {item.tamanho_bytes && (
                          <span className={styles.tamanhoArquivo}>
                            {formatarTamanhoArquivo(item.tamanho_bytes)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {item.tipo === "anotacao" && (
                    <div className={styles.cabecalhoVisualAnotacao}>
                      <span className={styles.seloVisualIcone}>
                        <IconeAnotacao className={styles.iconeSelo} />
                      </span>
                      <span className={styles.rotuloCaderno}>Anotação de ateliê</span>
                    </div>
                  )}

                  {/* CORPO DO CARTÃO */}
                  <div className={styles.corpoCartao}>
                    {item.tipo !== "imagem" && (
                      <>
                        <div className={styles.metaCartao}>
                          <span className={styles.badgeTipo}>{rotuloTipo}</span>
                          {item.categoria && (
                            <span className={styles.badgeCategoria}>{item.categoria}</span>
                          )}
                        </div>

                        <h2 className={styles.tituloCartao}>
                          {item.titulo ||
                            item.nome_arquivo ||
                            (item.tipo === "imagem" ? "Imagem de referência" : rotuloTipo)}
                        </h2>

                        {item.tipo === "arquivo" && item.nome_arquivo && item.titulo && (
                          <p className={styles.nomeArquivoSecundario}>{item.nome_arquivo}</p>
                        )}

                        {item.tipo === "anotacao" ? (
                          <p className={styles.trechoAnotacao}>{item.conteudo}</p>
                        ) : (
                          item.legenda && (
                            <p className={styles.legendaCartao}>{item.legenda}</p>
                          )
                        )}
                      </>
                    )}

                    <div className={styles.rodapeCartao}>
                      <time className={styles.dataCartao} dateTime={item.criado_em}>
                        {dataFormatada}
                      </time>

                      <div className={styles.acoesCartao}>
                        {item.tipo === "imagem" && item.urlAssinada && (
                          <button
                            type="button"
                            className={styles.acaoPrincipalCard}
                            onClick={() => setReferenciaVisualizando(item)}
                          >
                            Ver
                          </button>
                        )}

                        {item.tipo === "link" && item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.acaoPrincipalCard}
                          >
                            Abrir
                            <IconeLinkExterno className={styles.iconeAcaoMin} />
                          </a>
                        )}

                        {item.tipo === "arquivo" && (
                          <>
                            {item.urlAssinada &&
                              arquivoSuportaVisualizacao(item.tipo_mime, item.nome_arquivo) && (
                                <button
                                  type="button"
                                  className={styles.acaoPrincipalCard}
                                  onClick={() => setReferenciaVisualizando(item)}
                                >
                                  Ver
                                </button>
                              )}
                            {(item.urlDownload || item.urlAssinada) && (
                              <a
                                href={item.urlDownload || item.urlAssinada}
                                download={item.nome_arquivo || true}
                                className={styles.acaoPrincipalCard}
                                aria-label={`Baixar ${item.titulo || item.nome_arquivo || "arquivo"}`}
                              >
                                <IconeDownload className={styles.iconeAcaoMin} />
                                Baixar
                              </a>
                            )}
                          </>
                        )}

                        {item.tipo === "anotacao" && (
                          <button
                            type="button"
                            className={styles.acaoPrincipalCard}
                            onClick={() => setReferenciaVisualizando(item)}
                          >
                            Ler
                          </button>
                        )}

                        <button
                          type="button"
                          className={styles.acaoSecundariaCard}
                          onClick={() => {
                            setFeedback(null);
                            setReferenciaEditando(item);
                          }}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={styles.acaoExcluirCard}
                          onClick={() => {
                            setFeedback(null);
                            setReferenciaExcluindo(item);
                          }}
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <FormularioNovaReferencia
        aberto={modalNovoAberto}
        onFechar={() => setModalNovoAberto(false)}
        onSucesso={tratarSucesso}
      />

      <ModalEditarReferencia
        key={referenciaEditando?.id || "editar-fechado"}
        referencia={referenciaEditando}
        onFechar={() => setReferenciaEditando(null)}
        onSucesso={tratarSucesso}
      />

      <ModalVisualizarReferencia
        referencia={referenciaVisualizando}
        onFechar={() => setReferenciaVisualizando(null)}
        onEditar={(item) => setReferenciaEditando(item)}
      />

      <ModalConfirmarExclusao
        referencia={referenciaExcluindo}
        onFechar={() => setReferenciaExcluindo(null)}
        onConcluir={tratarSucesso}
      />
    </>
  );
}
