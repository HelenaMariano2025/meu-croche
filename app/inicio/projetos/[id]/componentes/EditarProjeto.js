"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { editarProjeto } from "@/app/actions/projetoActions";
import styles from "./editarProjeto.module.css";

const estadoInicial = {
  success: false,
  message: "",
};

export default function EditarProjeto({ projeto, fotoAssinada }) {
  const [editando, setEditando] = useState(false);
  const [removerFoto, setRemoverFoto] = useState(false);
  const [preVisualizacao, setPreVisualizacao] = useState("");
  const urlPreVisualizacaoRef = useRef("");

  const editarAction = editarProjeto.bind(null, projeto.id);

  const [estado, formAction, pendente] = useActionState(
    editarAction,
    estadoInicial
  );

  useEffect(() => {
    return () => {
      if (urlPreVisualizacaoRef.current) {
        URL.revokeObjectURL(urlPreVisualizacaoRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (estado.success) {
      setEditando(false);
      setRemoverFoto(false);
      setPreVisualizacao("");

      if (urlPreVisualizacaoRef.current) {
        URL.revokeObjectURL(urlPreVisualizacaoRef.current);
        urlPreVisualizacaoRef.current = "";
      }
    }
  }, [estado]);

  function handleFotoChange(event) {
    const arquivo = event.target.files?.[0] || null;

    if (urlPreVisualizacaoRef.current) {
      URL.revokeObjectURL(urlPreVisualizacaoRef.current);
    }

    const url = arquivo ? URL.createObjectURL(arquivo) : "";

    urlPreVisualizacaoRef.current = url;
    setPreVisualizacao(url);
    setRemoverFoto(false);
  }

  function cancelarEdicao() {
    setEditando(false);
    setRemoverFoto(false);
    setPreVisualizacao("");

    if (urlPreVisualizacaoRef.current) {
      URL.revokeObjectURL(urlPreVisualizacaoRef.current);
      urlPreVisualizacaoRef.current = "";
    }
  }

  return (
    <section className={styles.secao}>
      <button
        type="button"
        onClick={() => setEditando(!editando)}
        className={styles.botaoAbrir}
      >
        {editando ? "Fechar edição" : "Editar projeto"}
      </button>

      {editando && (
        <form action={formAction} className={styles.formulario}>
          <h2 className={styles.titulo}>Editar informações do projeto</h2>

          <div className={styles.campo}>
            <label htmlFor="nomeProjeto">Nome do projeto</label>
            <input
              id="nomeProjeto"
              name="nome"
              type="text"
              defaultValue={projeto.nome}
              maxLength={100}
              required
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="categoriaProjeto">Categoria</label>
            <select
              id="categoriaProjeto"
              name="categoria"
              defaultValue={projeto.categoria}
              required
            >
              <option value="Bolsa">Bolsa</option>
              <option value="Blusa">Blusa</option>
              <option value="Amigurumi">Amigurumi</option>
              <option value="Decoração">Decoração</option>
              <option value="Acessório">Acessório</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <div className={styles.campo}>
            <label htmlFor="statusProjeto">Status</label>
            <select
              id="statusProjeto"
              name="status"
              defaultValue={projeto.status}
              required
            >
              <option value="nao_iniciado">Não iniciado</option>
              <option value="em_andamento">Em andamento</option>
              <option value="concluido">Concluído</option>
            </select>
          </div>

          <div className={styles.campo}>
            <label htmlFor="dataInicioProjeto">Data de início</label>
            <input
              id="dataInicioProjeto"
              name="data_inicio"
              type="date"
              defaultValue={projeto.data_inicio ?? ""}
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="observacoesProjeto">Observações</label>
            <textarea
              id="observacoesProjeto"
              name="observacoes"
              defaultValue={projeto.observacoes ?? ""}
              maxLength={1000}
              rows={4}
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="fotoProjeto">Foto de capa</label>

            {preVisualizacao ? (
              <Image
                src={preVisualizacao}
                alt="Pré-visualização da nova foto"
                width={500}
                height={300}
                unoptimized
                className={styles.foto}
              />
            ) : fotoAssinada && !removerFoto ? (
              <Image
                src={fotoAssinada}
                alt={`Foto atual do projeto ${projeto.nome}`}
                width={500}
                height={300}
                unoptimized
                className={styles.foto}
              />
            ) : null}

            <input
              id="fotoProjeto"
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFotoChange}
            />

            <small>JPG, PNG ou WebP. Limite de 5 MB.</small>
          </div>

          {fotoAssinada && (
            <label className={styles.opcaoRemover}>
              <input
                type="checkbox"
                name="remover_foto"
                value="true"
                checked={removerFoto}
                onChange={(event) => setRemoverFoto(event.target.checked)}
              />
              Remover foto atual
            </label>
          )}

          {estado.message && (
            <p
              className={
                estado.success ? styles.sucesso : styles.erro
              }
              role="alert"
            >
              {estado.message}
            </p>
          )}

          <div className={styles.acoes}>
            <button
              type="submit"
              className={styles.botaoSalvar}
              disabled={pendente}
            >
              {pendente ? "Salvando..." : "Salvar alterações"}
            </button>

            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={cancelarEdicao}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}