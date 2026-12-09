
"use client";

import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  adicionarEtapaProjeto,
  atualizarEtapaProjeto,
  editarEtapaProjeto,
  excluirEtapaProjeto,
  calcularProgressoPelasEtapas,
  atualizarFotoEtapa,
  excluirFotoEtapa,
  reordenarEtapasProjeto,
} from "@/app/actions/projetoActions";
import styles from "./etapas.module.css";

const estadoInicial = {
  success: false,
  message: "",
};

function ItemEtapa({
  projetoId,
  etapa,
  posicao,
  totalEtapas,
  salvandoOrdem,
  onMover,
  onArrastarInicio,
  onArrastarFim,
  onSoltar,
}) {
  const inputFotoRef = useRef(null);

  const atualizarFotoAction = atualizarFotoEtapa.bind(
    null,
    projetoId,
    etapa.id
  );

  const [estadoFoto, formFoto, enviandoFoto] = useActionState(
    atualizarFotoAction,
    estadoInicial
  );

  const excluirFotoAction = excluirFotoEtapa.bind(
    null,
    projetoId,
    etapa.id
  );
  const [editando, setEditando] = useState(false);

  const editarAction = editarEtapaProjeto.bind(
    null,
    projetoId,
    etapa.id
  );

  const [estadoEdicao, formEdicao, editandoPendente] = useActionState(
    editarAction,
    estadoInicial
  );

  const atualizarAction = atualizarEtapaProjeto.bind(
    null,
    projetoId,
    etapa.id
  );

  const excluirAction = excluirEtapaProjeto.bind(
    null,
    projetoId,
    etapa.id
  );

  return (
    <li
      className={styles.item}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => onSoltar(event, etapa.id)}
    >
      {editando ? (
        <form action={formEdicao} className={styles.formularioEdicao}>
          <label className={styles.rotulo} htmlFor={`nome-${etapa.id}`}>
            Nome da etapa
          </label>
          <input
            id={`nome-${etapa.id}`}
            name="nome"
            defaultValue={etapa.nome}
            required
            className={styles.campo}
          />

          <label className={styles.rotulo} htmlFor={`descricao-${etapa.id}`}>
            Descrição
          </label>
          <textarea
            id={`descricao-${etapa.id}`}
            name="descricao"
            defaultValue={etapa.descricao ?? ""}
            className={styles.campo}
            rows={2}
          />

          <div className={styles.acoes}>
            <button
              type="submit"
              disabled={editandoPendente}
              className={styles.botao}
            >
              {editandoPendente ? "Salvando..." : "Salvar edição"}
            </button>

            <button
              type="button"
              onClick={() => setEditando(false)}
              className={styles.botaoSecundario}
            >
              Cancelar
            </button>
          </div>

          {estadoEdicao.message && (
            <p
                role="status"
                className={
                estadoEdicao.success
                    ? styles.mensagemSucesso
                    : styles.mensagemErro
                }
            >
                {estadoEdicao.message}
            </p>
            )}

            {estadoEdicao.success && (
            <button
                type="button"
                onClick={() => setEditando(false)}
                className={styles.botaoSecundario}
            >
                Concluir edição
            </button>
            )}
        </form>
      ) : (
        <>
          <div className={styles.conteudoEtapa}>
            <form action={atualizarAction} className={styles.formularioConclusao}>
              <input
                type="hidden"
                name="concluida"
                value={String(!etapa.concluida)}
              />

              <button
                type="submit"
                className={styles.botaoConclusao}
                aria-label={
                  etapa.concluida
                    ? `Reabrir etapa ${etapa.nome}`
                    : `Concluir etapa ${etapa.nome}`
                }
              >
                <span
                  className={
                    etapa.concluida
                      ? styles.marcadorConcluido
                      : styles.marcadorPendente
                  }
                >
                  {etapa.concluida ? "✓" : ""}
                </span>
              </button>
            </form>

            <div className={styles.textoEtapa}>
              <h3
                className={
                  etapa.concluida
                    ? styles.nomeConcluido
                    : styles.nomeEtapa
                }
              >
                {etapa.nome}
              </h3>

              {etapa.descricao && (
                <p className={styles.descricao}>{etapa.descricao}</p>
              )}
            </div>
          </div>

                    <div className={styles.areaFotoEtapa}>
            {etapa.fotoAssinada ? (
              <Image
                src={etapa.fotoAssinada}
                alt={`Foto da etapa ${etapa.nome}`}
                width={600}
                height={400}
                unoptimized
                className={styles.fotoEtapa}
              />
            ) : (
              <p className={styles.fotoEtapaVazia}>
                Esta etapa ainda não possui foto.
              </p>
            )}

            <div className={styles.acoesFoto}>
                <form action={formFoto} className={styles.formularioFoto}>
                    <input
                    ref={inputFotoRef}
                    type="file"
                    name="foto"
                    accept="image/jpeg,image/png,image/webp"
                    className={styles.inputFoto}
                    onChange={(event) => {
                        if (event.target.files?.length) {
                        event.target.form?.requestSubmit();
                        }
                    }}
                    />

                    <button
                    type="button"
                    className={styles.botaoFoto}
                    disabled={enviandoFoto}
                    onClick={() => inputFotoRef.current?.click()}
                    >
                    {enviandoFoto
                        ? "Enviando..."
                        : etapa.fotoAssinada
                        ? "Alterar foto"
                        : "Adicionar foto"}
                    </button>
                </form>

                {etapa.fotoAssinada && (
                    <details className={styles.menuAcoesFoto}>
                    <summary
                        className={styles.botaoMenuFoto}
                        aria-label="Mais opções da foto"
                    >
                        <span aria-hidden="true">•••</span>
                    </summary>

                    <div className={styles.opcoesMenuFoto}>
                        <form action={excluirFotoAction}>
                        <button
                            type="submit"
                            className={styles.botaoExcluirFoto}
                            disabled={enviandoFoto}
                        >
                            Excluir foto
                        </button>
                        </form>
                    </div>
                    </details>
                )}
                </div>

            {estadoFoto.message && (
              <p
                role="status"
                className={
                  estadoFoto.success
                    ? styles.mensagemSucesso
                    : styles.mensagemErro
                }
              >
                {estadoFoto.message}
              </p>
            )}

            <p className={styles.ajudaFoto}>
              JPG, PNG ou WebP · Máximo de 5 MB
            </p>
          </div>

          <div className={styles.acoes}>
            <div className={styles.controlesOrdem} aria-label={`Posição da etapa ${etapa.nome}`}>
              <button
                type="button"
                className={styles.botaoOrdem}
                aria-label={`Mover ${etapa.nome} para cima`}
                title="Mover para cima"
                disabled={salvandoOrdem || posicao === 0}
                onClick={() => onMover(etapa.id, -1)}
              >
                ↑
              </button>

              <button
                type="button"
                className={styles.botaoOrdem}
                aria-label={`Mover ${etapa.nome} para baixo`}
                title="Mover para baixo"
                disabled={salvandoOrdem || posicao === totalEtapas - 1}
                onClick={() => onMover(etapa.id, 1)}
              >
                ↓
              </button>

              <button
                type="button"
                className={styles.botaoArrastar}
                aria-label={`Arrastar para reordenar ${etapa.nome}`}
                title="Arraste para mudar a posição"
                draggable={!salvandoOrdem}
                disabled={salvandoOrdem}
                onDragStart={(event) => onArrastarInicio(event, etapa.id)}
                onDragEnd={onArrastarFim}
              >
                ⠿
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEditando(true)}
              className={styles.botaoSecundario}
            >
              Editar
            </button>

            <form action={excluirAction}>
              <button type="submit" className={styles.botaoExcluir}>
                Excluir
              </button>
            </form>
          </div>
        </>
      )}
    </li>
  );
}

