import Menu from "../componentes/Menu.jsx";
import { useState } from "react";
import Comparador from "../componentes/Comparador.jsx";
import Formulario from "../componentes/Formulario.jsx";
import Escena3D from "../componentes/Escena3D.jsx";
import { CAMBIO_SUELTO, DOMINIO_ANUAL, ESTUDIO, TARIFAS, euros } from "../config.js";
import { Enlace } from "../router.jsx";

const titulo = "rotulo text-[clamp(2.4rem,6.4vw,5.75rem)] max-w-[17ch]";

const PASOS = [
  ["Nos cuentas cómo es tu local", "En persona, por teléfono o por WhatsApp. Lo que te resulte más cómodo."],
  ["Diseñamos tu web a medida", "Con tus horarios, tus precios o tu carta y tus fotos."],
  ["Creamos contigo tu cuenta", "En unos 5 minutos tienes tu alojamiento gratuito, a tu nombre. Si tienes dominio .es o .com, lo conectamos."],
  ["Te la entregamos lista", "Para ponerla en Google Maps, en Instagram y en tu WhatsApp."],
];

const PAGOS = [
  ["Transferencia", "A la cuenta que aparece en la factura."],
  ["Bizum", "Desde el móvil, en el momento."],
  ["Efectivo", "En mano, en tu propio local."],
];

const PREGUNTAS = [
  ["¿De verdad no tengo que pagar mantenimiento todos los meses?",
    "De verdad. Tu web se aloja en el plan gratuito de Netlify, que hoy cuesta 0 € al mes y no te cobra aunque te pases. Tiene un límite mensual de tráfico, y hacemos webs muy ligeras para que un negocio de barrio quede lejos de él. Si algún mes se superase, la web se pausaría hasta el mes siguiente o podrías pasar a un plan de pago. Es un servicio externo: puede cambiar sus condiciones o dejar de ofrecer el plan gratuito. Por eso te damos una copia de tu web, que se puede publicar en otro alojamiento."],
  ["¿Qué es lo único que tendría que renovar cada año?",
    `El dominio, que es tu dirección en internet, como tubar.es. Cuesta unos ${DOMINIO_ANUAL} € al año y lo pagas tú directamente, a tu nombre. Es recomendable, pero no obligatorio: sin él, tu web funciona con una dirección gratuita terminada en netlify.app.`],
  ["¿De quién es la web?",
    "Tuya al 100 %. Está en tu cuenta, con tu correo y tu contraseña. También te damos una copia de todos los archivos, para que otra persona pueda seguir con ella si algún día quieres."],
  ["¿Y si cambio un precio o un plato?",
    `Nos escribes y lo cambiamos por ${euros(CAMBIO_SUELTO)}. Puedes juntar varios cambios pequeños en uno. Si no cambias nada, no pagas nada.`],
  ["¿Cómo puedo pagar?",
    "Por transferencia, por Bizum o en efectivo. Siempre te damos factura."],
];

const grande = "rotulo text-[clamp(2.5rem,5.6vw,5.25rem)]";

