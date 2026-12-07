// Componentes visuales reutilizables del sistema (modo claro y oscuro)
import { ESTADO_PUNTO, ESTADO_TEXTO } from "@/lib/constantes";
import { cn } from "@/utils/cn";
import Link from "next/link";
import { ReactNode } from "react";

// Clases comunes para inputs, selects y botones
export const inputCls =
  "w-full rounded-lg border border-card-border bg-card-background h-9 px-3 text-sm text-text-primary outline-none transition focus:border-[#E5323B] focus:ring-2 focus:ring-[#E5323B]/20";
export const labelCls = "mb-1.5 block text-xs font-medium text-text-secondary";
export const btnCls =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#E5323B] px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#C9252E] disabled:opacity-50";
export const btnSecCls =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-card-border bg-card-background px-3.5 text-sm font-medium text-text-primary shadow-sm transition hover:bg-background-gray-primary";

// Íconos de línea (trazos SVG)
const ICONOS: Record<string, string> = {
  panel: "M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z",
  ordenes: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 12h6M9 16h4",
  tecnicos: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  llave: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z",
  escudo: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7zM9 12l2 2 4-4",
  reloj: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  check: "M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3",
  mas: "M12 5v14M5 12h14",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5",
  qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 20h1M17 20h1M20 17h1",
  camara: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  dinero: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  historial: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2",
  transferir: "M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3",
  equipo: "M4 5h16v10H4zM2 19h20M9 15v4M15 15v4",
  alerta: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  usuario: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
};

export function Icono({ nombre, className = "size-5" }: { nombre: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICONOS[nombre] ?? ""} />
    </svg>
  );
}

// Tarjeta base con título e ícono opcionales
export function Tarjeta({
  titulo,
  icono,
  accion,
  children,
  className,
}: {
  titulo?: string;
  icono?: string;
  accion?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-card-border bg-card-background p-5",
        className,
      )}
    >
      {titulo && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            {icono && <Icono nombre={icono} className="size-4 text-text-tertiary" />}
            {titulo}
          </h2>
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

// Etiqueta de estado con punto de color
export function EstadoBadge({ estado }: { estado: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-card-border px-2 py-0.5 text-xs font-medium whitespace-nowrap text-text-secondary">
      <span className="size-1.5 rounded-full" style={{ background: ESTADO_PUNTO[estado] }} />
      {ESTADO_TEXTO[estado] ?? estado}
    </span>
  );
}

// Círculo con las iniciales de una persona (gris neutro)
export function Avatar({ nombre, tamano = "size-8" }: { nombre: string; tamano?: string }) {
  const iniciales = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-card-border bg-background-gray-primary text-[11px] font-semibold text-text-secondary",
        tamano,
      )}
    >
      {iniciales || "?"}
    </span>
  );
}

// Encabezado de cada página
export function Encabezado({
  titulo,
  subtitulo,
  accion,
  volver,
}: {
  titulo: string;
  subtitulo?: string;
  accion?: ReactNode;
  icono?: string;
  volver?: string; // si se indica, muestra la flecha para regresar
}) {
  return (
    <div className="cym-e1 flex flex-wrap items-end justify-between gap-4 px-4 pt-7 pb-5 lg:px-8">
      <div className="flex items-start gap-3">
        {volver && (
          <Link
            href={volver}
            aria-label="Volver"
            title="Volver"
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-card-border bg-card-background text-text-secondary transition hover:bg-background-gray-primary hover:text-text-primary"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
        )}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">{titulo}</h1>
          {subtitulo && <p className="mt-1 text-sm text-text-tertiary">{subtitulo}</p>}
        </div>
      </div>
      {accion}
    </div>
  );
}

export function Aviso({ tipo = "error", children }: { tipo?: "error" | "ok"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "mb-5 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm",
        tipo === "error"
          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
      )}
    >
      <Icono nombre={tipo === "error" ? "alerta" : "check"} className="size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
