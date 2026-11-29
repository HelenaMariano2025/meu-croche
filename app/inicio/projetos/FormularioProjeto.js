
"use client";

import { useEffect, useRef, useState } from "react";
import { cadastrarProjeto } from "@/app/actions/authActions";
import styles from "./projetos.module.css";
import Image from "next/image";

export default function FormularioProjeto() {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [fotoSelecionada, setFotoSelecionada] = useState(null);
  const [preVisualizacao, setPreVisualizacao] = useState("");
  const formularioRef = useRef(null);
  const urlPreVisualizacaoRef = useRef("");

  useEffect(() => {
    return () => {
      if (urlPreVisualizacaoRef.current) {
        URL.revokeObjectURL(urlPreVisualizacaoRef.current);
      }
    };
  }, []);

  function handleFotoChange(event) {
    const arquivo = event.target.files?.[0] || null;

    if (urlPreVisualizacaoRef.current) {
      URL.revokeObjectURL(urlPreVisualizacaoRef.current);
    }

    const url = arquivo ? URL.createObjectURL(arquivo) : "";

    urlPreVisualizacaoRef.current = url;
    setPreVisualizacao(url);
    setFotoSelecionada(arquivo);
  }

  async function handleCadastro(formData) {
    setCarregando(true);
    setMensagem("");
    setSucesso(false);

    try {
      const resultado = await cadastrarProjeto(formData);

      setMensagem(resultado.message);
      setSucesso(resultado.success);

      if (resultado.success) {
        if (urlPreVisualizacaoRef.current) {
          URL.revokeObjectURL(urlPreVisualizacaoRef.current);
        }

        urlPreVisualizacaoRef.current = "";
        setPreVisualizacao("");
        setFotoSelecionada(null);
        formularioRef.current?.reset();
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className={styles.areaCadastro}>
      <button
        type="button"
        className={styles.botaoAbrirFormulario}
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-controls="formularioProjeto"
      >
        {aberto ? "Fechar formulário" : "+ Cadastrar novo projeto"}
      </button>

      {aberto && (
        <form
          id="formularioProjeto"
          ref={formularioRef}
          action={handleCadastro}
          className={styles.formulario}
        >
          <div className={styles.gradeCampos}>
            <div className={styles.campo}>
              <label htmlFor="nome">Nome do projeto</label>
              <input
                id="nome"
                name="nome"
                type="text"
                placeholder="Ex.: Bolsa de crochê"
                maxLength={100}
                required
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="categoria">Categoria</label>
              <select id="categoria" name="categoria" required defaultValue="">
                <option value="" disabled>
                  Selecione uma categoria
                </option>
                <option value="Bolsa">Bolsa</option>
                <option value="Blusa">Blusa</option>
                <option value="Amigurumi">Amigurumi</option>
                <option value="Decoração">Decoração</option>
                <option value="Acessório">Acessório</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            <div className={styles.campo}>
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                defaultValue="nao_iniciado"
                required
              >
                <option value="nao_iniciado">Não iniciado</option>
                <option value="em_andamento">Em andamento</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>

            <div className={styles.campo}>
              <label htmlFor="data_inicio">Data de início</label>
              <input
                id="data_inicio"
                name="data_inicio"
                type="date"
              />
            </div>
          </div>

          <div className={styles.campo}>
            <label htmlFor="foto">Foto de capa</label>
            <input
              id="foto"
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFotoChange}
            />
            <small>Formatos aceitos: JPG, PNG e WebP. Limite de 5 MB.</small>

            {preVisualizacao && (
              <Image
                src={preVisualizacao}
                alt="Pré-visualização da foto do projeto"
                width={320}
                height={240}
                unoptimized
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: "320px",
                  maxHeight: "240px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  marginTop: "12px",
                }}
              />
            )}
          </div>

          <div className={styles.campo}>
            <label htmlFor="observacoes">Observações</label>
            <textarea
              id="observacoes"
              name="observacoes"
              placeholder="Anote detalhes sobre seu projeto..."
              maxLength={1000}
              rows={4}
            />
          </div>

          {mensagem && (
            <p
              className={
                sucesso ? styles.mensagemSucesso : styles.mensagemErro
              }
              role="alert"
              aria-live="polite"
            >
              {mensagem}
            </p>
          )}

          <button
            type="submit"
            className={styles.botaoSalvar}
            disabled={carregando}
          >
            {carregando ? "Salvando..." : "Cadastrar projeto"}
          </button>
        </form>
      )}
    </section>
  );
}
