import { useState } from "react";
import { Enlace } from "../router.jsx";
import { MUESTRA } from "../config.js";
import WhatsApp from "./WhatsApp.jsx";

const SECTORES = { peluqueria: "Peluquería", bar: "Bar", otro: "Otro" };
const campo = "mt-2 block min-h-12 w-full rounded-lg bg-white px-4 text-tinta";

export default function Formulario() {
  const [datos, setDatos] = useState({
    negocio: "",
    sector: SECTORES[new URLSearchParams(location.search).get("sector")] ?? "Peluquería",
    telefono: "",
    pago: "Bizum",
  });
  const [estado, setEstado] = useState("");
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const mensaje = `Hola, quiero presupuesto para una web. Negocio: ${datos.negocio || "(sin nombre)"}. Sector: ${datos.sector}. Pago preferido: ${datos.pago}.`;

  async function enviar(e) {
    e.preventDefault();
    if (MUESTRA) return setEstado("muestra");
    const cuerpo = new URLSearchParams(new FormData(e.target));
    // El buzón de formularios solo existe cuando la web está publicada en Netlify
    if (["localhost", "127.0.0.1"].includes(location.hostname)) return setEstado("prueba");
    setEstado("enviando");
    try {
      const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: cuerpo });
      setEstado(r.ok ? "enviado" : "error");
    } catch {
      setEstado("error");
    }
  }

  return (
    <form name="presupuesto" onSubmit={enviar} className="grid gap-5">
      {MUESTRA && <p className="font-semibold">Esta es una versión de muestra: el formulario no envía nada.</p>}
      <input type="hidden" name="form-name" value="presupuesto" />
      <p hidden><label>No rellenes esto <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <label className="font-semibold">Nombre del negocio
        <input className={campo} name="negocio" required autoComplete="organization" value={datos.negocio} onChange={cambiar} />
      </label>
      <label className="font-semibold">Teléfono o WhatsApp
        <input className={campo} name="telefono" type="tel" required autoComplete="tel" pattern="[+0-9 ]{9,16}" title="Al menos 9 cifras" value={datos.telefono} onChange={cambiar} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">Sector
          <select className={campo} name="sector" value={datos.sector} onChange={cambiar}>
            {Object.values(SECTORES).map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="font-semibold">Cómo prefieres pagar
          <select className={campo} name="pago" value={datos.pago} onChange={cambiar}>
            <option>Bizum</option><option>Transferencia</option><option>Efectivo</option>
          </select>
        </label>
      </div>
      <p className="text-base">Usamos tu teléfono solo para darte el presupuesto. <Enlace a="/legal" className="inline-block py-2.5 underline underline-offset-4">Privacidad</Enlace></p>
      <div className="flex flex-wrap items-start gap-3">
        <button disabled={estado === "enviando"} className="rounded-lg bg-luz px-6 py-3.5 font-bold text-tinta hover:bg-white disabled:opacity-60">
          {estado === "enviando" ? "Enviando…" : "Pedir presupuesto"}
        </button>
        <WhatsApp texto={mensaje} className="rounded-lg border-2 border-white px-6 py-3 font-bold hover:bg-white hover:text-tinta">Escribir por WhatsApp</WhatsApp>
      </div>
      <p role="status" className="font-semibold">
        {estado === "enviado" && "Recibido. Te escribimos con el presupuesto."}
        {estado === "error" && "No se ha podido enviar. Escríbenos por WhatsApp y lo vemos igual."}
        {estado === "muestra" && "Formulario correcto. Es una muestra, así que no se ha enviado nada."}
        {estado === "prueba" && "Formulario correcto. Estás en modo prueba, así que no se ha enviado: funcionará al publicar en Netlify."}
      </p>
    </form>
  );
}
