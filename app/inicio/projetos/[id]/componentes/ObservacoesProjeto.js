"use client";

import { useActionState, useState } from "react";
import { editarProjeto } from "@/app/actions/projetoActions";
import styles from "./observacoesProjeto.module.css";

const estadoInicial = { success: false, message: "" };

export default function ObservacoesProjeto({ projeto }) {
  const [editando, setEditando] = useState(false);
  const action = editarProjeto.bind(null, projeto.id);
  const [estado, formAction, pendente] = useActionState(action, estadoInicial);

  async function salvarObservacoes(formData) {
    await formAction(formData);
  }

  return (
    <section className={styles.secao}>
      <div className={styles.cabecalho}>
        <div>
          <h2>Observações</h2>
          <span>Notas do projeto</span>
        </div>
        {!editando && (
          <button
            type="button"
            className={styles.botaoEditar}
            onClick={() => setEditando(true)}
          >
            {projeto.observacoes ? "Editar" : "Adicionar"}
          </button>
        )}
      </div>

      {editando ? (
        <form action={salvarObservacoes} className={styles.formulario}>
          <input type="hidden" name="nome" value={projeto.nome} />
          <input type="hidden" name="categoria" value={projeto.categoria} />
          <input type="hidden" name="status" value={projeto.status} />
          <input type="hidden" name="data_inicio" value={projeto.data_inicio ?? ""} />

          <label htmlFor="observacoesProjetoInline">Observações do projeto</label>
          <textarea
            id="observacoesProjetoInline"
            name="observacoes"
            defaultValue={projeto.observacoes ?? ""}
            maxLength={1000}
            rows={4}
            autoFocus
          />

          {estado.message && (
            <p
              className={estado.success ? styles.sucesso : styles.erro}
              role="status"
            >
              {estado.message}
            </p>
          )}

          <div className={styles.acoes}>
            <button type="submit" className={styles.botaoSalvar} disabled={pendente}>
              {pendente ? "Salvando..." : "Salvar"}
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
      ) : (
        <p className={projeto.observacoes ? styles.texto : styles.vazio}>
          {projeto.observacoes ||
            "Nenhuma observação foi adicionada a este projeto."}
        </p>
      )}
    </section>
  );
}
