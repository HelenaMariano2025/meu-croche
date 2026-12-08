"use client";

import { useState } from "react";
import BuscaCatalogoProdutos from "./BuscaCatalogoProdutos";
import FormularioMaterial from "./FormularioMaterial";
import styles from "./materiais.module.css";

export default function AreaMateriais() {
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [catalogoAberto, setCatalogoAberto] = useState(false);
  const [formularioAberto, setFormularioAberto] = useState(false);

  function selecionarProduto(produto) {
    setProdutoSelecionado(produto);
    setCatalogoAberto(false);
    setFormularioAberto(true);
  }

  function abrirCadastro() {
    setProdutoSelecionado(null);
    setFormularioAberto(true);
  }

  return (
    <>
      <div className={styles.acoesCabecalhoMateriais}>
        <button type="button" className={styles.botaoSecundario} onClick={() => setCatalogoAberto(true)}>
          Buscar no catálogo
        </button>
        <button type="button" className={styles.botaoPrimario} onClick={abrirCadastro}>
          <span aria-hidden="true">+</span> Novo material
        </button>
      </div>

      <BuscaCatalogoProdutos
        aberto={catalogoAberto}
        onFechar={() => setCatalogoAberto(false)}
        onSelecionarProduto={selecionarProduto}
      />

      <FormularioMaterial
        key={produtoSelecionado?.id || "cadastro-manual"}
        aberto={formularioAberto}
        onFechar={() => {
          setFormularioAberto(false);
          setProdutoSelecionado(null);
        }}
        produtoSelecionado={produtoSelecionado}
      />
    </>
  );
}
