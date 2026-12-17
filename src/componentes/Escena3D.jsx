import { useEffect, useRef, useState } from "react";

const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });

// Escena 3D de una pantalla que se maneja pulsando, girando con el dedo o el ratón, o con los botones de abajo.
// paradas: [{ id, boton, p, cara, pista, clase, contenido }]
//   p: punto de la animación donde se detiene. cara: lado del objeto que se enseña (0 o 1), si tiene dos.
//   contenido: JSX, o una función ({ ir, p }) => JSX si lleva sus propios botones.
// punto: botón pegado a la escena en la primera parada, { texto, a }
export default function Escena3D({ id, cargar, paradas, punto, poster, fondo, alto = "h-svh", barra = "", botonActivo, children }) {
  const lienzo = useRef(null), capa = useRef(null), chincheta = useRef(null), textos = useRef([]);
  const motor = useRef(null), ultima = useRef({ ...paradas[0] });
  const [listo, setListo] = useState(false);
  const [actual, setActual] = useState({ id: paradas[0].id, p: paradas[0].p, espera: 0 });

  function ir(idParada, p) {
    const parada = paradas.find((x) => x.id === idParada);
    const destino = { ...parada, p: p ?? parada.p };
    ultima.current = destino;
    const segundos = motor.current?.ir(destino.p, destino.cara) ?? 0;
    setActual((a) => ({ id: idParada, p: destino.p, espera: a.id === idParada ? 0 : segundos * 0.6 }));
  }

  useEffect(() => {
    let cancelado = false;
    Promise.all([import("../tres/escenario.js"), cargar()])
      .then(async ([m, modulo]) => {
        if (cancelado) return;
        const creado = await m.crearEscenario({
          lienzo: lienzo.current, capa: capa.current, punto: chincheta.current, construir: modulo.default,
          alPulsar: (accion) => { const [a, p] = accion.split(":"); ir(a, p && +p); },
          alEncajar: (cara) => {
            const parada = paradas.find((x) => x.cara === cara);
            ultima.current = parada;
            setActual({ id: parada.id, p: parada.p, espera: 0 });
          },
        });
        if (cancelado) return creado.limpiar();
        motor.current = creado;
        // Si ya han pulsado algo mientras cargaba, se va directo allí
        if (ultima.current.id !== paradas[0].id) creado.ir(ultima.current.p, ultima.current.cara);
        setListo(true);
      })
      // Sin WebGL se ve la imagen fija; los textos y botones siguen funcionando
      .catch((e) => console.warn("Escena 3D no disponible:", e));
    return () => { cancelado = true; motor.current?.limpiar(); motor.current = null; };
  }, []);

  // Cifras que cuentan al aparecer: <span data-cuenta="0,350">
  useEffect(() => {
    const el = textos.current[paradas.findIndex((x) => x.id === actual.id)];
    const cifras = [...el.querySelectorAll("[data-cuenta]")];
    if (!cifras.length) return;
    const inicio = performance.now() + actual.espera * 1000;
    let cuadro;
    const contar = (ms) => {
      const k = Math.min(1, Math.max(0, (ms - inicio) / 1100));
      for (const n of cifras) {
        const [x, y] = n.dataset.cuenta.split(",").map(Number);
        n.textContent = numero.format(x + (y - x) * (1 - (1 - k) ** 3));
      }
      if (k < 1) cuadro = requestAnimationFrame(contar);
    };
    cuadro = requestAnimationFrame(contar);
    return () => cancelAnimationFrame(cuadro);
  }, [actual.id]);

  const enInicio = actual.id === paradas[0].id;
  const ayuda = paradas.find((x) => x.id === actual.id).pista;

  return (
    <section id={id} style={{ background: fondo }} className={`relative min-h-[36rem] overflow-hidden ${alto}`}>
      {poster && <img src={poster} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${listo ? "opacity-0" : ""}`} />}
      {/* touch-pan-y: el dedo en vertical baja la página; en horizontal gira el objeto */}
      <canvas ref={lienzo} aria-hidden="true" className={`absolute inset-0 size-full touch-pan-y transition-opacity duration-700 select-none [-webkit-touch-callout:none] ${listo ? "" : "opacity-0"}`} />
      <div ref={capa} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      {punto && (
        <div ref={chincheta} className={`absolute top-0 left-0 transition-opacity duration-300 ${listo && enInicio ? "" : "invisible opacity-0"}`}>
          <button type="button" onClick={() => ir(punto.a)} className="min-h-12 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-luz px-5 font-bold whitespace-nowrap text-tinta shadow-[0_6px_0_#0d1749] hover:bg-white">{punto.texto}</button>
        </div>
      )}
      {children}
      {paradas.map((t, i) => {
        const activa = t.id === actual.id;
        return (
          <div
            key={t.id}
            ref={(el) => { textos.current[i] = el; }}
            style={{ transitionDelay: activa ? `${actual.espera}s` : "0s" }}
            className={`margen pointer-events-none absolute inset-0 flex transition-[opacity,translate,visibility] duration-400 ${activa ? "[&_a]:pointer-events-auto [&_button]:pointer-events-auto" : "invisible translate-y-6 opacity-0"} ${t.clase ?? "items-start pt-24 md:items-center md:pt-0"}`}
          >
            {typeof t.contenido === "function" ? t.contenido({ ir, p: actual.p }) : t.contenido}
          </div>
        );
      })}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-3 pb-4">
        <p aria-live="polite" className={`min-h-7 rounded px-3 text-center text-base ${ayuda ? barra : ""}`}>{ayuda}</p>
        <div role="group" aria-label="Ir directamente a" className={`pointer-events-auto flex max-w-full rounded-xl p-1 ${barra}`}>
          {paradas.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === actual.id} onClick={() => ir(t.id)} className={`min-h-11 rounded-lg px-3 text-base font-semibold whitespace-nowrap sm:px-5 ${t.id === actual.id ? botonActivo : "hover:underline hover:underline-offset-4"}`}>{t.boton}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
