// Mutação dirigida do núcleo: cada mutante precisa ser morto pelos
// testes. Restaura o arquivo original sempre, mesmo em falha.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const caminho = new URL("../web/src/core.js", import.meta.url);
const original = readFileSync(caminho, "utf8");
const mutantes = [
  ["suspeito do sítio 32 vira 37", "suspeito: 32, confirmado: 52, alto: 72", "suspeito: 37, confirmado: 52, alto: 72"],
  ["confirmado do sítio 52 vira 57", "suspeito: 32, confirmado: 52, alto: 72", "suspeito: 32, confirmado: 57, alto: 72"],
  ["alto do sítio 72 vira 77", "suspeito: 32, confirmado: 52, alto: 72", "suspeito: 32, confirmado: 52, alto: 77"],
  ["risco alto estrito", "fumaca >= limiares.alto", "fumaca > limiares.alto"],
  ["ar seco deixa de agravar", "fumaca >= limiares.confirmado && muitoSeco && ventando", "false"],
  ["sem leitura vira normal", 'estado: "sem-leitura"', 'estado: "normal"'],
  ["conferir a borda deixa de ser obrigatório", 'if (!acoes.includes("conferiu-borda"))', "if (false)"],
  ["banda de falha some", 'if (limitado <= 300) return "falha";', 'if (limitado <= 30) return "falha";'],
  ["histerese some", "if (atual.fumaca >= limiarDoAnterior - margem)", "if (false)"],
];
let mortos = 0;
try {
  for (const [nome, de, para] of mutantes) {
    if (!original.includes(de)) { console.error(`mutante nao aplicavel: ${nome}`); process.exitCode = 1; continue; }
    writeFileSync(caminho, original.replace(de, para));
    try {
      execFileSync(process.execPath, ["--test", "tests/core.test.mjs"], { stdio: "pipe" });
      console.error(`MUTANTE SOBREVIVEU: ${nome}`); process.exitCode = 1;
    } catch { mortos += 1; console.log(`mutante morto: ${nome}`); }
    finally { writeFileSync(caminho, original); }
  }
} finally { writeFileSync(caminho, original); }
console.log(`mutacao: ${mortos}/${mutantes.length} mortos (break: 100%)`);
if (mortos !== mutantes.length) process.exit(1);
