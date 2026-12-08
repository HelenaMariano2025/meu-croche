"use client";

import { useActionState, useState } from "react";
import { editarProjeto } from "@/app/actions/projetoActions";
import styles from "./editarProjeto.module.css";

const estadoInicial = {
  success: false,
  message: "",
};

export default function EditarProjeto({ projeto }) {
  const [editando, setEditando] = useState(false);
  const editarAction = editarProjeto.bind(null, projeto.id);
  const [estado, formAction, pendente] = useActionState(
    editarAction,
    estadoInicial
  );

  return (
    <section className={styles.secao}>
      <button
        type="button"
        onClick={() => setEditando(!editando)}
        className={styles.botaoAbrir}
        aria-expanded={editando}
      >
        {editando ? "Fechar edição" : "Editar projeto"}
      </button>

      {editando && (
        <form action={formAction} className={styles.formulario}>
          <input type="hidden" name="observacoes" value={projeto.observacoes ?? ""} />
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

          <div className={styles.gradeCampos}>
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

          {estado.message && (
            <p
              className={estado.success ? styles.sucesso : styles.erro}
              role="status"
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
              onClick={() => setEditando(false)}
              disabled={pendente}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
