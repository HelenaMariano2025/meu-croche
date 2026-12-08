"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./projetos.module.css";

const statusDisponiveis = [
  { valor: "todos", texto: "Todos os status" },
  { valor: "nao_iniciado", texto: "Não iniciado" },
  { valor: "em_andamento", texto: "Em andamento" },
  { valor: "concluido", texto: "Concluído" },
];

function formatarStatus(status) {
  return statusDisponiveis.find((item) => item.valor === status)?.texto || status;
}

function formatarData(data) {
  if (!data) return null;
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

export default function ListaProjetos({ projetos }) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("todos");
  const [categoria, setCategoria] = useState("todas");
  const [ordem, setOrdem] = useState("recentes");

  const categorias = useMemo(
    () => [...new Set(projetos.map((projeto) => projeto.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [projetos]
  );

  const projetosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const resultado = projetos.filter((projeto) => {
      const correspondeNome = projeto.nome.toLocaleLowerCase("pt-BR").includes(termo);
      const correspondeStatus = status === "todos" || projeto.status === status;
      const correspondeCategoria = categoria === "todas" || projeto.categoria === categoria;
      return correspondeNome && correspondeStatus && correspondeCategoria;
    });

    return resultado.sort((a, b) => {
      if (ordem === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
      if (ordem === "progresso") return (Number(b.progresso) || 0) - (Number(a.progresso) || 0);
      return new Date(b.criado_em) - new Date(a.criado_em);
    });
  }, [busca, categoria, ordem, projetos, status]);

  const filtrosAtivos = Boolean(busca || status !== "todos" || categoria !== "todas" || ordem !== "recentes");

  function limparFiltros() {
    setBusca("");
    setStatus("todos");
    setCategoria("todas");
    setOrdem("recentes");
  }

  if (projetos.length === 0) {
    return (
      <section className={styles.estadoVazio}>
        <div className={styles.iconeVazio} aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <path d="M12 9.5h24a3 3 0 0 1 3 3v25H9v-25a3 3 0 0 1 3-3Z" />
            <path d="M17 9.5V6h14v3.5M17 19h14M17 25h14M17 31h8" />
          </svg>
        </div>
        <h2>Nenhum projeto por aqui ainda</h2>
        <p>Seu próximo trabalho manual pode começar por aqui. Cadastre uma ideia e acompanhe cada etapa da criação.</p>
        <button
          type="button"
          className={styles.botaoVazio}
          onClick={() => document.getElementById("dialogoNovoProjeto")?.showModal()}
        >
          Cadastrar primeiro projeto
        </button>
      </section>
    );
  }

  return (
    <section className={styles.secaoProjetos} aria-label="Lista de projetos">
      <div className={styles.ferramentas}>
        <div className={styles.buscaCampo}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar projeto pelo nome"
            aria-label="Buscar projeto pelo nome"
          />
        </div>
        <label className={styles.filtroCampo}>
          <span>Status</span>
          <select value={status} onChange={(evento) => setStatus(evento.target.value)}>
            {statusDisponiveis.map((item) => <option key={item.valor} value={item.valor}>{item.texto}</option>)}
          </select>
        </label>
        <label className={styles.filtroCampo}>
          <span>Categoria</span>
          <select value={categoria} onChange={(evento) => setCategoria(evento.target.value)}>
            <option value="todas">Todas as categorias</option>
            {categorias.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className={styles.filtroCampo}>
          <span>Ordenar por</span>
          <select value={ordem} onChange={(evento) => setOrdem(evento.target.value)}>
            <option value="recentes">Mais recentes</option>
            <option value="nome">Nome (A–Z)</option>
            <option value="progresso">Maior progresso</option>
          </select>
        </label>
      </div>

      <div className={styles.resumoLista}>
        <p>Exibindo <strong>{projetosFiltrados.length}</strong> de <strong>{projetos.length}</strong> projetos</p>
        {filtrosAtivos && <button type="button" onClick={limparFiltros}>Limpar filtros</button>}
      </div>

      {projetosFiltrados.length === 0 ? (
        <div className={styles.semResultados}>
          <h2>Nenhum projeto encontrado</h2>
          <p>Tente ajustar a busca ou os filtros para encontrar seus projetos.</p>
          <button type="button" onClick={limparFiltros}>Limpar filtros</button>
        </div>
      ) : (
        <div className={styles.listaProjetos}>
          {projetosFiltrados.map((projeto) => {
            const progresso = Math.min(100, Math.max(0, Number(projeto.progresso) || 0));
            return (
              <Link key={projeto.id} href={`/inicio/projetos/${projeto.id}`} className={styles.cartaoLink}>
                <article className={styles.cartao}>
                  <div className={styles.areaFoto}>
                    {projeto.fotoAssinada ? (
                      <Image
                        src={projeto.fotoAssinada}
                        alt={`Foto do projeto ${projeto.nome}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
                        className={styles.fotoProjeto}
                      />
                    ) : (
                      <div className={styles.fotoVazia} aria-label="Projeto sem foto de capa">
                        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                          <path d="M10 17.5 24 9l14 8.5v13L24 39 10 30.5v-13Z" />
                          <path d="m10.5 18 13.5 8 13.5-8M24 26v13M17 13.5l14 8.5" />
                        </svg>
                        <span>Sem foto de capa</span>
                      </div>
                    )}
                  </div>
                  <div className={styles.cartaoConteudo}>
                    <div className={styles.cartaoCabecalho}>
                      <span className={styles.categoria}>{projeto.categoria}</span>
                      <span className={`${styles.status} ${styles[projeto.status] || ""}`}>{formatarStatus(projeto.status)}</span>
                    </div>
                    <h2>{projeto.nome}</h2>
                    <div className={styles.areaProgresso}>
                      <div className={styles.textoProgresso}><span>Progresso</span><strong>{progresso}%</strong></div>
                      <div className={styles.barraProgresso} role="progressbar" aria-label={`Progresso do projeto ${projeto.nome}`} aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}>
                        <div className={styles.progressoPreenchido} style={{ width: `${progresso}%` }} />
                      </div>
                    </div>
                    {projeto.data_inicio && <p className={styles.dataProjeto}>Iniciado em {formatarData(projeto.data_inicio)}</p>}
                    {projeto.observacoes && <p className={styles.observacoes}>{projeto.observacoes}</p>}
                    <span className={styles.verDetalhes}>Ver detalhes <span aria-hidden="true">→</span></span>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
