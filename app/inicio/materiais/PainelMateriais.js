
"use client";

import { useState } from "react";
import AreaMateriais from "./AreaMateriais";
import ListaMateriais from "./ListaMateriais";
import styles from "./materiais.module.css";

export default function PainelMateriais({
  materiais,
  quantidadeBaixa,
}) {
  const [feedback, setFeedback] = useState(null);

  function tratarFeedback(sucesso, mensagem) {
    setFeedback({
      success: sucesso,
      message: mensagem,
    });
  }

  return (
    <>
      <header className={styles.cabecalho}>
        <div className={styles.cabecalhoTexto}>
          <p className={styles.subtitulo}>Meu espaço criativo</p>
          <h1 className={styles.titulo}>Meus Materiais</h1>
          <p className={styles.descricao}>
            Organize seus fios, agulhas e acessórios e acompanhe seu estoque.
          </p>
        </div>

        <AreaMateriais onSucesso={tratarFeedback} />
      </header>

      <div className={styles.resumoMateriais} aria-label="Resumo do estoque">
        <div>
          <span>Total de materiais</span>
          <strong>{materiais.length}</strong>
        </div>
        <div>
          <span>Estoque baixo</span>
          <strong>{quantidadeBaixa}</strong>
        </div>
        <div>
          <span>Estoque normal</span>
          <strong>{materiais.length - quantidadeBaixa}</strong>
        </div>
      </div>

      {feedback && (
        <div
          className={
            feedback.success
              ? styles.alertaSucesso
              : styles.alertaErro
          }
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

      <ListaMateriais
        materiais={materiais}
        onFeedback={tratarFeedback}
      />
    </>
  );
}
