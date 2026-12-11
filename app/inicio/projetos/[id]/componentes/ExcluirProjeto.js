"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { excluirProjeto } from "@/app/actions/projetoActions";
import styles from "./excluirProjeto.module.css";

export default function ExcluirProjeto({ projetoId }) {
  const [confirmando, setConfirmando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [pendente, iniciarTransicao] = useTransition();
  const router = useRouter();
  const botaoCancelarRef = useRef(null);
  const botaoAbrirRef = useRef(null);

  useEffect(() => {
    if (!confirmando) return;

    botaoCancelarRef.current?.focus();

    function tratarTecla(evento) {
      if (evento.key === "Escape" && !pendente) {
        setConfirmando(false);
      }
    }

    document.addEventListener("keydown", tratarTecla);
    return () => document.removeEventListener("keydown", tratarTecla);
  }, [confirmando, pendente]);

  function fecharConfirmacao() {
    setConfirmando(false);
    setMensagem("");
    requestAnimationFrame(() => botaoAbrirRef.current?.focus());
  }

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
      <div className={styles.cabecalho}>
        <div>
          <h2>Zona de perigo</h2>
          <p>A exclusão remove o projeto e os dados relacionados permanentemente.</p>
        </div>
        <button
          ref={botaoAbrirRef}
          type="button"
          className={styles.botaoExcluir}
          onClick={() => {
            setMensagem("");
            setConfirmando(true);
          }}
        >
          Excluir projeto
        </button>
      </div>

      {confirmando && (
        <div className={styles.fundoModal}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacao-exclusao"
            aria-describedby="descricao-confirmacao-exclusao"
          >
            <span className={styles.iconeAlerta} aria-hidden="true">!</span>
            <h2 id="titulo-confirmacao-exclusao">Excluir este projeto?</h2>
            <p id="descricao-confirmacao-exclusao">
              Essa ação é permanente. O projeto, suas etapas, registros do
              diário e demais informações relacionadas serão excluídos.
            </p>
            <p>As fotos armazenadas também serão removidas.</p>

            {mensagem && (
              <p className={styles.mensagem} role="alert">
                {mensagem}
              </p>
            )}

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
                ref={botaoCancelarRef}
                type="button"
                className={styles.botaoCancelar}
                onClick={fecharConfirmacao}
                disabled={pendente}
              >
                Cancelar
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
