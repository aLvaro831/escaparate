// GitHub Pages no tiene redirecciones: deja una copia de index.html en cada ruta de React.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

for (const ruta of ["demo/bar", "demo/peluqueria", "legal"]) {
  mkdirSync(`dist/${ruta}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${ruta}/index.html`);
}
copyFileSync("dist/index.html", "dist/404.html");
writeFileSync("dist/.nojekyll", "");
rmSync("dist/_redirects", { force: true });
