// Componentes visuales reutilizables del sistema
import { ESTADO_COLOR, ESTADO_TEXTO } from "@/lib/constantes";
import { cn } from "@/utils/cn";
import { ReactNode } from "react";

// Clases comunes para inputs, selects y botones
export const inputCls =
  "w-full rounded-lg border border-card-border bg-card-background px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";
export const labelCls = "mb-1 block text-sm font-medium text-text-secondary";
export const btnCls =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50";
export const btnSecCls =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-card-border bg-card-background px-4 py-2 text-sm font-medium text-text-primary hover:bg-background-gray-primary";

export function Tarjeta({ titulo, children, className }: { titulo?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-card-border bg-card-background p-5", className)}>
      {titulo && <h2 className="mb-4 text-base font-semibold text-text-primary">{titulo}</h2>}
      {children}
    </section>
  );
}

export function EstadoBadge({ estado }: { estado: string }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", ESTADO_COLOR[estado])}>
      {ESTADO_TEXTO[estado] ?? estado}
    </span>
  );
}

export function Encabezado({ titulo, subtitulo, accion }: { titulo: string; subtitulo?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 px-4 pt-6 pb-4 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-sm text-text-tertiary">{subtitulo}</p>}
      </div>
      {accion}
    </div>
  );
}

export function Aviso({ tipo = "error", children }: { tipo?: "error" | "ok"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "mb-4 rounded-lg px-4 py-3 text-sm",
        tipo === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700",
      )}
    >
      {children}
    </div>
  );
}
