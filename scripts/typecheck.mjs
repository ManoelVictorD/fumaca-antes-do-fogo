import { classificar, indiceFumaca, LOCAIS } from "../web/src/core.js";
const r = classificar({ local:"sitio", fumaca:80, umidade:15, temperatura:36, vento:35, idadeSegundos:10, leituraOk:true });
if (!r.estado) { console.error("sem estado"); process.exit(1); }
if (typeof indiceFumaca(2000,500,3500) !== "number") process.exit(1);
if (!Object.keys(LOCAIS).length) process.exit(1);
console.log("typecheck de contrato OK:", r.estado);
