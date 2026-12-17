import { useEffect, useState } from "react";

// Carpeta donde está publicada la web: "" en un dominio propio, "/escaparate" en GitHub Pages
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const rutaActual = () => location.pathname.slice(BASE.length);

// Enrutador mínimo: evita cargar una librería entera para cuatro páginas.
export function ir(destino) {
  history.pushState(null, "", BASE + destino);
  dispatchEvent(new PopStateEvent("popstate"));
}

export function useRuta() {
  const [ruta, setRuta] = useState(rutaActual);
  useEffect(() => {
    const cambiar = () => setRuta(rutaActual());
    addEventListener("popstate", cambiar);
    return () => removeEventListener("popstate", cambiar);
  }, []);
  return ruta.replace(/\/+$/, "") || "/";
}

export function Enlace({ a, children, ...resto }) {
  const alPulsar = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    ir(a);
  };
  return <a href={BASE + a} onClick={alPulsar} {...resto}>{children}</a>;
}
