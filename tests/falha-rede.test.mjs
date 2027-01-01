// Injecao de falha de rede repetivel (A132) para a superficie de rede
// deste produto: o webhook local do firmware ESP32 (POST com timeout de
// conexao e de leitura declarados em firmware/src/main.cpp) e o fetch do
// service worker. O teste sobe um servidor local descartavel que simula
// latencia, corte de conexao e timeout, e prova o comportamento esperado
// do cliente de referencia: latencia dentro do limite entrega, corte e
// superado com retry limitado, timeout estoura no limite declarado e a
// falha final e visivel, nunca sucesso silencioso. Sem rede externa:
// tudo em 127.0.0.1, sem dependencia nova.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";

const TENTATIVAS_MAX = 3;

async function postarComRetry(url, corpo, timeoutMs) {
  let ultimoErro;
  for (let tentativa = 1; tentativa <= TENTATIVAS_MAX; tentativa += 1) {
    try {
      const resposta = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return await resposta.json();
    } catch (erro) {
      ultimoErro = erro;
      if (tentativa < TENTATIVAS_MAX) {
        await new Promise((resolve) => setTimeout(resolve, 30 * tentativa));
      }
    }
  }
  throw new Error(`webhook sem resposta apos ${TENTATIVAS_MAX} tentativas: ${ultimoErro?.name}`);
}

test("simula latencia, corte e timeout no webhook do no de fumaca", async () => {
  let cortesRestantes = 2;
  const servidor = createServer((req, res) => {
    let corpo = "";
    req.on("data", (pedaco) => { corpo += pedaco; });
    req.on("end", () => {
      if (req.url === "/latencia") {
        setTimeout(() => {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ ok: true, via: "latencia", eco: JSON.parse(corpo).estado }));
        }, 150);
      } else if (req.url === "/corte") {
        if (cortesRestantes > 0) {
          cortesRestantes -= 1;
          req.socket.destroy();
          return;
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, via: "apos_corte" }));
      } else if (req.url === "/lento") {
        setTimeout(() => {
          if (!res.destroyed) {
            res.writeHead(200, { "content-type": "application/json" });
            res.end(JSON.stringify({ ok: true, via: "tarde_demais" }));
          }
        }, 3000);
      } else {
        res.writeHead(404).end();
      }
    });
  });
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const alerta = { estado: "fumaca-confirmada", fumaca: 52, umidade: 16 };
  try {
    const viaLatencia = await postarComRetry(`${base}/latencia`, alerta, 2000);
    assert.equal(viaLatencia.via, "latencia");
    assert.equal(viaLatencia.eco, "fumaca-confirmada");

    const viaCorte = await postarComRetry(`${base}/corte`, alerta, 2000);
    assert.equal(viaCorte.via, "apos_corte");

    const inicio = Date.now();
    await assert.rejects(
      postarComRetry(`${base}/lento`, alerta, 250),
      /sem resposta apos 3 tentativas/,
      "timeout precisa falhar visivel, nunca aceitar resposta tardia",
    );
    assert.ok(Date.now() - inicio < 2500, "timeout estourou perto do limite declarado");
  } finally {
    servidor.closeAllConnections?.();
    await new Promise((resolve) => servidor.close(resolve));
  }
});
