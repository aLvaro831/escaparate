import Menu from "../componentes/Menu.jsx";
import { useState } from "react";
import Escena3D from "../componentes/Escena3D.jsx";
import BarraDemo from "../componentes/BarraDemo.jsx";
import Mapa from "../componentes/Mapa.jsx";
import Melena from "../componentes/Melena.jsx";
import { Opciones, proximosDias } from "../componentes/Opciones.jsx";

const TONOS = {
  Castaño: [["#2b1a12", "#3d261a"], ["#452b1e", "#62402d"], ["#5f3e2b", "#8a6146"]],
  Balayage: [["#2e1d14", "#8a5f35"], ["#46301f", "#c79a5f"], ["#5a3e29", "#ecd2a0"]],
  Rubio: [["#8a6630", "#a88245"], ["#b08a4c", "#d3b274"], ["#cfae72", "#f0dcb0"]],
  Moreno: [["#12100f", "#1d1a1a"], ["#231e1d", "#352e2d"], ["#332b2a", "#574a47"]],
};

const SERVICIOS = {
  Corte: [["Corte y peinado", "26 €"], ["Corte corto", "17 €"], ["Flequillo", "6 €"], ["Infantil", "13 €"]],
  Color: [["Raíz", "29 €"], ["Color completo", "42 €"], ["Matiz", "18 €"], ["Baño de brillo", "22 €"]],
  "Mechas y balayage": [["Mechas", "desde 58 €"], ["Balayage", "desde 85 €"], ["Contorno de luz", "40 €"]],
  Tratamientos: [["Hidratación profunda", "22 €"], ["Reconstrucción", "35 €"], ["Alisado", "desde 95 €"]],
};

const TRABAJOS = [
  ["Balayage miel con ondas", { tonos: TONOS.Balayage, onda: 5, ancho: 64, semilla: 3 }],
  ["Bob recto castaño", { tonos: TONOS.Castaño, largo: 158, ancho: 56, semilla: 11 }],
  ["Rizo natural definido", { tonos: TONOS.Moreno, onda: 7, rizo: 5, largo: 190, ancho: 78, semilla: 5 }],
  ["Rubio liso pulido", { tonos: TONOS.Rubio, largo: 236, ancho: 52, semilla: 9 }],
];

const RESENAS = [
  ["Por fin me entendieron a la primera lo del flequillo.", "Marta"],
  ["Pedí cita un domingo por la noche desde el sofá.", "Lucía"],
  ["Sabía lo que iba a pagar antes de entrar.", "Carmen"],
];

const DIAS = proximosDias(5, [0, 1]);
const h2 = "font-editorial text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.98] tracking-tight";
const gigante = "font-editorial text-[clamp(3.2rem,7.6vw,7.5rem)] leading-[0.95] tracking-tight";
const boton = "inline-block rounded-full bg-salvia-osc px-8 py-4 font-semibold text-crema hover:bg-cacao";

// En móvil el pelo cuelga desde arriba, así que el texto va debajo
const ABAJO = "items-end pb-32 md:items-center md:pb-0";
const COLORES = [["Cobre", 0.64, "#cf7a34"], ["Balayage", 0.685, "#e3bd80"], ["Rubio", 0.755, "#f3dca8"], ["Moreno", 0.845, "#2c2320"]];

