import Menu from "../componentes/Menu.jsx";
import { useState } from "react";
import BarraDemo from "../componentes/BarraDemo.jsx";
import Escena3D from "../componentes/Escena3D.jsx";
import Mapa from "../componentes/Mapa.jsx";
import { Opciones, proximosDias } from "../componentes/Opciones.jsx";

const CARTA = {
  "Tapas y raciones": [
    ["Bravas de la casa", "Salsa con pimentón y un poco de guerra", "5,50 €"],
    ["Croquetas de jamón", "Seis, cremosas", "8 €"],
    ["Tortilla jugosa", "Pincho, con o sin cebolla", "3,50 €"],
    ["Calamares", "Ración con limón y alioli", "12 €"],
  ],
  "Bocadillos y burgers": [
    ["Serranito", "Lomo, jamón, pimiento y tomate", "7 €"],
    ["Burger La Tasca", "Ternera, queso curado y cebolla pochada", "10,50 €"],
    ["Pepito de ternera", "Con pimientos fritos", "8,50 €"],
  ],
  "Cervezas y vinos": [
    ["Caña", "Bien tirada, con dos dedos de espuma", "1,80 €"],
    ["Tercio", "Muy frío", "2,80 €"],
    ["Vino de la casa", "Tinto o blanco, por copa", "2,70 €"],
  ],
  "Copas y cócteles": [
    ["Vermut preparado", "Con aceituna y naranja", "4,50 €"],
    ["Gin-tonic", "Con la ginebra que elijas", "8 €"],
    ["Mojito", "Hierbabuena fresca", "8 €"],
  ],
};

const DIAS = proximosDias(5, [1]);
const h2 = "font-taberna text-[clamp(3.2rem,8.5vw,8rem)] leading-[0.95] text-ambar";
const gigante = "font-taberna text-[clamp(3.4rem,8vw,8rem)] leading-[0.95] text-miel";
const boton = "inline-block rounded bg-ambar px-7 py-3 text-2xl font-bold text-carbon hover:bg-miel";

// Domingo = 0. La hora 26 son las 2 de la madrugada siguiente.
const HORARIO = { 0: [12, 17], 2: [12, 24], 3: [12, 24], 4: [12, 24], 5: [12, 26], 6: [12, 26] };
function abierto(ahora) {
  const h = ahora.getHours() + ahora.getMinutes() / 60;
  const hoy = HORARIO[ahora.getDay()];
  const ayer = HORARIO[(ahora.getDay() + 6) % 7];
  return Boolean((hoy && h >= hoy[0] && h < hoy[1]) || (ayer && h + 24 < ayer[1]));
}

const ESCENA = () => import("../tres/barra.js");
const PARADAS = [
  {
    id: "inicio", boton: "Inicio", p: 0, pista: "Pulsa el vaso para tirar la caña",
    contenido: (
      <div className="md:w-1/2">
        <h1 className={gigante}>Aquí se viene a quedarse</h1>
        <p className="mt-5 max-w-[30ch] text-2xl max-sm:hidden">Tapas, cañas bien tiradas y copas hasta que cerremos.</p>
        <p className="mt-3 text-2xl font-bold text-ambar"><Estado /></p>
        <a href="#carta" className={`${boton} mt-5`}>Ver la carta</a>
      </div>
    ),
  },
  {
    id: "cana", boton: "Caña", p: 0.34, pista: "Mantén pulsado para girar el vaso",
    contenido: (
      <div>
        <p className="font-taberna text-[clamp(6rem,21vw,20rem)] leading-[0.8] text-ambar"><span data-cuenta="24,3">3</span>°</p>
        <p className="mt-6 max-w-[22ch] text-3xl max-sm:text-2xl">Así sale la caña. Y con sus dos dedos de espuma.</p>
      </div>
    ),
  },
  {
    id: "burger", boton: "Burger", p: 0.8, pista: "Mantén pulsado para girarla",
    contenido: ({ ir, p }) => (
      <div className="md:w-[40vw]">
        <h2 className="font-taberna text-[clamp(2.2rem,7vw,7rem)] leading-[0.95] text-miel">Burger La Tasca</h2>
        <p className="mt-1 font-taberna text-[clamp(2rem,6vw,6rem)] leading-none text-ambar">10,50 €</p>
        <button type="button" onClick={() => ir("burger", p === 0.62 ? 0.8 : 0.62)} className={`${boton} mt-3 md:mt-6`}>{p === 0.62 ? "Volver a montarla" : "Ver qué lleva"}</button>
      </div>
    ),
  },
  {
    id: "mesa3d", boton: "Mesa", p: 1,
    contenido: (
      <div className="md:w-1/2">
        <h2 className={gigante}>Te falta la mesa</h2>
        <a href="#mesa" className={`${boton} mt-7`}>Reservar mesa</a>
      </div>
    ),
  },
];

