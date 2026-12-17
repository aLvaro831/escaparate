// Plano dibujado: no carga Google Maps ni sus cookies.
export default function Mapa({ fondo, calle, parque, pin, texto, className }) {
  return (
    <figure className={className}>
      <svg viewBox="0 0 400 240" className="block w-full rounded-lg" role="img" aria-label="Plano de ejemplo con la ubicación del local">
        <rect width="400" height="240" fill={fondo} />
        <path d="M250 0h110v78H262z" fill={parque} />
        <g stroke={calle} fill="none" strokeLinecap="round">
          <path strokeWidth="18" d="M-10 170 130 148 410 112" />
          <path strokeWidth="12" d="M92-10 118 148 106 250M236-10l26 136 18 124" />
          <path strokeWidth="7" d="M-10 72l112-12 145-14M124 206l150-12 136-20M180 54l10 84M340 122l14 128" />
        </g>
        <path d="M190 138c-22-26-30-36-30-50a30 30 0 0 1 60 0c0 14-8 24-30 50Z" fill={pin} />
        <circle cx="190" cy="88" r="11" fill={fondo} />
      </svg>
      <figcaption className="mt-3 text-base opacity-85">{texto}</figcaption>
    </figure>
  );
}
