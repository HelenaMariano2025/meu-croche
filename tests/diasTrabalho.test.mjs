import test from "node:test";
import assert from "node:assert/strict";
import { calcularDiasTrabalho } from "../lib/diasTrabalho.mjs";

test("calcula período inclusivo entre duas datas", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-12-01",
      dataConclusao: "2026-12-03",
    }),
    { dias: 3, origem: "automatico" }
  );
});

test("considera um dia quando início e término são iguais", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-12-01",
      dataConclusao: "2026-12-01",
    }),
    { dias: 1, origem: "automatico" }
  );
});

test("usa a data atual para projetos em andamento", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "em_andamento",
      dataInicio: "2026-12-01",
      hoje: "2026-12-05",
    }),
    { dias: 5, origem: "automatico" }
  );
});

test("valor manual prevalece sobre o cálculo automático", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-12-01",
      dataConclusao: "2026-12-03",
      diasManual: 8,
    }),
    { dias: 8, origem: "manual" }
  );
});

test("aceita zero como valor manual", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "concluido",
      diasManual: 0,
    }),
    { dias: 0, origem: "manual" }
  );
});

test("não calcula projeto sem data de início", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "em_andamento",
      hoje: "2026-12-05",
    }),
    { dias: null, origem: "indisponivel" }
  );
});

test("não calcula projeto concluído sem data de conclusão", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-12-01",
    }),
    { dias: null, origem: "indisponivel" }
  );
});

test("não calcula projetos não iniciados", () => {
  assert.deepEqual(
    calcularDiasTrabalho({
      status: "nao_iniciado",
      dataInicio: "2026-12-01",
      hoje: "2026-12-05",
    }),
    { dias: null, origem: "indisponivel" }
  );
});

test("rejeita datas impossíveis e períodos invertidos", () => {
  assert.equal(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-02-30",
      dataConclusao: "2026-03-05",
    }).dias,
    null
  );

  assert.equal(
    calcularDiasTrabalho({
      status: "concluido",
      dataInicio: "2026-12-05",
      dataConclusao: "2026-12-01",
    }).dias,
    null
  );
});

test("rejeita valores manuais negativos ou não inteiros", () => {
  for (const diasManual of [-1, 1.5, "3"]) {
    assert.equal(
      calcularDiasTrabalho({ diasManual }).origem,
      "invalido"
    );
  }
});
