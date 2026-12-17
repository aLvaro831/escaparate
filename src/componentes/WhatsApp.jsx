import { useState } from "react";
import { ESTUDIO, MUESTRA } from "../config.js";

export const enlaceWhatsApp = (texto) => `https://wa.me/${ESTUDIO.whatsapp}?text=${encodeURIComponent(texto)}`;

export default function WhatsApp({ texto, className, children }) {
  const [falta, setFalta] = useState(false);
  if (ESTUDIO.whatsapp) {
    return <a className={className} href={enlaceWhatsApp(texto)} target="_blank" rel="noopener">{children}</a>;
  }
  return (
    <span className="inline-grid gap-2">
      <button type="button" className={className} onClick={() => setFalta(true)}>{children}</button>
      <span role="status">{falta && (MUESTRA ? "WhatsApp está desactivado en esta muestra." : "Falta poner el número de WhatsApp en src/config.js.")}</span>
    </span>
  );
}
