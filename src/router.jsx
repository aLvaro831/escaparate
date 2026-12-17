import { useEffect, useState } from "react";

// Enrutador mínimo: evita cargar una librería entera para cuatro páginas.
export function ir(destino) {
  history.pushState(null, "", destino);
  dispatchEvent(new PopStateEvent("popstate"));
}

export function useRuta() {
  const [ruta, setRuta] = useState(location.pathname);
  useEffect(() => {
    const cambiar = () => setRuta(location.pathname);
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
  return <a href={a} onClick={alPulsar} {...resto}>{children}</a>;
}