const PARADAS = [
  {
    id: "calle", boton: "Entrada", p: 0,
    contenido: (
      <div className="max-w-[21rem] md:max-w-[min(41vw,38rem)]">
        <h1 className="rotulo text-[clamp(2rem,3.7vw,3.8rem)]">Tu bar o tu peluquería con web profesional: la pagas una vez y es tuya para siempre</h1>
        <p className="mt-5 hidden max-w-[44ch] text-xl sm:block">Quien busca en Google y no te encuentra acaba en otro sitio. Precio cerrado, sin cuota mensual de mantenimiento ni de servidor.</p>
        <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
          <a href="#demos" className="rounded-lg bg-luz px-3 py-3.5 font-bold text-tinta hover:bg-white max-sm:text-base sm:px-6">Ver las 2 demos</a>
          <a href="#contacto" className="rounded-lg border-2 border-white bg-[#070b24]/50 px-3 py-3 font-bold hover:bg-white hover:text-tinta max-sm:text-base sm:px-6">Pedir presupuesto</a>
        </div>
      </div>
    ),
  },
  {
    id: "peluqueria", boton: "Peluquería", p: 0.5, cara: 0, pista: "Mantén pulsado y gira el móvil",
    contenido: (
      <div className="max-w-[34rem] md:w-[44vw]">
        <h2 className={grande}>Citas con el salón cerrado</h2>
        <p className="mt-4 max-w-[34ch] text-xl max-sm:hidden">Tu clienta ve precios y pide hora un domingo por la noche.</p>
        <Enlace a="/demo/peluqueria" className="mt-5 inline-block rounded-full bg-crema px-7 py-3.5 font-bold text-cacao hover:bg-white">Abrir la demo de peluquería</Enlace>
      </div>
    ),
  },
  {
    id: "bar", boton: "Bar", p: 0.5, cara: 1, pista: "Mantén pulsado y gira el móvil",
    contenido: (
      <div className="max-w-[34rem] md:w-[44vw]">
        <h2 className={grande}>La carta, en su móvil al instante</h2>
        <p className="mt-4 max-w-[34ch] text-xl max-sm:hidden">Sin descargar un PDF. Y la mesa, reservada por WhatsApp.</p>
        <Enlace a="/demo/bar" className="mt-5 inline-block rounded bg-ambar px-7 py-3.5 font-bold text-carbon hover:bg-miel">Abrir la demo de bar</Enlace>
      </div>
    ),
  },
  {
    id: "precio", boton: "Precio", p: 0.7, clase: "items-start justify-center pt-28 text-center md:items-center md:pt-0 md:pb-24",
    contenido: (
      <div className="[text-shadow:0_4px_50px_#070b24]">
        <p className="rotulo text-[clamp(6.5rem,22vw,20rem)] leading-[0.85]! tabular-nums"><span data-cuenta={`0,${TARIFAS[0].precio}`}>{TARIFAS[0].precio}</span> €</p>
        <p className="mt-4 text-[clamp(1.4rem,3vw,2.5rem)] font-bold">Una vez. Y cero euros al mes de alojamiento.</p>
        <a href="#tarifas" className="mt-6 inline-block rounded-lg bg-luz px-6 py-3.5 font-bold text-tinta [text-shadow:none] hover:bg-white">Ver qué incluye</a>
      </div>
    ),
  },
];

const ESCENA = () => import("../tres/local.js");

