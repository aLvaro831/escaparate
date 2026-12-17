import { useState } from "react";
import { DOMINIO_ANUAL, TARIFAS, euros } from "../config.js";

function Control({ etiqueta, valor, texto, ...rango }) {
  return (
    <label className="grid gap-2">
      <span className="flex justify-between gap-4"><span>{etiqueta}</span><strong className="whitespace-nowrap tabular-nums">{texto}</strong></span>
      <input type="range" value={valor} className="h-11 w-full cursor-pointer accent-luz" {...rango} />
    </label>
  );
}

function Barra({ nombre, total, maximo, color }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-semibold">{nombre}</span>
        <span className="rotulo text-4xl whitespace-nowrap tabular-nums sm:text-7xl">{euros(total)}</span>
      </div>
      <div className="mt-3 h-16 rounded bg-white/10">
        <div className={`h-full rounded transition-[width] duration-300 motion-reduce:transition-none ${color}`} style={{ width: `${(total / maximo) * 100}%` }} />
      </div>
    </div>
  );
}

export default function Comparador() {
  const [cuota, setCuota] = useState(45);
  const [anios, setAnios] = useState(3);
  const [tarifa, setTarifa] = useState(0);
  const agencia = cuota * 12 * anios;
  const nuestro = TARIFAS[tarifa].precio + DOMINIO_ANUAL * anios;
  const ahorro = agencia - nuestro;
  const plazo = anios === 1 ? "un año" : `${anios} años`;

  return (
    <div className="grid gap-10 border-y-2 border-white/25 py-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
      <div className="grid content-start gap-7">
        <Control etiqueta="Cuota mensual de la agencia" texto={`${cuota} €/mes`} valor={cuota} min="30" max="60" step="5" onChange={(e) => setCuota(+e.target.value)} />
        <Control etiqueta="Tiempo con la web" texto={plazo} valor={anios} min="1" max="5" step="1" onChange={(e) => setAnios(+e.target.value)} />
        <label className="grid gap-2">Nuestra web
          <select value={tarifa} onChange={(e) => setTarifa(+e.target.value)} className="min-h-12 rounded-lg border border-white bg-[#070b24] px-3">
            {TARIFAS.map((t, i) => <option key={t.nombre} value={i}>{t.nombre}, {euros(t.precio)}</option>)}
          </select>
        </label>
      </div>
      <div className="grid content-start gap-7">
        <Barra nombre="Agencia con cuota" total={agencia} maximo={Math.max(agencia, nuestro)} color="bg-[#5b6aa8]" />
        <Barra nombre="Con nosotros" total={nuestro} maximo={Math.max(agencia, nuestro)} color="bg-luz" />
        <p aria-live="polite" className="text-2xl">
          {ahorro > 0
            ? <>En {plazo} te ahorras <strong>{euros(ahorro)}</strong>.</>
            : <>En {plazo} pagas {euros(-ahorro)} más con nosotros. El ahorro llega después, cuando la agencia sigue cobrando y nosotros no.</>}
        </p>
        <p className="text-base text-white/80">Nuestro total suma el precio cerrado y {euros(DOMINIO_ANUAL)} al año de dominio. La cuota de la agencia es un ejemplo: pon la que te hayan ofrecido.</p>
      </div>
    </div>
  );
}
