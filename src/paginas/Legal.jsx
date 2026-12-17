import { ESTUDIO, MUESTRA } from "../config.js";
import { Enlace } from "../router.jsx";

// Solo salen los datos rellenados en src/config.js. Faltan NIF y dirección: complétalos antes de vender.
const DATOS = [["Titular", ESTUDIO.titular], ["NIF", ESTUDIO.nif], ["Dirección", ESTUDIO.direccion], ["Correo", ESTUDIO.email]].filter(([, valor]) => valor);

// Texto base. Complétalo en src/config.js y haz que lo revise un profesional antes de publicar.
export default function Legal() {
  return (
    <main className="margen aire mx-auto max-w-[52rem] text-lg leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold">
      <Enlace a="/" className="inline-block py-2 font-semibold underline underline-offset-4">Volver al inicio</Enlace>
      <h1 className="rotulo mt-8 text-4xl sm:text-5xl">Aviso legal y privacidad</h1>
      {MUESTRA && <p className="mt-6 font-semibold">Esta es una versión de muestra: no recoge ni envía datos. El texto siguiente es el de la web real.</p>}
      <h2>Quién está detrás</h2>
      {DATOS.map(([nombre, valor]) => <p key={nombre}>{nombre}: {valor}</p>)}
      <h2>Qué datos pedimos</h2>
      <p>En el formulario: nombre del negocio, sector, teléfono y forma de pago preferida. Los usamos solo para preparar tu presupuesto y hablar contigo, porque tú nos lo pides. No los vendemos ni te apuntamos a publicidad.</p>
      <h2>Dónde se guardan</h2>
      <p>El formulario y la web funcionan con Netlify, una empresa de Estados Unidos que trata los datos por encargo nuestro. Si nos escribes por WhatsApp, también se aplican sus condiciones.</p>
      <h2>Cuánto tiempo</h2>
      <p>Hasta cerrar el presupuesto. Si contratas, conservamos los datos de facturación el tiempo que exige la ley.</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedir ver, corregir o borrar tus datos, limitar u oponerte a su uso y llevártelos, escribiendo al correo de arriba. Si crees que no lo hemos hecho bien, puedes reclamar ante la Agencia Española de Protección de Datos.</p>
      <h2>Cookies</h2>
      <p>Nuestro código no usa cookies de publicidad ni de análisis.</p>
    </main>
  );
}
