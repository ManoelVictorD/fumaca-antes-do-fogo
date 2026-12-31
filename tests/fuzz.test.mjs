import assert from "node:assert/strict";
import test from "node:test";
import { classificar, indiceFumaca, validarNo } from "../web/src/core.js";

// Fuzz determinístico com semente fixa: entradas hostis nunca derrubam
// o núcleo nem produzem número não finito.
function mulberry32(semente) {
  let a = semente;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
test("fuzz do núcleo com 6000 entradas hostis", () => {
  const sorteio = mulberry32(20261231);
  const tipos = ["sitio", "escola", "condominio", "galpao", "outro", "lixo", null, 42];
  const estados = new Set(["sem-leitura", "leitura-velha", "risco-alto", "fumaca-confirmada", "fumaca-suspeita", "seco-atencao", "normal"]);
  for (let i = 0; i < 6000; i += 1) {
    const entrada = {
      tipo: tipos[Math.floor(sorteio() * tipos.length)],
      fumaca: (sorteio() - 0.2) * 160, umidade: (sorteio() - 0.2) * 160,
      temperatura: (sorteio() - 0.2) * 90, vento: sorteio() * 200,
      idadeSegundos: sorteio() * 100000, leituraOk: sorteio() > 0.15,
      limiarAlto: sorteio() * 140,
    };
    const c = classificar(entrada);
    assert.ok(estados.has(c.estado), c.estado);
    for (const campo of ["fumaca", "umidade", "temperatura", "vento"]) {
      assert.ok(Number.isFinite(c[campo]), campo);
    }
    const indice = indiceFumaca(sorteio() * 5000, sorteio() * 2000, sorteio() * 5000);
    assert.ok(indice === null || (indice >= 0 && indice <= 100));
    validarNo({ nome: "x".repeat(Math.floor(sorteio() * 100)), tipo: entrada.tipo, fumaca: entrada.fumaca, umidade: 1, temperatura: 2, vento: 3 });
  }
});
