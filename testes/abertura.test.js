// Abertura animada da Calculadora de Frete (13/12/2026, pedido do Cleiton): o aro amarelo
// se desenha, o R aparece e uma estrada tracejada corre embaixo. Confere o combinado sem navegador.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checarAbertura } from "./checarAbertura.js";

test("abertura animada segue o combinado", () => {
  const r = checarAbertura(new URL("../src/abertura-do-app.js", import.meta.url));
  assert.deepEqual(r.filter((c) => !c.ok).map((c) => c.nome + " (" + c.detalhe + ")"), []);
});
test("abertura carrega no inicio do <body>", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.indexOf('<script src="./src/abertura-do-app.js"></script>') > html.indexOf("<body"));
});

test('rodape nao anuncia sabado: a loja atende de segunda a sexta (dono, 27/12/2026)', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  if (/S[áa]b(ado)?\b/i.test(html) || !html.includes('Seg–Sex 9h–18h')) throw new Error('horario errado no rodape');
});
