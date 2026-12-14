"use client";

import { useEffect, useState, useTransition } from "react";
import { cadastrarMaterial } from "@/app/actions/materialActions";
import styles from "./materiais.module.css";

const dadosIniciais = {
  nome: "", categoria: "", quantidade: "0", unidade: "", quantidade_minima: "1",
  observacoes: "", marca: "", composicao: "", peso_gramas: "", metragem_metros: "",
  cor: "", preco_referencia: "", preco_pago: "", loja: "", produto_url: "", imagem_url: "",
};

export default function FormularioMaterial({ aberto, onFechar, onSucesso, produtoSelecionado = null }) {
  const [dados, setDados] = useState(() => ({
    ...dadosIniciais,
    ...Object.fromEntries(
      Object.entries(produtoSelecionado || {}).map(([chave, valor]) => [
        chave,
        valor ?? "",
      ])
    ),
    quantidade: produtoSelecionado ? "0" : dadosIniciais.quantidade,
    quantidade_minima: "1",
    unidade: "",
  }));
  const [mensagem, setMensagem] = useState(null);
  const [pendente, iniciarTransicao] = useTransition();

  useEffect(() => {
    if (aberto) {
      setMensagem(null);
    }
  }, [aberto]);

  if (!aberto) return null;

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setDados((anterior) => ({ ...anterior, [name]: value }));
  }

  function enviarFormulario(evento) {
    evento.preventDefault();
    setMensagem(null);
    iniciarTransicao(async () => {
      const resultado = await cadastrarMaterial(dados);

      if (resultado.success) {
        setDados(dadosIniciais);
        onSucesso(resultado.message);
      } else {
        setMensagem({ texto: resultado.message, sucesso: false });
      }
    });
  }

  return (
    <div className={styles.fundoModal} onMouseDown={(evento) => {
      if (evento.target === evento.currentTarget && !pendente) onFechar();
    }}>
      <section className={styles.modalMaterial} role="dialog" aria-modal="true" aria-labelledby="titulo-form-material">
        <header className={styles.modalCabecalho}>
          <div>
            <p className={styles.subtitulo}>Seu acervo</p>
            <h2 id="titulo-form-material">{produtoSelecionado ? "Adicionar material do catálogo" : "Novo material"}</h2>
            <p>Preencha os dados para manter seu estoque organizado.</p>
          </div>
          <button type="button" className={styles.fecharModal} onClick={onFechar} aria-label="Fechar formulário" disabled={pendente}>×</button>
        </header>

        <form className={styles.formularioModal} onSubmit={enviarFormulario}>
          <section className={styles.secaoFormulario}>
            <h3>Informações principais</h3>
            <div className={styles.gradeCampos}>
              <div className={styles.campo}>
                <label htmlFor="nome">Nome do material *</label>
                <input id="nome" name="nome" value={dados.nome} onChange={atualizarCampo} placeholder="Ex.: Fio de algodão" required />
              </div>
              <div className={styles.campo}>
                <label htmlFor="categoria">Categoria *</label>
                <select id="categoria" name="categoria" value={dados.categoria} onChange={atualizarCampo} required>
                  <option value="">Selecione</option>
                  {["Fios", "Linhas", "Agulhas", "Acessórios", "Outros"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
              <div className={styles.campo}>
                <label htmlFor="unidade">Unidade de medida *</label>
                <select id="unidade" name="unidade" value={dados.unidade} onChange={atualizarCampo} required>
                  <option value="">Selecione</option>
                  {[["novelo","Novelo(s)"],["grama","Grama(s)"],["metro","Metro(s)"],["unidade","Unidade(s)"],["rolo","Rolo(s)"],["par","Par(es)"]].map(([valor,texto]) => <option key={valor} value={valor}>{texto}</option>)}
                </select>
              </div>
              <div className={styles.campo}>
                <label htmlFor="quantidade">Quantidade disponível *</label>
                <input id="quantidade" name="quantidade" type="number" min="0" step="0.01" value={dados.quantidade} onChange={atualizarCampo} required />
              </div>
              <div className={styles.campo}>
                <label htmlFor="quantidade_minima">Estoque mínimo *</label>
                <input id="quantidade_minima" name="quantidade_minima" type="number" min="0" step="0.01" value={dados.quantidade_minima} onChange={atualizarCampo} required />
              </div>
            </div>
          </section>

          <details className={styles.grupoOpcional}>
            <summary>Detalhes do produto <span>Marca, composição, cor e medidas</span></summary>
            <div className={styles.gradeCampos}>
              {[
                ["marca","Marca","text"],["composicao","Composição","text"],["cor","Cor","text"],
                ["peso_gramas","Peso (gramas)","number"],["metragem_metros","Metragem (metros)","number"],
              ].map(([name,label,type]) => (
                <div className={styles.campo} key={name}>
                  <label htmlFor={name}>{label}</label>
                  <input id={name} name={name} type={type} min={type === "number" ? "0.01" : undefined} step={type === "number" ? "0.01" : undefined} value={dados[name]} onChange={atualizarCampo} />
                </div>
              ))}
            </div>
          </details>

          <details className={styles.grupoOpcional}>
            <summary>Informações de compra <span>Preços, loja e links</span></summary>
            <div className={styles.gradeCampos}>
              {[
                ["preco_referencia","Preço de referência (R$)"],["preco_pago","Preço pago (R$)"],
                ["loja","Loja"],["produto_url","Link do produto"],["imagem_url","Link da imagem"],
              ].map(([name,label]) => (
                <div className={styles.campo} key={name}>
                  <label htmlFor={name}>{label}</label>
                  <input id={name} name={name} type={name.includes("preco") ? "number" : name.includes("url") ? "url" : "text"} min={name.includes("preco") ? "0" : undefined} step={name.includes("preco") ? "0.01" : undefined} value={dados[name]} onChange={atualizarCampo} placeholder={name.includes("url") ? "https://" : undefined} />
                </div>
              ))}
            </div>
            <p className={styles.notaFormulario}>Você pode informar o endereço de uma imagem já hospedada para ilustrar o material.</p>
          </details>

          <div className={styles.campo}>
            <label htmlFor="observacoes">Observações</label>
            <textarea id="observacoes" name="observacoes" value={dados.observacoes} onChange={atualizarCampo} placeholder="Anotações sobre o material..." rows={3} />
          </div>

          {mensagem && !mensagem.sucesso && (
            <div className={styles.mensagemErro} role="alert">
              <span>{mensagem.texto}</span>
              <button
                type="button"
                className={styles.fecharAlerta}
                onClick={() => setMensagem(null)}
                aria-label="Fechar aviso"
              >
                ×
              </button>
            </div>
          )}

          <footer className={styles.rodapeModal}>
            <button type="button" className={styles.botaoSecundario} onClick={onFechar} disabled={pendente}>Cancelar</button>
            <button type="submit" className={styles.botaoPrimario} disabled={pendente}>{pendente ? "Salvando..." : "Salvar material"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}
