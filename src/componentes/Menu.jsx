import { useEffect, useRef, useState } from "react";

// Enlaces en fila en ordenador; en móvil, un botón que abre un panel.
export default function Menu({ enlaces, className = "", panel }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const boton = useRef(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => { if (!caja.current.contains(e.target)) setAbierto(false); };
    const tecla = (e) => { if (e.key === "Escape") { setAbierto(false); boton.current.focus(); } };
    addEventListener("pointerdown", fuera);
    addEventListener("keydown", tecla);
    return () => {
      removeEventListener("pointerdown", fuera);
      removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  return (
    <nav ref={caja} aria-label="Principal" className={className}>
      <div className="hidden items-center gap-6 md:flex">
        {enlaces.map(([href, texto]) => <a key={href} href={href} className="py-2.5 underline-offset-4 hover:underline">{texto}</a>)}
      </div>
      <button ref={boton} type="button" aria-expanded={abierto} aria-controls="menu-movil" onClick={() => setAbierto(!abierto)} className="-mr-3 flex min-h-11 items-center gap-3 px-3 md:hidden">
        {abierto ? "Cerrar" : "Menú"}
        <svg aria-hidden="true" width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          {abierto ? <path d="M4 1l14 14M18 1L4 15" /> : <path d="M2 3h18M2 13h18" />}
        </svg>
      </button>
      <div id="menu-movil" hidden={!abierto} className={`margen absolute inset-x-0 top-full pt-2 pb-6 text-2xl md:hidden ${panel}`}>
        {enlaces.map(([href, texto]) => <a key={href} href={href} onClick={() => setAbierto(false)} className="block border-b border-current/20 py-3.5">{texto}</a>)}
      </div>
    </nav>
  );
}
