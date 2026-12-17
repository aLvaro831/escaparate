// Grupo de botones para elegir una sola opción (día, hora, personas...)
export function Opciones({ titulo, nombre, opciones, valor, alElegir, base, activa }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <label key={o} className={`cursor-pointer px-4 py-2.5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${valor === o ? activa : base}`}>
            <input type="radio" className="sr-only" name={nombre} value={o} checked={valor === o} onChange={() => alElegir(o)} />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Próximos días de apertura. cerrados: 0 = domingo ... 6 = sábado
export function proximosDias(cantidad, cerrados) {
  const dias = [];
  const fecha = new Date();
  while (dias.length < cantidad) {
    fecha.setDate(fecha.getDate() + 1);
    if (!cerrados.includes(fecha.getDay())) {
      dias.push(fecha.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }));
    }
  }
  return dias;
}
