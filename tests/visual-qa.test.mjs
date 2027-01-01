// QA visual e estados da interface (A94 e A95): screenshot nos tres
// viewports desktop 1440, tablet 768 e mobile 390, com baselines
// versionadas que o gate visual compara pixel a pixel, e os estados
// carregando, vazio e erro presentes e alcancaveis na pagina real.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");

test("screenshot baseline existe para desktop, tablet e mobile", () => {
  const baselines = [
    ["desktop", "tests/visual/baseline-desktop.png", 1440],
    ["tablet", "tests/visual/baseline-tablet.png", 768],
    ["mobile", "tests/visual/baseline-celular.png", 390],
  ];
  for (const [nome, caminho, largura] of baselines) {
    const url = new URL(`../${caminho}`, import.meta.url);
    assert.ok(existsSync(url), `baseline ${nome} (${largura}px) ausente: ${caminho}`);
    assert.ok(statSync(url).size > 10000, `baseline ${nome} pequena demais para ser captura real`);
  }
  const gate = ler("scripts/gate-visual.mjs");
  assert.match(gate, /screenshot/, "gate visual precisa capturar screenshot de verdade");
  assert.match(gate, /width: 1440/, "viewport desktop no gate");
  assert.match(gate, /width: 768/, "viewport tablet no gate");
  assert.match(gate, /width: 390/, "viewport mobile no gate");
});

test("estados carregando, vazio e erro existem na pagina e no app", () => {
  const html = ler("web/index.html");
  const app = ler("web/src/app.js");
  // Carregando: carimbo nasce ocupado e anunciado, app libera ao classificar.
  assert.match(html, /data-estado="carregando"/);
  assert.match(html, /aria-busy="true"/);
  assert.match(app, /aria-busy", "false"/);
  // Vazio: lista de nos e historico vazios tem texto com proxima acao.
  assert.match(html, /id="vazio-nos" class="vazio"/);
  assert.match(html, /id="vazio-resp" class="vazio"/);
  assert.match(app, /vazio-nos.*hidden/s);
  // Erro: formulario e resposta mostram erro com role de alerta.
  assert.match(html, /id="erro-form" role="alert"/);
  assert.match(html, /id="erro-resp" role="alert"/);
  assert.match(app, /mostrarErro\("erro-form"/);
});