const PARADAS = [
  {
    id: "inicio", boton: "Inicio", p: 0, pista: "Pulsa las tijeras para cortar",
    contenido: (
      <div className="max-w-[40rem] md:w-1/2">
        <h1 className={gigante}>Tu pelo, en su mejor versión</h1>
        <p className="mt-5 max-w-[36ch] text-xl">Corte, color y cuidado, con tiempo para cada persona.</p>
        <a href="#cita" className={`${boton} mt-7`}>Pedir cita</a>
      </div>
    ),
  },
  {
    id: "corte", boton: "Corte", p: 0.64, clase: ABAJO, pista: "Pulsa el pelo para cambiar de color",
    contenido: (
      <div>
        <p className="font-editorial text-[clamp(5.5rem,17vw,16rem)] leading-[0.8]"><span data-cuenta="0,26">26</span> €</p>
        <p className="mt-5 text-2xl">Corte y peinado</p>
      </div>
    ),
  },
  {
    id: "color", boton: "Color", p: 0.685, clase: ABAJO, pista: "Mantén pulsado para mover la melena",
    contenido: ({ ir, p }) => (
      <div className="max-w-[34rem]">
        <h2 className="font-editorial text-[clamp(2.1rem,6.4vw,6.2rem)] leading-[0.95] tracking-tight">El color que tienes en la cabeza</h2>
        <div role="group" aria-label="Elige un color" className="mt-5 flex flex-wrap gap-2">
          {COLORES.map(([nombre, punto, tono]) => (
            <button key={nombre} type="button" aria-pressed={p === punto} onClick={() => ir("color", punto)} className={`flex min-h-11 items-center gap-2 rounded-full border-2 px-3.5 text-base font-semibold ${p === punto ? "border-cacao bg-white" : "border-cacao/25 hover:border-cacao"}`}>
              <span aria-hidden="true" className="size-5 rounded-full" style={{ background: tono }} />{nombre}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xl max-sm:hidden">Desde 29 €.</p>
      </div>
    ),
  },
  {
    id: "ondas", boton: "Ondas", p: 1, clase: ABAJO,
    contenido: (
      <div className="max-w-[34rem]">
        <h2 className={gigante}>¿Te vemos esta semana?</h2>
        <a href="#cita" className={`${boton} mt-6`}>Elegir día y hora</a>
      </div>
    ),
  },
];
const ESCENA = () => import("../tres/tijeras.js");

export default function DemoPeluqueria() {
  return (
    <div className="bg-crema font-limpia text-lg leading-relaxed text-cacao">
      <BarraDemo sector="peluqueria" />
      <main>
        <Escena3D id="arriba" cargar={ESCENA} paradas={PARADAS} alto="h-[calc(100svh-3rem)]" barra="bg-[#efe6d6]/90" botonActivo="bg-salvia-osc text-crema" poster={import.meta.env.BASE_URL + "escena-peluqueria.webp"} fondo="#efe6d6">
          <header className="margen absolute inset-x-0 top-0 z-10 flex h-18 bg-[#efe6d6] items-center justify-between">
            <a href="#arriba" className="py-2 font-editorial text-3xl">Atelier</a>
            <Menu className="text-base" panel="bg-[#efe6d6]" enlaces={[["#servicios", "Servicios"], ["#trabajos", "Trabajos"], ["#salon", "El salón"], ["#cita", "Pedir cita"]]} />
          </header>
        </Escena3D>

        <section id="servicios" className="margen aire bg-white">
          <h2 className={h2}>Servicios y precios</h2>
          <div className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {Object.entries(SERVICIOS).map(([grupo, lista]) => (
              <div key={grupo}>
                <h3 className="font-editorial text-4xl text-tierra">{grupo}</h3>
                <dl className="mt-4">
                  {lista.map(([a, b]) => <div key={a} className="flex justify-between gap-4 border-b border-lino py-3"><dt>{a}</dt><dd className="font-semibold whitespace-nowrap tabular-nums">{b}</dd></div>)}
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-8">Precios orientativos. En color y mechas, el precio final depende del largo y te lo decimos antes de empezar.</p>
        </section>

        <section id="trabajos" className="margen aire bg-lino">
          <h2 className={h2}>Salen así por la puerta</h2>
          <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {TRABAJOS.map(([nombre, melena], i) => (
              <li key={nombre}>
                <div className={`px-4 pt-8 ${i % 2 ? "bg-crema" : "bg-salvia"}`}><Melena {...melena} prenda={i % 2 ? "#8a5636" : "#465440"} className="w-full" titulo={nombre} /></div>
                <p className="mt-3">{nombre}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-base">En tu web, aquí irían las fotos reales de tus trabajos.</p>
        </section>

        <section className="margen aire bg-salvia-osc text-crema">
          <h2 className={h2}>Lo que cuentan las clientas</h2>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {RESENAS.map(([texto, quien]) => (
              <li key={quien}><blockquote className="font-editorial text-4xl leading-tight">«{texto}»</blockquote><p className="mt-4">{quien}</p></li>
            ))}
          </ul>
          <p className="mt-10 text-base">Reseñas inventadas para la demo. En tu web se ponen las reales.</p>
        </section>

        <section id="cita" className="margen aire grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className={h2}>Pide tu cita</h2>
            <p className="mt-5 max-w-[36ch]">Elige qué necesitas y cuándo te viene bien. Te confirmamos por WhatsApp.</p>
          </div>
          <Cita />
        </section>

        <section id="salon" className="margen aire grid gap-12 bg-white md:grid-cols-2 lg:gap-20">
          <div>
            <h2 className={h2}>El salón</h2>
            <p className="mt-6">Calle de Ejemplo, 12<br />Junto a la plaza</p>
            <dl className="mt-6 max-w-sm">
              {[["Martes a viernes", "10:00 a 20:00"], ["Sábado", "9:30 a 14:00"], ["Domingo y lunes", "Cerrado"]].map(([a, b]) => (
                <div key={a} className="flex justify-between border-b border-lino py-3"><dt>{a}</dt><dd className="font-semibold">{b}</dd></div>
              ))}
            </dl>
          </div>
          <Mapa fondo="#ebe2d1" calle="#ffffff" parque="#b9c4ac" pin="#8a5636" texto="En tu web, el mapa abre Google Maps con la ruta hasta tu puerta." />
        </section>
      </main>
    </div>
  );
}

function Cita() {
  const [servicio, setServicio] = useState("Corte y peinado");
  const [dia, setDia] = useState(DIAS[0]);
  const [tramo, setTramo] = useState("Mañana");
  const [nombre, setNombre] = useState("");
  const [hecha, setHecha] = useState(false);
  const sabado = (d) => d.startsWith("sáb");

  if (hecha) {
    return (
      <div role="status" className="self-start rounded-2xl bg-salvia p-8 sm:p-10">
        <p className="font-editorial text-4xl">Solicitud enviada, {nombre}</p>
        <dl className="mt-6">
          {[["Servicio", servicio], ["Día", dia], ["Tramo", tramo]].map(([a, b]) => <div key={a} className="flex justify-between gap-4 border-b border-salvia-osc/40 py-3"><dt>{a}</dt><dd className="font-semibold">{b}</dd></div>)}
        </dl>
        <p className="mt-6">Es una simulación. En tu web, esto te llegaría por WhatsApp y tú confirmas la hora exacta.</p>
        <button type="button" onClick={() => setHecha(false)} className="mt-6 rounded-full border border-cacao px-6 py-3 font-semibold hover:bg-crema">Cambiar la cita</button>
      </div>
    );
  }

  const ficha = { base: "rounded-full border border-salvia-osc hover:bg-lino", activa: "rounded-full border border-salvia-osc bg-salvia-osc text-crema" };
  return (
    <form className="grid gap-7" onSubmit={(e) => { e.preventDefault(); setHecha(true); }}>
      <label className="font-semibold">Servicio
        <select value={servicio} onChange={(e) => setServicio(e.target.value)} className="mt-2 block min-h-12 w-full rounded-lg border border-salvia-osc bg-white px-4 font-normal">
          {Object.entries(SERVICIOS).map(([g, l]) => <optgroup key={g} label={g}>{l.map(([s]) => <option key={s}>{s}</option>)}</optgroup>)}
        </select>
      </label>
      <Opciones titulo="Día" nombre="dia" opciones={DIAS} valor={dia} alElegir={(d) => { setDia(d); if (sabado(d)) setTramo("Mañana"); }} {...ficha} />
      <Opciones titulo="Tramo" nombre="tramo" opciones={sabado(dia) ? ["Mañana"] : ["Mañana", "Mediodía", "Tarde"]} valor={tramo} alElegir={setTramo} {...ficha} />
      <label className="font-semibold">Tu nombre
        <input required autoComplete="given-name" value={nombre} onChange={(e) => setNombre(e.target.value)} className="mt-2 block min-h-12 w-full rounded-lg border border-salvia-osc bg-white px-4 font-normal" />
      </label>
      <button className="justify-self-start rounded-full bg-salvia-osc px-8 py-4 font-semibold text-crema hover:bg-cacao">Solicitar cita</button>
    </form>
  );
}
