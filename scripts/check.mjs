import { readFileSync, existsSync } from "node:fs";
import { CONTEXTO_INMET } from "../web/src/dados.js";
const hoje = new Date().toISOString().slice(0,10);
if (hoje > CONTEXTO_INMET.validoAte) { console.error("frescor vencido", CONTEXTO_INMET.validoAte); process.exit(1); }
for (const f of ["web/index.html","web/src/app.js","web/src/core.js","web/styles.css","firmware/src/fumaca.cpp","firmware/src/main.cpp"]) {
  if (!existsSync(f)) { console.error("ausente", f); process.exit(1); }
  const t = readFileSync(f,"utf8");
  if (t.includes("CVE-" + "2026-160695")) { console.error("residuo", f); process.exit(1); }
}
console.log("check OK: frescor ate", CONTEXTO_INMET.validoAte);
