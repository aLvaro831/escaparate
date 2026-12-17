// ============================================================
//  TODO LO QUE TIENES QUE EDITAR ESTÁ AQUÍ
// ============================================================

// Versión de muestra de GitHub Pages (npm run build:pages): no envía formularios
export const MUESTRA = import.meta.env.MODE === "pages";

export const ESTUDIO = {
  nombre: "Escaparate",
  // Con prefijo y sin espacios ni signos: "34600000000"
  whatsapp: "",
  email: "",
  // Obligatorios en el aviso legal antes de publicar
  titular: "",
  nif: "",
  direccion: "",
};

// Son números: no pongas el símbolo €.
export const TARIFAS = [
  {
    nombre: "Esencial",
    precio: 350,
    para: "Para que te encuentren y te llamen.",
    incluye: [
      "Una página con tu carta o tus precios",
      "Horario, mapa y botón de WhatsApp",
      "Textos redactados por nosotros",
      "Alojamiento a tu nombre, configurado",
      "1 ronda de cambios antes de publicar",
    ],
  },
  {
    nombre: "Completa",
    precio: 550,
    para: "Para recibir citas o reservas desde la web, como en las demos.",
    incluye: [
      "Todo lo de Esencial",
      "Solicitud de cita o reserva de mesa",
      "Carta por categorías o galería de trabajos",
      "Diseño propio para tu local",
      "Ficha de Google Maps enlazada",
      "2 rondas de cambios antes de publicar",
    ],
  },
];

// Cambios después de entregar la web: se pagan solo si se piden
export const CAMBIO_SUELTO = 25;

// Lo que suele costar al año un dominio .es o .com
export const DOMINIO_ANUAL = 12;

export const euros = (n) =>
  n.toLocaleString("es-ES", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2, useGrouping: "always" }) + " €";