export default function EtapasProjeto({ projetoId, etapas }) {
  const router = useRouter();
  const [ordemEtapas, setOrdemEtapas] = useState(etapas);
  const [salvandoOrdem, setSalvandoOrdem] = useState(false);
  const [mensagemOrdem, setMensagemOrdem] = useState("");
  const [arrastandoId, setArrastandoId] = useState(null);

  async function salvarNovaOrdem(novaOrdem) {
    if (salvandoOrdem) return;

    const ordemAnterior = ordemEtapas;
    setOrdemEtapas(novaOrdem);
    setSalvandoOrdem(true);
    setMensagemOrdem("Salvando nova ordem...");

    try {
      const resultado = await reordenarEtapasProjeto(
        projetoId,
        novaOrdem.map((etapa) => etapa.id)
      );

      if (!resultado.success) {
        setOrdemEtapas(ordemAnterior);
        setMensagemOrdem(resultado.message);
        return;
      }

      setMensagemOrdem(resultado.message);
      router.refresh();
    } catch (erro) {
      console.error("Erro ao salvar a ordem das etapas:", erro);
      setOrdemEtapas(ordemAnterior);
      setMensagemOrdem("Ocorreu um erro ao salvar a nova ordem.");
    } finally {
      setSalvandoOrdem(false);
    }
  }

  function moverEtapa(etapaId, deslocamento) {
    if (salvandoOrdem) return;

    const indiceAtual = ordemEtapas.findIndex(
      (etapa) => etapa.id === etapaId
    );
    const novoIndice = indiceAtual + deslocamento;

    if (
      indiceAtual < 0 ||
      novoIndice < 0 ||
      novoIndice >= ordemEtapas.length
    ) {
      return;
    }

    const novaOrdem = [...ordemEtapas];
    const [etapaMovida] = novaOrdem.splice(indiceAtual, 1);
    novaOrdem.splice(novoIndice, 0, etapaMovida);

    salvarNovaOrdem(novaOrdem);
  }

  function iniciarArraste(event, etapaId) {
    setArrastandoId(etapaId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", etapaId);
  }

  function finalizarArraste() {
    setArrastandoId(null);
  }

  function soltarEtapa(event, etapaDestinoId) {
    event.preventDefault();

    const etapaOrigemId =
      arrastandoId || event.dataTransfer.getData("text/plain");

    setArrastandoId(null);

    if (!etapaOrigemId || etapaOrigemId === etapaDestinoId || salvandoOrdem) {
      return;
    }

    const indiceOrigem = ordemEtapas.findIndex(
      (etapa) => etapa.id === etapaOrigemId
    );
    const indiceDestino = ordemEtapas.findIndex(
      (etapa) => etapa.id === etapaDestinoId
    );

    if (indiceOrigem < 0 || indiceDestino < 0) return;

    const novaOrdem = [...ordemEtapas];
    const [etapaMovida] = novaOrdem.splice(indiceOrigem, 1);
    novaOrdem.splice(indiceDestino, 0, etapaMovida);

    salvarNovaOrdem(novaOrdem);
  }

  const adicionarAction = adicionarEtapaProjeto.bind(null, projetoId);

  const [estado, formAction, pendente] = useActionState(
    adicionarAction,
    estadoInicial
  );

  const calcularAction = calcularProgressoPelasEtapas.bind(
    null,
    projetoId
  );

  const [estadoCalculo, formCalculo, calculando] = useActionState(
    calcularAction,
    estadoInicial
  );

  return (
    <section className={styles.secao}>
        <div className={styles.cabecalho}>
        <h2 className={styles.titulo}>Etapas do projeto</h2>

        <span className={styles.contagem}>
            {etapas.length} {etapas.length === 1 ? "etapa" : "etapas"}
        </span>
        </div>

        <form action={formCalculo} className={styles.formularioCalculo}>
        <button
            type="submit"
            disabled={calculando || etapas.length === 0}
            className={styles.botaoSecundario}
        >
            {calculando
            ? "Calculando..."
            : "Calcular progresso pelas etapas"}
        </button>

        {estadoCalculo.message && (
            <p
            role="status"
            className={
                estadoCalculo.success
                ? styles.mensagemSucesso
                : styles.mensagemErro
            }
            >
            {estadoCalculo.message}
            </p>
        )}
      </form>

      <details className={styles.adicionarEtapa}>
        <summary className={styles.botaoAdicionarEtapa}>
            + Adicionar etapa
        </summary>

        <form action={formAction} className={styles.formulario}>
            <label htmlFor="nome-etapa" className={styles.rotulo}>
            Nome da etapa
            </label>

            <input
            id="nome-etapa"
            name="nome"
            type="text"
            placeholder="Ex.: Fazer a base da peça"
            required
            maxLength={150}
            className={styles.campo}
            />

            <label htmlFor="descricao-etapa" className={styles.rotulo}>
            Descrição (opcional)
            </label>

            <textarea
            id="descricao-etapa"
            name="descricao"
            placeholder="Descreva o que precisa ser feito..."
            rows={3}
            className={styles.campo}
            />

            <button type="submit" disabled={pendente} className={styles.botao}>
            {pendente ? "Adicionando..." : "Adicionar etapa"}
            </button>

            {estado.message && (
            <p
                role="status"
                className={
                estado.success ? styles.mensagemSucesso : styles.mensagemErro
                }
            >
                {estado.message}
            </p>
            )}
        </form>
        </details>

      {mensagemOrdem && (
        <p
          role="status"
          aria-live="polite"
          className={
            mensagemOrdem === "Salvando nova ordem..."
              ? styles.mensagemOrdem
              : mensagemOrdem.includes("sucesso")
                ? styles.mensagemSucesso
                : styles.mensagemErro
          }
        >
          {mensagemOrdem}
        </p>
      )}

      {ordemEtapas.length > 0 ? (
        <ol className={styles.lista}>
          {ordemEtapas.map((etapa, indice) => (
            <ItemEtapa
              key={etapa.id}
              projetoId={projetoId}
              etapa={etapa}
              posicao={indice}
              totalEtapas={ordemEtapas.length}
              salvandoOrdem={salvandoOrdem}
              onMover={moverEtapa}
              onArrastarInicio={iniciarArraste}
              onArrastarFim={finalizarArraste}
              onSoltar={soltarEtapa}
            />
          ))}
        </ol>
      ) : (
        <p className={styles.listaVazia}>
          Você ainda não adicionou etapas a este projeto.
        </p>
      )}
    </section>
  );
}
