
"use client";

import { useActionState } from "react";
import { atualizarProgressoProjeto } from "@/app/actions/projetoActions";
import styles from "./progresso.module.css";

const estadoInicial = {
  success: false,
  message: "",
};

export default function ProgressoProjeto({ projetoId, progresso }) {
  const actionComProjeto = atualizarProgressoProjeto.bind(null, projetoId);

  const [estado, formAction, pendente] = useActionState(
    actionComProjeto,
    estadoInicial
  );

  return (
    <section className={styles.progresso}>
      <div className={styles.cabecalho}>
        <h2 className={styles.titulo}>Progresso do projeto</h2>
        <span className={styles.porcentagem}>{progresso}%</span>
      </div>

      <div
        className={styles.barraFundo}
        role="progressbar"
        aria-label="Progresso do projeto"
        aria-valuenow={progresso}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={styles.barraPreenchida}
          style={{ width: `${progresso}%` }}
        />
      </div>

      <form key={progresso} action={formAction} className={styles.formulario}>
        <label htmlFor="progresso" className={styles.rotulo}>
          Atualizar porcentagem
        </label>

        <div className={styles.campoAcao}>
          <input
            id="progresso"
            name="progresso"
            type="number"
            min="0"
            max="100"
            step="1"
            defaultValue={progresso}
            required
            className={styles.campo}
          />

          <button
            type="submit"
            disabled={pendente}
            className={styles.botao}
          >
            {pendente ? "Salvando..." : "Salvar progresso"}
          </button>
        </div>

        {estado.message && (
          <p
            className={
              estado.success ? styles.mensagemSucesso : styles.mensagemErro
            }
            role="status"
          >
            {estado.message}
          </p>
        )}
      </form>
    </section>
  );
}
