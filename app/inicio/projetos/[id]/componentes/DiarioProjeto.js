"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  adicionarRegistroDiario,
  editarRegistroDiario,
  excluirRegistroDiario,
} from "@/app/actions/diarioActions";
import styles from "./diarioProjeto.module.css";

const estadoInicial = { success: false, message: "" };

function obterDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function formatarData(dataISO) {
  if (!dataISO) return "";

  return new Date(`${dataISO}T00:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function RegistroDiario({ projetoId, registro }) {
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [mensagemExclusao, setMensagemExclusao] = useState("");
  const [pendenteExclusao, iniciarExclusao] = useTransition();
  const router = useRouter();

  const actionEdicao = editarRegistroDiario.bind(
    null,
    projetoId,
    registro.id
  );

  async function salvarEdicao(estadoAnterior, formData) {
    const resultado = await actionEdicao(estadoAnterior, formData);

    if (resultado.success) {
      setEditando(false);
    }

    return resultado;
  }

  const [estadoEdicao, formEdicao, editandoPendente] = useActionState(
    salvarEdicao,
    estadoInicial
  );

  function confirmarExclusao() {
    iniciarExclusao(async () => {
      const resultado = await excluirRegistroDiario(projetoId, registro.id);

      setMensagemExclusao(resultado.message);

      if (resultado.success) {
        setConfirmando(false);
        router.refresh();
      }
    });
  }

  return (
    <article className={styles.registro}>
      {editando ? (
        <form action={formEdicao} className={styles.formularioEdicao}>
          <label htmlFor={`titulo-${registro.id}`}>Título</label>
          <input
            id={`titulo-${registro.id}`}
            name="titulo"
            type="text"
            defaultValue={registro.titulo}
            maxLength={100}
            required
          />

          <label htmlFor={`descricao-${registro.id}`}>Descrição</label>
          <textarea
            id={`descricao-${registro.id}`}
            name="descricao"
            defaultValue={registro.descricao}
            maxLength={5000}
            rows={4}
            required
          />

          <label htmlFor={`data-${registro.id}`}>Data do registro</label>
          <input
            id={`data-${registro.id}`}
            name="data_registro"
            type="date"
            defaultValue={registro.data_registro}
            required
          />

          {estadoEdicao.message && (
            <p
              className={estadoEdicao.success ? styles.sucesso : styles.erro}
              role="status"
            >
              {estadoEdicao.message}
            </p>
          )}

          <div className={styles.acoes}>
            <button
              type="submit"
              className={styles.botaoSalvar}
              disabled={editandoPendente}
            >
              {editandoPendente ? "Salvando..." : "Salvar alterações"}
            </button>

            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={() => setEditando(false)}
              disabled={editandoPendente}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className={styles.cabecalhoRegistro}>
            <div>
              <h3>{registro.titulo}</h3>
              <time dateTime={registro.data_registro}>
                {formatarData(registro.data_registro)}
              </time>
            </div>

            <div className={styles.acoesRegistro}>
              <button
                type="button"
                className={styles.botaoEditar}
                onClick={() => {
                  setMensagemExclusao("");
                  setConfirmando(false);
                  setEditando(true);
                }}
              >
                Editar
              </button>

              <button
                type="button"
                className={styles.botaoExcluir}
                onClick={() => {
                  setMensagemExclusao("");
                  setConfirmando(true);
                }}
              >
                Excluir
              </button>
            </div>
          </div>

          <p className={styles.descricao}>{registro.descricao}</p>
        </>
      )}

      {confirmando && (
        <div className={styles.confirmacao}>
          <p>Tem certeza de que deseja excluir este registro?</p>

          <div className={styles.acoes}>
            <button
              type="button"
              className={styles.botaoExcluir}
              onClick={confirmarExclusao}
              disabled={pendenteExclusao}
            >
              {pendenteExclusao ? "Excluindo..." : "Confirmar exclusão"}
            </button>

            <button
              type="button"
              className={styles.botaoCancelar}
              onClick={() => setConfirmando(false)}
              disabled={pendenteExclusao}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mensagemExclusao && (
        <p className={styles.mensagem} role="status">
          {mensagemExclusao}
        </p>
      )}
    </article>
  );
}

export default function DiarioProjeto({ projetoId, registros }) {
  const actionAdicionar = adicionarRegistroDiario.bind(null, projetoId);

  const [estado, formAction, pendente] = useActionState(
    actionAdicionar,
    estadoInicial
  );

  return (
    <section className={styles.secao}>
      <div className={styles.cabecalho}>
        <div>
          <h2>Diário do projeto</h2>
          <span>Registre os acontecimentos da sua produção</span>
        </div>
      </div>

      <form action={formAction} className={styles.formulario}>
        <div className={styles.campo}>
          <label htmlFor="novoRegistroTitulo">Título</label>
          <input
            id="novoRegistroTitulo"
            name="titulo"
            type="text"
            placeholder="Ex.: Início da confecção"
            maxLength={100}
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="novoRegistroDescricao">Descrição</label>
          <textarea
            id="novoRegistroDescricao"
            name="descricao"
            placeholder="Conte o que aconteceu durante a produção..."
            maxLength={5000}
            rows={4}
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="novoRegistroData">Data do registro</label>
          <input
            id="novoRegistroData"
            name="data_registro"
            type="date"
            defaultValue={obterDataHoje()}
            required
          />
        </div>

        {estado.message && (
          <p
            className={estado.success ? styles.sucesso : styles.erro}
            role="status"
          >
            {estado.message}
          </p>
        )}

        <button
          type="submit"
          className={styles.botaoAdicionar}
          disabled={pendente}
        >
          {pendente ? "Adicionando..." : "Adicionar ao diário"}
        </button>
      </form>

      <div className={styles.lista}>
        <div className={styles.tituloLista}>
          <h3>Registros</h3>
          <span>{registros.length} registro(s)</span>
        </div>

        {registros.length > 0 ? (
          registros.map((registro) => (
            <RegistroDiario
              key={registro.id}
              projetoId={projetoId}
              registro={registro}
            />
          ))
        ) : (
          <p className={styles.vazio}>
            Nenhum registro no diário ainda. Adicione o primeiro para
            acompanhar a evolução do seu trabalho!
          </p>
        )}
      </div>
    </section>
  );
}
