"use client";

import { useActionState, useRef } from "react";
import {
  atualizarFotoProjeto,
  excluirFotoProjeto,
} from "@/app/actions/projetoActions";
import styles from "./fotoCapa.module.css";
import Image from "next/image";

const estadoInicial = {
  success: false,
  message: "",
};

export default function FotoCapaProjeto({ projetoId, fotoAssinada, nomeProjeto }) {
  const inputRef = useRef(null);

  const atualizarFoto = atualizarFotoProjeto.bind(null, projetoId);

  const [estado, formAction, pendente] = useActionState(
    atualizarFoto,
    estadoInicial
  );

  const excluirFoto = excluirFotoProjeto.bind(null, projetoId);

  function abrirSeletor() {
    inputRef.current?.click();
  }

  return (
    <section className={styles.container}>
      <div className={styles.imagemContainer}>
        {fotoAssinada ? (
         <Image
        src={fotoAssinada}
        alt={`Foto de capa do projeto ${nomeProjeto}`}
        width={1200}
        height={800}
        unoptimized
        className={styles.imagem}
        />
        ) : (
          <div className={styles.semImagem}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.icone}
            >
              <circle cx="32" cy="32" r="20" />
              <ellipse cx="32" cy="32" rx="8" ry="20" />
              <ellipse cx="32" cy="32" rx="20" ry="8" />
              <path d="M15 20 Q32 28 49 20" />
              <path d="M15 44 Q32 36 49 44" />
            </svg>

            <p>Adicione uma foto para representar seu projeto</p>
          </div>
        )}
      </div>

      <div className={styles.acoes}>
        <form action={formAction} className={styles.formulario}>
            <input
            ref={inputRef}
            type="file"
            name="foto"
            accept="image/jpeg,image/png,image/webp"
            className={styles.inputArquivo}
            onChange={(event) => {
                if (event.target.files?.length) {
                event.target.form?.requestSubmit();
                }
            }}
            />

            <button
            type="button"
            className={styles.botaoPrincipal}
            onClick={abrirSeletor}
            disabled={pendente}
            >
            {pendente
                ? "Enviando..."
                : fotoAssinada
                ? "Alterar foto"
                : "Adicionar foto"}
            </button>
        </form>

        {fotoAssinada && (
            <details className={styles.menuAcoes}>
            <summary className={styles.botaoMenu} aria-label="Mais opções da foto">
                <span aria-hidden="true">•••</span>
            </summary>

            <div className={styles.opcoesMenu}>
                <form action={excluirFoto}>
                <button
                    type="submit"
                    className={styles.botaoExcluir}
                    disabled={pendente}
                >
                    Excluir foto
                </button>
                </form>
            </div>
            </details>
        )}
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

      <p className={styles.ajuda}>JPG, PNG ou WebP · Máximo de 5 MB</p>
    </section>
  );
}