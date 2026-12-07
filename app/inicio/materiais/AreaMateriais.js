"use client";

import { useState } from "react";
import BuscaCatalogoProdutos from "./BuscaCatalogoProdutos";
import FormularioMaterial from "./FormularioMaterial";

export default function AreaMateriais() {
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);

  return (
    <>
      <BuscaCatalogoProdutos
        onSelecionarProduto={setProdutoSelecionado}
      />

      <FormularioMaterial produtoSelecionado={produtoSelecionado} />
    </>
  );
}