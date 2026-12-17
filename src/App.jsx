import { lazy, Suspense, useEffect } from "react";
import { ESTUDIO } from "./config.js";
import { Enlace, useRuta } from "./router.jsx";
import Inicio from "./paginas/Inicio.jsx";

// Cada demo se descarga solo cuando alguien la abre
const PAGINAS = {
  "/demo/peluqueria": [lazy(() => import("./paginas/DemoPeluqueria.jsx")), "Atelier, estudio capilar (demo)"],
  "/demo/bar": [lazy(() => import("./paginas/DemoBar.jsx")), "La Tasca, bar y copas (demo)"],
  "/legal": [lazy(() => import("./paginas/Legal.jsx")), "Aviso legal y privacidad"],
  "/": [Inicio, "Webs para bares y peluquerías, sin cuotas"],
};

export default function App() {
  const ruta = useRuta();
  const [Pagina, titulo] = PAGINAS[ruta] ?? [NoExiste, "Página no encontrada"];

  useEffect(() => {
    document.title = `${titulo} | ${ESTUDIO.nombre}`;
    const destino = location.hash && document.getElementById(location.hash.slice(1));
    if (destino) destino.scrollIntoView({ behavior: "instant" });
    else scrollTo({ top: 0, behavior: "instant" });
  }, [ruta, titulo]);

  return (
    <Suspense fallback={<p className="grid min-h-screen place-items-center">Abriendo…</p>}>
      <Pagina />
    </Suspense>
  );
}

function NoExiste() {
  return (
    <main className="grid min-h-screen place-content-center gap-4 p-6 text-center">
      <h1 className="rotulo text-4xl">Esta página no existe</h1>
      <Enlace a="/" className="font-semibold underline underline-offset-4">Volver al inicio</Enlace>
    </main>
  );
}
