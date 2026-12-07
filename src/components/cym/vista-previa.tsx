// Ilustraciones del sistema para el lado derecho del login y del seguimiento
import { ReactNode } from "react";

// Ícono de check verde
function Check({ size = 18 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white" style={{ width: size, height: size }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

// Etiqueta pequeña con check
function Chip({ texto, color = "emerald" }: { texto: string; color?: "emerald" | "amber" | "indigo" }) {
  const estilos = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    indigo: "border-red-200 bg-red-50 text-red-700",
  };
  return <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${estilos[color]}`}>{texto}</span>;
}

// Fila del detalle con ícono, título y estado
function Fila({ icono, titulo, detalle, chip }: { icono: string; titulo: string; detalle: string; chip: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-t border-slate-100 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#E5323B]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={icono} />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{titulo}</p>
        <p className="text-[11px] text-slate-500">{detalle}</p>
      </div>
      {chip}
    </div>
  );
}

// Panel con degradado que envuelve cada ilustración
function Panel({ children, pie }: { children: ReactNode; pie: string[] }) {
  return (
    <div aria-hidden="true" className="select-none">
      <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#E5323B]/35 via-[#E5323B]/15 to-sky-400/10 p-4 shadow-[0_40px_100px_-30px_rgba(0,0,0,.8)] sm:p-7">
        <div className="relative rounded-[20px] bg-white/[.07] p-4 ring-1 ring-white/10 sm:p-6">{children}</div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
        {pie.map((p) => (
          <span key={p} className="inline-flex items-center gap-2">
            <Check size={16} /> {p}
          </span>
        ))}
      </div>
    </div>
  );
}

const ICONOS = {
  lupa: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5",
  dinero: "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 10v.01M18 14v.01",
  camara: "M4 8h3l2-3h6l2 3h3v11H4zM12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
};

// Lista de estados (columna izquierda del taller)
const ESTADOS = [
  { texto: "Ingresado", color: "#94A3B8" },
  { texto: "Diagnóstico", color: "#F59E0B" },
  { texto: "Reparación", color: "#F97316", activo: true },
  { texto: "Listo", color: "#3B82F6" },
  { texto: "Entregado", color: "#10B981" },
];

// Vista del taller: lo que ve el personal
export function VistaTaller() {
  return (
    <Panel pie={["Garantías RMA", "Comprobante con QR", "Fotos de evidencia"]}>
      <div className="grid gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
        {/* Columna izquierda */}
        <div className="hidden flex-col gap-4 pt-10 sm:flex">
          <div className="cym-mecer rounded-2xl bg-white p-3 shadow-lg">
            {ESTADOS.map((e) => (
              <p
                key={e.texto}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-slate-700 ${e.activo ? "bg-red-50" : ""}`}
              >
                <span className="size-2 rounded-full" style={{ background: e.color }} />
                {e.texto}
              </p>
            ))}
          </div>
          <div className="cym-mecer flex items-center gap-2.5 rounded-2xl bg-white p-3 shadow-lg" style={{ animationDelay: "-3s" }}>
            <span className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">LP</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-slate-900">L. Pérez</p>
              <p className="text-[10px] text-slate-500">Técnico</p>
            </div>
            <Check size={16} />
          </div>
        </div>

        {/* Tarjeta principal */}
        <div className="relative">
          <div className="cym-mecer absolute -top-3 -right-2 z-10 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:flex" style={{ animationDelay: "-1.5s" }}>
            <span className="text-[11px] font-semibold text-slate-900">Cliente notificado</span>
            <Check size={16} />
          </div>

          <div className="rounded-2xl bg-white px-5 pt-5 pb-2 shadow-xl">
            <div className="flex items-center gap-3 pb-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5h16v10H4zM2 19h20" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-slate-900">Laptop Lenovo</p>
                <p className="truncate text-xs text-slate-500">
                  <span className="font-mono">CYM-A1B2C3</span> · M. Quispe
                </p>
              </div>
            </div>
            <Fila icono={ICONOS.lupa} titulo="Diagnóstico" detalle="Disco dañado" chip={<Chip texto="Completado" />} />
            <Fila icono={ICONOS.dinero} titulo="Cotización" detalle="S/ 180.00" chip={<Chip texto="Aceptada" />} />
            <Fila icono={ICONOS.camara} titulo="Fotos" detalle="3 de recepción" chip={<Chip texto="Listas" color="indigo" />} />
          </div>

          {/* Botón con cursor */}
          <div className="relative -mt-4 flex justify-end pr-3">
            <span className="rounded-xl bg-[#E5323B] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_-8px_rgba(229,50,59,.9)]">
              Marcar listo
            </span>
            <svg className="absolute -right-1 -bottom-5" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 3l14 7-6 2-2 6z" fill="#0F172A" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </Panel>
  );
}

