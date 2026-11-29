
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { excluirProjeto } from "@/app/actions/projetoActions";
import styles from "./excluirProjeto.module.css";

export default function ExcluirProjeto({ projetoId }) {
  const [confirmando, setConfirmando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [pendente, iniciarTransicao] = useTransition();
  const router = useRouter();

  function confirmarExclusao() {
    iniciarTransicao(async () => {
      const resultado = await excluirProjeto(projetoId);

      setMensagem(resultado.message);

      if (resultado.success) {
        router.push("/inicio/projetos");
        router.refresh();
      }
    });
  }

  return (
    <section className={styles.secao}>
      {!confirmando ? (
        <button
          type="button"
          className={styles.botaoExcluir}
          onClick={() => {
            setMensagem("");
            setConfirmando(true);
          }}
        >
          Excluir projeto
        </button>
      ) : (
        <div className={styles.confirmacao}>
          <h2>Excluir este projeto?</h2>

          <p>
            Essa ação é permanente. O projeto, suas etapas, registros do
            diário e demais informações relacionadas serão excluídos.
          </p>

          <p>As fotos armazenadas também serão removidas.</p>

          <div className={styles.acoes}>
            <button
              type="button"
              className={styles.botaoConfirmar}
              onClick={confirmarExclusao}
              disabled={pendente}
            >
              {pendente ? "Excluindo..." : "Sim, excluir projeto"}
            </button>

            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={() => {
                setConfirmando(false);
                setMensagem("");
              }}
              disabled={pendente}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mensagem && (
        <p className={styles.mensagem} role="alert">
          {mensagem}
        </p>
      )}
    </section>
  );
}