export default function Inicio() {
  return (
    <div className="text-lg leading-relaxed">
      <div className="text-white">
        <Escena3D id="inicio" cargar={ESCENA} paradas={PARADAS} punto={{ texto: "Pulsa para abrir", a: "peluqueria" }} barra="bg-[#070b24]/85 text-white" botonActivo="bg-luz text-tinta" poster={import.meta.env.BASE_URL + "escena-local.webp"} fondo="#070b24">
          <header className="margen absolute inset-x-0 top-0 z-10 flex h-18 items-center justify-between">
            <a href="#inicio" className="py-2 text-xl font-black tracking-tight [font-stretch:125%]">{ESTUDIO.nombre}</a>
            <Menu className="text-base font-semibold" panel="bg-[#070b24]" enlaces={[["#demos", "Demos"], ["#tarifas", "Tarifas"], ["#preguntas", "Preguntas"], ["#contacto", "Contacto"]]} />
          </header>
        </Escena3D>
      </div>

      <main>
        <section id="comparativa" className="margen aire bg-[#070b24] text-white">
          <h2 className={titulo}>Una cuota no se acaba nunca. Un precio cerrado, sí.</h2>
          <p className="mt-6 mb-14 max-w-[50ch] text-xl">Hay agencias que cobran entre 30 y 60 € al mes mientras tengas la web. Mueve los controles y compara.</p>
          <Comparador />
          <div className="mt-12 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla comparativa">
            <table className="w-full min-w-[34rem] border-collapse text-left">
              <thead><tr className="border-b-2 border-white [&>*]:py-3 [&>*]:pr-6"><td /><th scope="col">Agencia con cuota</th><th scope="col" className="text-luz">Con nosotros</th></tr></thead>
              <tbody className="[&_td:last-child]:font-semibold [&_th]:font-semibold [&_tr]:border-b [&_tr]:border-white/20 [&_tr>*]:py-3.5 [&_tr>*]:pr-6 [&_tr>*]:align-top">
                <tr><th scope="row">Qué pagas</th><td>De 30 a 60 € cada mes</td><td>Un precio cerrado, una vez</td></tr>
                <tr><th scope="row">Alojamiento</th><td>Dentro de la cuota</td><td>0 € al mes, en tu cuenta gratuita</td></tr>
                <tr><th scope="row">Si dejas de pagar</th><td>Puedes quedarte sin web</td><td>No hay cuota que dejar de pagar</td></tr>
                <tr><th scope="row">Gasto anual</th><td>De 360 a 720 €</td><td>Solo tu dominio, de 10 a 15 €</td></tr>
                <tr><th scope="row">Permanencia</th><td>Depende del contrato</td><td>Ninguna</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="demos" className="scroll-mt-0!">
          <h2 className="sr-only">Las dos demos</h2>
          <TarjetaPeluqueria />
          <TarjetaBar />
        </section>

        <section id="pasos" className="margen aire bg-luz">
          <h2 className={titulo}>Cómo trabajamos</h2>
          <ol className="mt-16">
            {PASOS.map(([nombre, texto], i) => (
              <li key={nombre} className="grid items-baseline gap-x-10 gap-y-2 border-t-4 border-tinta py-8 md:grid-cols-[7rem_1.3fr_1fr]">
                <span aria-hidden="true" className="rotulo text-7xl text-fachada">{i + 1}</span>
                <h3 className="rotulo text-[clamp(1.75rem,3.6vw,3.25rem)]">{nombre}</h3>
                <p className="max-w-[40ch] text-xl">{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="tarifas" className="margen aire">
          <h2 className={titulo}>Lo que ves es lo que pagas</h2>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {TARIFAS.map((t, i) => (
              <article key={t.nombre} className={`flex flex-col rounded-2xl p-7 sm:p-10 ${i ? "bg-tinta text-white" : "bg-white"}`}>
                <h3 className="rotulo text-2xl">{t.nombre}</h3>
                <p className="mt-2">{t.para}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-3"><span className="rotulo text-[clamp(4.5rem,9vw,8.5rem)] leading-none!">{euros(t.precio)}</span> pago único</p>
                <ul className="mt-7 mb-9 grid gap-2.5">
                  {t.incluye.map((x) => <li key={x} className="grid grid-cols-[1.75rem_1fr]"><span aria-hidden="true" className="font-bold">✓</span>{x}</li>)}
                </ul>
                <a href="#contacto" className={`mt-auto self-start rounded-lg px-6 py-3.5 font-bold ${i ? "bg-luz text-tinta hover:bg-white" : "bg-tinta text-white hover:bg-fachada"}`}>Pedir la {t.nombre}</a>
              </article>
            ))}
          </div>
          <h3 className="rotulo mt-16 text-2xl">Paga como te venga mejor, siempre con factura</h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {PAGOS.map(([nombre, texto]) => (
              <li key={nombre} className="rounded-xl border-2 border-fachada p-5"><strong className="rotulo block text-xl text-fachada">{nombre}</strong><span className="mt-1 block">{texto}</span></li>
            ))}
          </ul>
        </section>

        <section id="preguntas" className="margen aire grid gap-10 bg-white lg:grid-cols-[1fr_1.7fr]">
          <h2 className={titulo}>Preguntas que nos haría cualquiera</h2>
          <div>
            {PREGUNTAS.map(([p, r], i) => (
              <details key={p} open={i === 0} className="group border-b border-[#c9cfe2] py-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-start py-2 justify-between gap-6 text-xl font-bold [&::-webkit-details-marker]:hidden">
                  {p}<span aria-hidden="true" className="text-2xl leading-none text-fachada group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[62ch]">{r}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contacto" className="margen aire grid gap-12 bg-fachada text-white lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className={titulo}>Dinos qué negocio tienes y te damos precio</h2>
            <p className="mt-5 max-w-[42ch]">Sin compromiso. Si creemos que una web no te va a servir, también te lo diremos.</p>
          </div>
          <Formulario />
        </section>
      </main>

      <footer className="margen flex flex-wrap justify-between gap-4 bg-noche py-8 text-base text-white">
        <p>{ESTUDIO.nombre}. Webs para bares y peluquerías.</p>
        <Enlace a="/legal" className="-my-2.5 py-2.5 underline underline-offset-4">Aviso legal y privacidad</Enlace>
      </footer>
    </div>
  );
}

function TarjetaPeluqueria() {
  const [hora, setHora] = useState("11:30");
  return (
    <article className="relative isolate overflow-hidden bg-[#efe6d6] font-limpia text-cacao">
      <img src={import.meta.env.BASE_URL + "escena-peluqueria.webp"} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-right opacity-30 md:opacity-100" />
      <div className="margen flex min-h-svh flex-col justify-center py-20 md:w-1/2 md:max-w-[46rem]">
      <h3 className="font-editorial text-[clamp(4.5rem,11vw,10rem)] leading-[0.9]">Atelier</h3>
      <p className="mt-2">Peluquería y estudio capilar</p>
      <div role="group" aria-label="Prueba a elegir hora" className="my-8 rounded-xl bg-white p-5">
        <p className="font-semibold">Corte y peinado, mañana</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {["10:00", "11:30", "13:00", "17:00"].map((h) => (
            <button key={h} type="button" aria-pressed={h === hora} onClick={() => setHora(h)} className={`rounded-full border border-salvia-osc px-4 py-2 ${h === hora ? "bg-salvia-osc text-crema" : "hover:bg-salvia"}`}>{h}</button>
          ))}
        </div>
        <p className="mt-4" aria-live="polite">Tu cita quedaría a las <strong>{hora}</strong>.</p>
      </div>
      <p className="mb-8">Para recibir reservas también con el local cerrado: la clienta ve los precios, elige cuándo y te llega la solicitud por WhatsApp.</p>
      <Enlace a="/demo/peluqueria" className="self-start rounded-full bg-salvia-osc px-7 py-3.5 font-semibold text-crema hover:bg-cacao">Abrir la demo de peluquería</Enlace>
      </div>
    </article>
  );
}

const MINICARTA = {
  Tapas: [["Bravas de la casa", "5,50 €"], ["Croquetas de jamón", "8 €"]],
  Cervezas: [["Caña", "1,80 €"], ["Tercio", "2,80 €"]],
  Copas: [["Gin-tonic", "8 €"], ["Vermut preparado", "4,50 €"]],
};

function TarjetaBar() {
  const [tipo, setTipo] = useState("Tapas");
  return (
    <article className="relative isolate overflow-hidden bg-[#120c08] font-carta text-2xl text-miel">
      <img src={import.meta.env.BASE_URL + "tarjeta-bar.webp"} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-right opacity-30 md:opacity-100" />
      <div className="margen flex min-h-svh flex-col justify-center py-20 md:w-1/2 md:max-w-[46rem]">
      <h3 className="font-taberna text-[clamp(4rem,9vw,8.5rem)] leading-[0.9] text-ambar">La Tasca</h3>
      <p className="mt-2">Bar y copas</p>
      <div className="my-8 rounded-xl bg-madera p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Prueba a filtrar la carta">
          {Object.keys(MINICARTA).map((c) => (
            <button key={c} type="button" aria-pressed={c === tipo} onClick={() => setTipo(c)} className={`rounded border-2 border-ambar px-4 py-1.5 font-bold ${c === tipo ? "bg-ambar text-carbon" : "text-ambar hover:bg-carbon"}`}>{c}</button>
          ))}
        </div>
        <ul className="mt-4" aria-live="polite">
          {MINICARTA[tipo].map(([a, b]) => <li key={a} className="flex justify-between border-b border-miel/25 py-2"><span>{a}</span><span>{b}</span></li>)}
        </ul>
      </div>
      <p className="mb-8">La carta al instante en el móvil, sin descargar un PDF. Y la mesa, el mapa y tu WhatsApp, a un toque.</p>
      <Enlace a="/demo/bar" className="self-start rounded bg-ambar px-7 py-3 font-bold text-carbon hover:bg-miel">Abrir la demo de bar</Enlace>
      </div>
    </article>
  );
}
