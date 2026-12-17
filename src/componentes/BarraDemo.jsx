import { Enlace } from "../router.jsx";
import { ESTUDIO } from "../config.js";

export default function BarraDemo({ sector }) {
  return (
    <div className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 bg-fachada px-4 font-sans text-base text-white sm:px-6">
      <Enlace a="/#demos" className="flex min-h-11 items-center hover:underline"><span aria-hidden="true">←&nbsp;</span>Volver<span className="hidden sm:inline">&nbsp;a {ESTUDIO.nombre}</span></Enlace>
      <span className="hidden md:inline">Demo con un negocio inventado</span>
      <Enlace a={`/?sector=${sector}#contacto`} className="flex min-h-11 items-center rounded bg-luz px-3 font-bold text-tinta hover:bg-white">Quiero una igual</Enlace>
    </div>
  );
}
