import { useId, useMemo } from "react";

// Dibuja una melena vista por detrás, mechón a mechón. Pesa menos que cualquier foto.
// tonos: lista de [color en la raíz, color en las puntas], del más oscuro al más claro.
function azar(semilla) {
  return () => {
    semilla = (semilla * 1664525 + 1013904223) % 4294967296;
    return semilla / 4294967296;
  };
}

export default function Melena({ tonos, onda = 0, rizo = 16, largo = 225, ancho = 60, mechones = 90, prenda = "#465440", semilla = 7, className, titulo }) {
  const id = "m" + useId().replace(/\W/g, "");
  const trazos = useMemo(() => {
    const r = azar(semilla);
    return Array.from({ length: mechones + 24 }, (_, i) => {
      const base = i < 24; // los primeros son anchos y tapan huecos
      const u = base ? -0.94 + (1.88 * i) / 23 : -1 + 2 * r();
      const fase = r() * (onda > 5 ? 2.4 : 0.7);
      const fin = largo - r() * 13 - u * u * 12;
      const puntos = [];
      for (let y = 26; y <= fin; y += 4) {
        let x;
        if (y < 88) x = 100 + u * 54 * Math.sqrt(1 - ((88 - y) / 62) ** 2);
        else {
          const k = Math.min(1, (y - 88) / 70);
          x = 100 + u * (54 + (ancho - 54) * k) + onda * k * Math.sin((y - 88) / rizo + fase);
        }
        puntos.push(`${x.toFixed(1)} ${y}`);
      }
      return { d: "M" + puntos.join("L"), tono: base ? 0 : Math.floor(r() * tonos.length), grosor: base ? 7 : 1.1 + r() * 1.9 };
    });
  }, [onda, rizo, largo, ancho, mechones, semilla, tonos.length]);

  return (
    <svg viewBox="0 0 200 260" className={className} role="img" aria-label={titulo}>
      <defs>
        {tonos.map(([raiz, punta], i) => (
          <linearGradient key={i} id={id + i} gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2={largo}>
            <stop offset="0.15" stopColor={raiz} />
            <stop offset="0.85" stopColor={punta} />
          </linearGradient>
        ))}
      </defs>
      <path d="M84 120h32v74l-16 10-16-10z" fill="#d9ab8a" />
      <path d="M18 260c4-40 38-52 66-66q16 12 32 0c28 14 62 26 66 66z" fill={prenda} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {trazos.map((t, i) => <path key={i} d={t.d} stroke={`url(#${id}${t.tono})`} strokeWidth={t.grosor} />)}
      </g>
    </svg>
  );
}
