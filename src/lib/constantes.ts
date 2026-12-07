// Textos y colores de estados, tipos y causas

export const ESTADOS = [
  "INGRESADO",
  "EN_DIAGNOSTICO",
  "EN_REPARACION",
  "ENVIADO_AUTORIZADO",
  "LISTO_ENTREGA",
  "ENTREGADO",
] as const;

export type Estado = (typeof ESTADOS)[number];

export const ESTADO_TEXTO: Record<string, string> = {
  INGRESADO: "Ingresado",
  EN_DIAGNOSTICO: "En diagnóstico",
  EN_REPARACION: "En reparación",
  ENVIADO_AUTORIZADO: "Enviado a servicio autorizado",
  LISTO_ENTREGA: "Listo para entrega",
  ENTREGADO: "Entregado",
};

export const ESTADO_COLOR: Record<string, string> = {
  INGRESADO: "bg-gray-100 text-gray-700",
  EN_DIAGNOSTICO: "bg-amber-100 text-amber-700",
  EN_REPARACION: "bg-orange-100 text-orange-700",
  ENVIADO_AUTORIZADO: "bg-purple-100 text-purple-700",
  LISTO_ENTREGA: "bg-blue-100 text-blue-700",
  ENTREGADO: "bg-green-100 text-green-700",
};

export const TIPO_TEXTO: Record<string, string> = {
  SERVICIO: "Servicio técnico",
  GARANTIA: "Garantía (RMA)",
};

export const COTIZACION_TEXTO: Record<string, string> = {
  SIN_COTIZACION: "Sin cotización",
  PENDIENTE: "Pendiente de aprobación",
  ACEPTADA: "Aceptada",
  RECHAZADA: "Rechazada",
};

export const CAUSA_TEXTO: Record<string, string> = {
  MAL_USO: "Mal uso",
  SOFTWARE: "Problema de software / configuración",
  DEFECTO_FABRICA: "Defecto de fábrica",
};

export const WHATSAPP_TIENDA = "51987451241"; // Cambiar por el número real de la tienda

// Formatea fecha y hora en formato peruano
export function fechaHora(fecha: Date) {
  return new Date(fecha).toLocaleString("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Lima",
  });
}

// Número de orden con ceros a la izquierda: 7 -> #000007
export function numeroOrden(id: number) {
  return "#" + String(id).padStart(6, "0");
}