// Patrón de QR decorativo (no es un QR real)
function QrDecorativo() {
  const n = 11;
  const esquina = (x: number, y: number) => {
    const enCaja = (cx: number, cy: number) => x >= cx && x < cx + 3 && y >= cy && y < cy + 3;
    return enCaja(0, 0) || enCaja(n - 3, 0) || enCaja(0, n - 3);
  };
  const celdas: ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const lleno = esquina(x, y) || ((x > 3 || y > 3) && (x * 7 + y * 13 + x * y) % 3 === 0);
      if (lleno) celdas.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-20" fill="#0F172A" shapeRendering="crispEdges">
      {celdas}
    </svg>
  );
}

// Vista del cliente: lo que ve al consultar su equipo
export function VistaCliente() {
  const pasos = ["Ingresado", "Diagnóstico", "Reparación", "Listo", "Entregado"];
  return (
    <Panel pie={["Sin crear cuenta", "Actualizado en tiempo real"]}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
        <div className="min-w-0 rounded-2xl bg-white p-5 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-slate-900">Laptop Lenovo</p>
              <p className="truncate font-mono text-xs text-slate-500">CYM-A1B2C3</p>
            </div>
            <Chip texto="En reparación" color="amber" />
          </div>

          {/* Progreso */}
          <div className="mt-5 grid grid-cols-5 gap-1.5">
            {pasos.map((p, i) => (
              <div key={p} className={`h-1.5 rounded-full ${i <= 2 ? "bg-[#E5323B]" : "bg-slate-200"}`} />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Paso 3 de 5 · <span className="font-semibold text-slate-900">{pasos[2]}</span>
          </p>

          {/* Historial */}
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            {[
              { t: "Reparación", n: "Cambio de disco SSD en proceso", h: "Hoy, 10:20" },
              { t: "Cotización", n: "Aceptada por el cliente · S/ 180.00", h: "Ayer, 16:05" },
              { t: "Diagnóstico", n: "Disco con sectores dañados", h: "Ayer, 11:40" },
            ].map((h, i) => (
              <div key={h.t} className="flex gap-3">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${i === 0 ? "bg-[#E5323B]" : "bg-slate-300"}`} />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-900">{h.t}</span> · {h.h}
                  </p>
                  <p className="truncate text-xs text-slate-600">{h.n}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tarjetas laterales */}
        <div className="hidden flex-col gap-4 pt-8 sm:flex">
          <div className="cym-mecer rounded-2xl bg-white p-3 text-center shadow-lg">
            <div className="flex justify-center">
              <QrDecorativo />
            </div>
            <p className="mt-2 text-[10px] font-medium text-slate-600">Escanea tu comprobante</p>
          </div>
          <div className="cym-mecer flex items-center gap-2 rounded-2xl bg-white p-3 shadow-lg" style={{ animationDelay: "-3s" }}>
            <span className="flex size-8 items-center justify-center rounded-full bg-emerald-500 text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z" />
              </svg>
            </span>
            <p className="text-[10px] leading-tight font-medium text-slate-700">¿Consultas? Escríbenos</p>
          </div>
        </div>
      </div>
    </Panel>
  );
}
