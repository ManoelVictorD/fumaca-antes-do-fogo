"use strict";
window.__observabilidadeUi = { erros: [] };
addEventListener("error", (e) => window.__observabilidadeUi.erros.push(String(e.message || "erro")));
