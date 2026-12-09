import test from "node:test";
import assert from "node:assert/strict";
import { calcularCustoMaoDeObra } from "../lib/calculoMaoDeObra.mjs";

test("calcula o custo da mão de obra por hora", () => {
  assert.deepEqual(
    calcularCustoMaoDeObra({
      tipoRemuneracao: "hora",
      valorRemuneracao: 15,
      horasTrabalhadas: 8,
    }),
    {
      valido: true,
      configurado: true,
      disponivel: true,
      custo: 120,
      erro: null,
    }
  );
});

test("calcula o custo da mão de obra por dia", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "dia",
    valorRemuneracao: 80,
    diasTrabalhados: 3,
  });

  assert.equal(resultado.valido, true);
  assert.equal(resultado.custo, 240);
});

test("aceita horas fracionadas", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "hora",
    valorRemuneracao: 12,
    horasTrabalhadas: 2.5,
  });

  assert.equal(resultado.custo, 30);
});

test("arredonda o custo para centavos", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "hora",
    valorRemuneracao: 10.25,
    horasTrabalhadas: 1.5,
  });

  assert.equal(resultado.custo, 15.38);
});

test("mantém projetos sem configuração de mão de obra compatíveis", () => {
  assert.deepEqual(
    calcularCustoMaoDeObra({
      tipoRemuneracao: null,
      valorRemuneracao: null,
      horasTrabalhadas: null,
      diasTrabalhados: null,
    }),
    {
      valido: true,
      configurado: false,
      disponivel: true,
      custo: 0,
      erro: null,
    }
  );
});

test("não calcula quando o tempo trabalhado não foi informado", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "hora",
    valorRemuneracao: 15,
    horasTrabalhadas: null,
  });

  assert.equal(resultado.valido, false);
  assert.equal(resultado.disponivel, false);
  assert.equal(resultado.custo, null);
});

test("rejeita remuneração negativa ou inválida", () => {
  for (const valorRemuneracao of [-1, NaN, Infinity, "15"]) {
    const resultado = calcularCustoMaoDeObra({
      tipoRemuneracao: "hora",
      valorRemuneracao,
      horasTrabalhadas: 2,
    });

    assert.equal(resultado.valido, false);
    assert.equal(resultado.disponivel, false);
  }
});

test("rejeita tempo negativo", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "hora",
    valorRemuneracao: 15,
    horasTrabalhadas: -2,
  });

  assert.equal(resultado.valido, false);
});

test("rejeita dias fracionados", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "dia",
    valorRemuneracao: 80,
    diasTrabalhados: 1.5,
  });

  assert.equal(resultado.valido, false);
  assert.equal(resultado.disponivel, false);
});

test("rejeita modalidade desconhecida", () => {
  const resultado = calcularCustoMaoDeObra({
    tipoRemuneracao: "semana",
    valorRemuneracao: 100,
    horasTrabalhadas: 5,
  });

  assert.equal(resultado.valido, false);
});
