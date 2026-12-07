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

// Colores de cada estado (modo claro y oscuro)
export const ESTADO_COLOR: Record<string, string> = {
  INGRESADO: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  EN_DIAGNOSTICO: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  EN_REPARACION: "bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300",
  ENVIADO_AUTORIZADO: "bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300",
  LISTO_ENTREGA: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  ENTREGADO: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
};

// Color del punto y de las barras por estado
export const ESTADO_PUNTO: Record<string, string> = {
  INGRESADO: "#94A3B8",
  EN_DIAGNOSTICO: "#F59E0B",
  EN_REPARACION: "#F97316",
  ENVIADO_AUTORIZADO: "#A855F7",
  LISTO_ENTREGA: "#3B82F6",
  ENTREGADO: "#10B981",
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

// Datos reales de la tienda (según la orden de servicio de CYM)
export const WHATSAPP_TIENDA = "51959378700";
export const DIRECCION_TIENDA = "Av. España 2642 - Trujillo";
// Tarifa mínima de diagnóstico (cotización rechazada o equipo sin solución)
export const TARIFA_DIAGNOSTICO = 30;
export const METODOS_PAGO = ["Efectivo", "Yape / Plin", "Tarjeta", "Transferencia"];
export const HORARIO_TIENDA = "Lun–Vie 9:30 a. m.–1:30 p. m. y 4:00–8:00 p. m. · Sáb 9:30 a. m.–1:30 p. m.";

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
