import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
let total=0;
for (const f of ["web/index.html","web/styles.css","web/src/app.js","web/src/core.js","web/src/dados.js"]) {
  const n=gzipSync(readFileSync(f)).length; total+=n; console.log(f,n,"bytes gzip");
}
console.log("total",total,"de 120000");
if (total>120000) process.exit(1);
