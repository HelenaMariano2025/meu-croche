"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  listarMateriaisDisponiveis,
  listarMateriaisProjeto,
  adicionarMaterialProjeto,
  atualizarQuantidadeMaterialProjeto,
  removerMaterialProjeto,
} from "@/app/actions/projetoMaterialActions";
import styles from "./materiaisProjeto.module.css";

function formatarMoeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

export default function MateriaisProjeto({ projetoId }) {
  const router = useRouter();

  const [materiaisDisponiveis, setMateriaisDisponiveis] = useState([]);
  const [materiaisProjeto, setMateriaisProjeto] = useState([]);
  const [resumoCustos, setResumoCustos] = useState({
    custoTotal: 0,
    custoTotalCompleto: true,
    quantidadeMateriaisSemCusto: 0,
  });

  const [materialSelecionado, setMaterialSelecionado] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [quantidadesEditadas, setQuantidadesEditadas] = useState({});

  const [mensagem, setMensagem] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [iniciandoTransicao, iniciarTransicao] = useTransition();

  const buscarMateriais = useCallback(async () => {
    return Promise.all([
      listarMateriaisDisponiveis(),
      listarMateriaisProjeto(projetoId),
    ]);
  }, [projetoId]);

  const carregarMateriais = useCallback(async () => {
    const [disponiveis, vinculados] = await buscarMateriais();

    if (disponiveis.success) {
      setMateriaisDisponiveis(disponiveis.materiais);
    }

    if (vinculados.success) {
      setMateriaisProjeto(vinculados.materiais);
      setResumoCustos({
        custoTotal: vinculados.custoTotal,
        custoTotalCompleto: vinculados.custoTotalCompleto,
        quantidadeMateriaisSemCusto: vinculados.quantidadeMateriaisSemCusto,
      });
    }

    setCarregando(false);
  }, [buscarMateriais]);

  useEffect(() => {
    let ativo = true;

    async function carregarInicialmente() {
      const [disponiveis, vinculados] = await buscarMateriais();

      if (!ativo) return;

      if (disponiveis.success) {
        setMateriaisDisponiveis(disponiveis.materiais);
      }

      if (vinculados.success) {
        setMateriaisProjeto(vinculados.materiais);
        setResumoCustos({
          custoTotal: vinculados.custoTotal,
          custoTotalCompleto: vinculados.custoTotalCompleto,
          quantidadeMateriaisSemCusto: vinculados.quantidadeMateriaisSemCusto,
        });
      }

      setCarregando(false);
    }

    carregarInicialmente();

    return () => {
      ativo = false;
    };
  }, [buscarMateriais]);

  const custoDisponivel =
    !carregando &&
    materiaisProjeto.length > 0 &&
    resumoCustos.custoTotalCompleto;


  function adicionarMaterial(evento) {
    evento.preventDefault();
    setMensagem(null);

    if (!materialSelecionado || !quantidade) {
      setMensagem({
        texto: "Selecione um material e informe a quantidade.",
        sucesso: false,
      });
      return;
    }

    iniciarTransicao(async () => {
      const resultado = await adicionarMaterialProjeto(
        projetoId,
        materialSelecionado,
        quantidade
      );

      setMensagem({ texto: resultado.message, sucesso: resultado.success });

      if (resultado.success) {
        setMaterialSelecionado("");
        setQuantidade("");
        await carregarMateriais();
        router.refresh();
      }
    });
  }

  function atualizarQuantidade(materialId) {
    setMensagem(null);
    const novaQuantidade = quantidadesEditadas[materialId];

    if (!novaQuantidade || Number(novaQuantidade) <= 0) {
      setMensagem({
        texto: "Informe uma quantidade maior que zero.",
        sucesso: false,
      });
      return;
    }

    iniciarTransicao(async () => {
      const resultado = await atualizarQuantidadeMaterialProjeto(
        projetoId,
        materialId,
        novaQuantidade
      );

      setMensagem({ texto: resultado.message, sucesso: resultado.success });

      if (resultado.success) {
        await carregarMateriais();
        router.refresh();
      }
    });
  }

  function removerMaterial(materialId) {
    setMensagem(null);

    iniciarTransicao(async () => {
      const resultado = await removerMaterialProjeto(projetoId, materialId);

      setMensagem({ texto: resultado.message, sucesso: resultado.success });

      if (resultado.success) {
        await carregarMateriais();
        router.refresh();
      }
    });
  }


  return (
    <section className={styles.secaoMateriais}>
      <div className={styles.cabecalhoSecao}>
        <div>
          <h2 className={styles.tituloSecao}>Materiais utilizados</h2>
          <p className={styles.descricaoSecao}>
            Controle os materiais e as quantidades utilizadas neste projeto.
          </p>
        </div>
      </div>

      {mensagem && (
        <p
          className={
            mensagem.sucesso ? styles.mensagemSucesso : styles.mensagemErro
          }
          role="status"
        >
          {mensagem.texto}
        </p>
      )}

      <form className={styles.formulario} onSubmit={adicionarMaterial}>
        <label className={styles.campo}>
          Material
          <select
            value={materialSelecionado}
            onChange={(evento) => setMaterialSelecionado(evento.target.value)}
            required
          >
            <option value="">Selecione um material</option>
            {materiaisDisponiveis.map((material) => (
              <option key={material.id} value={material.id}>
                {material.nome} — Estoque: {material.quantidade}{" "}
                {material.unidade}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.campoQuantidade}>
          Quantidade
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={quantidade}
            onChange={(evento) => setQuantidade(evento.target.value)}
            placeholder="Ex.: 2"
            required
          />
        </label>

        <button
          type="submit"
          className={styles.botaoAdicionar}
          disabled={iniciandoTransicao || carregando}
        >
          {iniciandoTransicao ? "Salvando..." : "Adicionar"}
        </button>
      </form>

      <div className={styles.listaMateriais}>
        <h3>Materiais deste projeto</h3>

        {carregando ? (
          <p className={styles.carregando}>Carregando materiais...</p>
        ) : materiaisProjeto.length === 0 ? (
          <p className={styles.estadoVazio}>
            Nenhum material foi adicionado a este projeto.
          </p>
        ) : (
          <ul className={styles.lista}>
            {materiaisProjeto.map((vinculo) => {
              const material = vinculo.materiais;
              if (!material) return null;

              return (
                <li key={vinculo.id} className={styles.itemMaterial}>
                  <div className={styles.dadosMaterial}>
                    <h4>{material.nome}</h4>
                    <p>
                      {material.categoria} · Estoque atual: {material.quantidade}{" "}
                      {material.unidade}
                    </p>
                    <p className={styles.custoMaterial}>
                      {vinculo.custoCalculado !== null
                        ? `Custo utilizado: ${formatarMoeda(vinculo.custoCalculado)}`
                        : vinculo.motivoCustoIndisponivel}
                    </p>
                  </div>

                  <label className={styles.quantidadeEditavel}>
                    Quantidade ({material.unidade})
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={
                        quantidadesEditadas[material.id] ??
                        vinculo.quantidade_usada
                      }
                      onChange={(evento) =>
                        setQuantidadesEditadas((anterior) => ({
                          ...anterior,
                          [material.id]: evento.target.value,
                        }))
                      }
                    />
                  </label>

                  <div className={styles.acoesMaterial}>
                    <button
                      type="button"
                      className={styles.botaoAtualizar}
                      onClick={() => atualizarQuantidade(material.id)}
                      disabled={iniciandoTransicao}
                    >
                      Atualizar
                    </button>
                    <button
                      type="button"
                      className={styles.botaoRemover}
                      onClick={() => removerMaterial(material.id)}
                      disabled={iniciandoTransicao}
                      aria-label={`Remover ${material.nome} do projeto`}
                    >
                      Remover
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {!carregando && materiaisProjeto.length > 0 && (
          <div className={styles.resumoCustos} aria-live="polite">
            <h3>Resumo dos custos</h3>

            {resumoCustos.custoTotalCompleto ? (
              <p className={styles.custoTotal}>
                Custo total dos materiais:{" "}
                <strong>{formatarMoeda(resumoCustos.custoTotal)}</strong>
              </p>
            ) : (
              <div className={styles.custoIncompleto}>
                <p>
                  Não foi possível calcular o custo total de todos os materiais.
                </p>
                <p>
                  {resumoCustos.quantidadeMateriaisSemCusto}{" "}
                  {resumoCustos.quantidadeMateriaisSemCusto === 1
                    ? "material precisa"
                    : "materiais precisam"}{" "}
                  de informações de preço ou embalagem.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

    </section>
  );
}
