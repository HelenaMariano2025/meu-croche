"use client";

import { useState } from "react";
import styles from "./materiais.module.css";

export default function BuscaCatalogoProdutos({ onSelecionarProduto }) {
  const [busca, setBusca] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function pesquisarProdutos(evento) {
    evento.preventDefault();

    if (!busca.trim()) {
      setMensagem("Digite o nome de um produto para pesquisar.");
      setProdutos([]);
      return;
    }

    setCarregando(true);
    setMensagem("");
    setProdutos([]);

    try {
      const resposta = await fetch(
        `/api/catalogo-produtos?busca=${encodeURIComponent(busca.trim())}`
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Não foi possível pesquisar.");
      }

      setProdutos(resultado.produtos || []);

      if (!resultado.produtos?.length) {
        setMensagem("Nenhum produto encontrado no catálogo.");
      }
    } catch (erro) {
      setMensagem(erro.message);
    } finally {
      setCarregando(false);
    }
  }

  function selecionarProduto(produto) {
    onSelecionarProduto({
      ...produto,
      peso_gramas: produto.peso_gramas == null
        ? ""
        : String(produto.peso_gramas),
      metragem_metros: produto.metragem_metros == null
        ? ""
        : String(produto.metragem_metros),
      preco_referencia: produto.preco_referencia == null
        ? ""
        : String(produto.preco_referencia),
      preco_pago: "",
      quantidade: "0",
      quantidade_minima: "1",
      unidade: "",
      observacoes: "",
    });

    setBusca("");
    setProdutos([]);
    setMensagem("Produto selecionado. Confira os dados no formulário.");
  }

  return (
    <section className={styles.areaBuscaCatalogo}>
      <h2>Buscar produtos no catálogo</h2>

      <p>
        Pesquise fios, linhas, agulhas e acessórios para preencher
        automaticamente o cadastro.
      </p>

      <form className={styles.formularioBusca} onSubmit={pesquisarProdutos}>
        <div className={styles.campoBusca}>
            <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
            </svg>

            <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Ex.: fio de algodão, agulha..."
            aria-label="Pesquisar produtos no catálogo"
            />
        </div>

        <button type="submit" disabled={carregando}>
            {carregando ? "Pesquisando..." : "Pesquisar"}
        </button>
        </form>

      {mensagem && (
        <p
            className={
            mensagem.startsWith("Produto selecionado")
                ? styles.mensagemCatalogoSucesso
                : styles.mensagemCatalogo
            }
            role="status"
        >
            {mensagem}
        </p>
        )}

        {produtos.length > 0 && (
          <div className={styles.resultadosCatalogo}>
            {produtos.map((produto) => (
              <article
                key={produto.id}
                className={styles.cartaoProdutoCatalogo}
              >
                <div className={styles.imagemProdutoCatalogo}>
                  {produto.imagem_url ? (
                    <img
                      src={produto.imagem_url}
                      alt={produto.nome}
                    />
                  ) : (
                    <span>Sem foto</span>
                  )}
                </div>

                <div className={styles.dadosProdutoCatalogo}>
                  <h3>{produto.nome}</h3>

                  <div className={styles.detalhesProdutoCatalogo}>
                    {produto.marca && (
                      <span>{produto.marca}</span>
                    )}

                    <span>{produto.categoria}</span>
                  </div>

                  {produto.preco_referencia != null && (
                    <p className={styles.precoProdutoCatalogo}>
                      {Number(produto.preco_referencia).toLocaleString(
                        "pt-BR",
                        {
                          style: "currency",
                          currency: "BRL",
                        }
                      )}
                    </p>
                  )}

                  {produto.loja && (
                    <p className={styles.lojaProdutoCatalogo}>
                      Disponível em {produto.loja}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => selecionarProduto(produto)}
                  >
                    Selecionar produto
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}