function Estado() {
  return abierto(new Date()) ? "Abierto ahora" : "Ahora cerrado";
}

export default function DemoBar() {
  const [filtro, setFiltro] = useState("Todo");
  const grupos = Object.entries(CARTA).filter(([g]) => filtro === "Todo" || g === filtro);
  return (
    <div className="bg-carbon font-carta text-[1.375rem] leading-snug text-miel">
      <BarraDemo sector="bar" />
      <main>
        <Escena3D id="arriba" cargar={ESCENA} paradas={PARADAS} alto="h-[calc(100svh-3rem)]" barra="bg-carbon/85" botonActivo="bg-ambar text-carbon" poster={import.meta.env.BASE_URL + "escena-bar.webp"} fondo="#120c08">
          <header className="margen absolute inset-x-0 top-0 z-10 flex h-18 items-center justify-between">
            <a href="#arriba" className="py-2 font-taberna text-2xl text-ambar">La Tasca</a>
            <Menu className="font-bold" panel="bg-carbon" enlaces={[["#carta", "Carta"], ["#donde", "Dónde"], ["#mesa", "Reservar"]]} />
          </header>
        </Escena3D>

        <section className="margen grid items-center gap-6 bg-ambar py-12 text-carbon md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="font-taberna text-[clamp(2.8rem,7vw,6.5rem)] leading-none">Hoy, rabo de toro</h2>
            <p className="mt-3 max-w-[48ch] text-2xl">Guisado a fuego lento, con patatas fritas de verdad. Cuando se acaba, se acaba.</p>
          </div>
          <p className="font-taberna text-[clamp(4rem,10vw,9rem)] leading-none">14 €</p>
        </section>

        <section id="carta" className="margen aire bg-madera">
          <h2 className={h2}>La carta</h2>
          <div role="group" aria-label="Filtrar la carta" className="mt-8 flex flex-wrap gap-2">
            {["Todo", ...Object.keys(CARTA)].map((g) => (
              <button key={g} type="button" aria-pressed={g === filtro} onClick={() => setFiltro(g)} className={`rounded border-2 border-ambar px-4 py-2 font-bold ${g === filtro ? "bg-ambar text-carbon" : "text-ambar hover:bg-carbon"}`}>{g}</button>
            ))}
          </div>
          <div aria-live="polite" className={`mt-12 grid gap-x-16 gap-y-12 ${grupos.length > 1 ? "md:grid-cols-2" : "max-w-3xl"}`}>
            {grupos.map(([g, platos]) => (
              <div key={g}>
                <h3 className="text-3xl font-bold text-ambar">{g}</h3>
                <ul className="mt-3">
                  {platos.map(([a, d, p]) => (
                    <li key={a} className="flex justify-between gap-6 border-b border-miel/25 py-4">
                      <span><strong className="block text-2xl">{a}</strong>{d}</span>
                      <span className="text-2xl font-bold whitespace-nowrap">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10">¿Alguna alergia? Pregúntanos y te decimos qué lleva cada plato.</p>
        </section>

        <section id="mesa" className="margen aire grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className={h2}>Guárdate una mesa</h2>
            <p className="mt-5 max-w-[34ch] text-2xl">O pregúntanos lo que quieras: grupos, celebraciones, alergias.</p>
          </div>
          <Mesa />
        </section>

        <section id="donde" className="margen aire grid gap-12 bg-madera md:grid-cols-2 lg:gap-20">
          <div>
            <h2 className={h2}>Dónde estamos</h2>
            <p className="mt-6 text-2xl">Plaza de Ejemplo, 3<br />Con terraza a la sombra</p>
            <dl className="mt-6 max-w-md">
              {[["Martes a jueves", "12:00 a 00:00"], ["Viernes y sábado", "12:00 a 02:00"], ["Domingo", "12:00 a 17:00"], ["Lunes", "Cerrado"]].map(([a, b]) => (
                <div key={a} className="flex justify-between border-b border-miel/25 py-3"><dt>{a}</dt><dd className="font-bold">{b}</dd></div>
              ))}
            </dl>
          </div>
          <Mapa fondo="#16110d" calle="#4a3524" parque="#33361f" pin="#f4a62a" texto="En tu web, el mapa abre Google Maps con la ruta hasta la barra." />
        </section>
      </main>
    </div>
  );
}

function Mesa() {
  const [gente, setGente] = useState("2");
  const [dia, setDia] = useState(DIAS[0]);
  const [hora, setHora] = useState("14:00");
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const domingo = (d) => d.startsWith("dom");
  const horas = domingo(dia) ? ["13:00", "14:00", "15:00"] : ["14:00", "15:00", "21:00", "22:00"];
  const ficha = { base: "rounded border-2 border-ambar text-ambar hover:bg-madera", activa: "rounded border-2 border-ambar bg-ambar font-bold text-carbon" };
  const cambiarDia = (d) => { setDia(d); if (domingo(d) !== domingo(dia)) setHora("14:00"); };
  const reservar = (e) => {
    e.preventDefault();
    setMensaje(`Hola, soy ${nombre}. Quería mesa para ${gente} el ${dia} a las ${hora}. ¿Tenéis sitio?`);
  };

  return (
    <form className="grid gap-7" onSubmit={reservar}>
      <Opciones titulo="Cuántos sois" nombre="gente" opciones={["2", "3", "4", "5", "6", "7", "8"]} valor={gente} alElegir={setGente} {...ficha} />
      <Opciones titulo="Día" nombre="dia" opciones={DIAS} valor={dia} alElegir={cambiarDia} {...ficha} />
      <Opciones titulo="Hora" nombre="hora" opciones={horas} valor={hora} alElegir={setHora} {...ficha} />
      <label className="font-semibold">A nombre de
        <input required autoComplete="given-name" value={nombre} onChange={(e) => setNombre(e.target.value)} className="mt-2 block min-h-12 w-full rounded border-2 border-ambar bg-madera px-4 font-normal" />
      </label>
      <div className="flex flex-wrap gap-3">
        <button className="rounded bg-ambar px-7 py-3 text-2xl font-bold text-carbon hover:bg-miel">Reservar por WhatsApp</button>
        <button type="button" onClick={() => setMensaje("Hola, quería haceros una consulta: ")} className="rounded border-2 border-ambar px-7 py-2.5 text-2xl font-bold text-ambar hover:bg-madera">Solo una consulta</button>
      </div>
      <div role="status">
        {mensaje && (
          <div className="max-w-xl">
            <p className="rounded-2xl rounded-bl-sm bg-[#d5f5c8] px-5 py-4 text-[#16301a]">{mensaje}</p>
            <p className="mt-3">Es una simulación. En tu web se abriría WhatsApp con este mensaje ya escrito.</p>
          </div>
        )}
      </div>
    </form>
  );
}
