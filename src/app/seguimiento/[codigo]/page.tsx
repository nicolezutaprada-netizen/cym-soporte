// Detalle público de una orden (HU-13 / HU-14): se abre al escanear el QR
import MarcoPublico, { BotonVolver, botonSecCls, EstadoPublico, tarjetaCls } from "@/components/cym/marco-publico";
import { COTIZACION_TEXTO, ESTADO_PUNTO, ESTADO_TEXTO, fechaHora, numeroOrden, TIPO_TEXTO, WHATSAPP_TIENDA } from "@/lib/constantes";
import { fuenteTitulos } from "@/lib/fuentes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estado de mi equipo" };

// Etapas del proceso
const ETAPAS = ["INGRESADO", "EN_DIAGNOSTICO", "EN_REPARACION", "LISTO_ENTREGA", "ENTREGADO"];

type Props = { params: Promise<{ codigo: string }> };

export default async function SeguimientoDetallePage({ params }: Props) {
  const { codigo } = await params;

  // Solo datos que el cliente puede ver
  const orden = await prisma.orden.findUnique({
    where: { codigo: decodeURIComponent(codigo).toUpperCase() },
    include: {
      cliente: { select: { nombre: true } },
      items: true,
      // El cliente no ve los movimientos internos de fotos
      historial: {
        where: { NOT: [{ nota: { startsWith: "Se eliminó una foto" } }, { nota: { startsWith: "Se adjuntaron" } }] },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!orden) notFound();

  // "Enviado a servicio autorizado" cuenta como etapa de reparación
  const actual = ETAPAS.indexOf(orden.estado === "ENVIADO_AUTORIZADO" ? "EN_REPARACION" : orden.estado);
  const total = orden.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const mensaje = encodeURIComponent(`Hola, consulto por mi orden ${numeroOrden(orden.id)} (código ${orden.codigo}).`);

  return (
    <MarcoPublico logo={false} pie={false}>
      <div className="cym-e2 mx-auto max-w-3xl">
        {/* Ruta de navegación */}
        <div className="flex items-center gap-3">
          <BotonVolver href="/seguimiento" />
          <nav className="text-sm text-slate-400" aria-label="Ruta">
            <Link href="/seguimiento" className="hover:text-white">
              Consultar estado
            </Link>
            <span className="mx-2">/</span>
            <span className="font-mono text-white">{orden.codigo}</span>
          </nav>
        </div>

        {/* Encabezado de la orden */}
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className={`${fuenteTitulos.className} text-3xl font-bold tracking-tight text-white`}>
              {orden.equipo} {orden.marca} {orden.modelo ?? ""}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              <span className="font-mono">{numeroOrden(orden.id)}</span> · {TIPO_TEXTO[orden.tipo]} · Ingreso {fechaHora(orden.createdAt)}
            </p>
          </div>
          {orden.anulada ? (
            <EstadoPublico texto="Anulada" color="#EF4444" />
          ) : (
            <EstadoPublico texto={ESTADO_TEXTO[orden.estado]} color={ESTADO_PUNTO[orden.estado]} />
          )}
        </div>

        {/* Aviso de orden anulada */}
        {orden.anulada && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200">
            <p className="font-semibold text-red-100">Esta orden fue anulada</p>
            <p className="mt-1">Motivo: {orden.motivoAnulacion}. Si tienes dudas, escríbenos por WhatsApp.</p>
          </div>
        )}

        {/* Progreso */}
        <section className={`${tarjetaCls} mt-6 p-5 sm:p-6 ${orden.anulada ? "hidden" : ""}`}>
          <ol className="grid gap-0 md:grid-cols-5 md:gap-3">
            {ETAPAS.map((e, i) => {
              const hecho = i <= actual;
              const esActual = i === actual;
              return (
                <li key={e} className="flex gap-3 md:block">
                  {/* Celular: círculo + línea vertical */}
                  <div className="flex flex-col items-center md:hidden">
                    <span
                      className={`flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold ${hecho ? "border-[#E5323B] bg-[#E5323B] text-white" : "border-white/20 bg-transparent text-slate-500"}`}
                    >
                      {i + 1}
                    </span>
                    {i < ETAPAS.length - 1 && <span className={`w-px flex-1 ${i < actual ? "bg-[#E5323B]" : "bg-white/15"}`} style={{ minHeight: 18 }} />}
                  </div>
                  {/* Escritorio: barra horizontal */}
                  <div className={`hidden h-1 rounded-full md:block ${hecho ? "bg-[#E5323B]" : "bg-white/15"}`} />
                  <p className={`pb-4 text-sm md:mt-2.5 md:pb-0 md:text-xs ${esActual ? "font-semibold text-white" : hecho ? "text-slate-300" : "text-slate-500"}`}>
                    {ESTADO_TEXTO[e]}
                  </p>
                </li>
              );
            })}
          </ol>
          {orden.estado === "ENVIADO_AUTORIZADO" && (
            <p className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-300">
              Tu equipo fue enviado al servicio técnico autorizado de la marca.
            </p>
          )}
        </section>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* Detalle */}
          <section className={`${tarjetaCls} p-5`}>
            <h2 className="text-sm font-semibold text-white">Detalle del servicio</h2>
            <dl className="mt-3 divide-y divide-white/10 text-sm">
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-slate-400">Cliente</dt>
                <dd className="text-right text-white">{orden.cliente.nombre}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-slate-400">Falla reportada</dt>
                <dd className="text-right text-white">{orden.falla}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-slate-400">Cotización</dt>
                <dd className="text-right text-white">{COTIZACION_TEXTO[orden.estadoCotizacion]}</dd>
              </div>
            </dl>
            {orden.items.length > 0 && (
              <div className="mt-3 rounded-lg border border-white/10">
                {orden.items.map((i) => (
                  <div key={i.id} className="flex justify-between gap-3 border-b border-white/10 px-3 py-2 text-sm last:border-0">
                    <span className="text-slate-300">
                      {i.descripcion} ×{i.cantidad}
                    </span>
                    <span className="font-mono text-white tabular-nums">S/ {(i.cantidad * i.precio).toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between bg-white/5 px-3 py-2 text-sm font-semibold text-white">
                  <span>Total</span>
                  <span className="font-mono text-white tabular-nums">S/ {total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </section>

          {/* Historial */}
          <section className={`${tarjetaCls} p-5`}>
            <h2 className="text-sm font-semibold text-white">Historial</h2>
            <ol className="mt-4 space-y-4">
              {orden.historial.map((h) => (
                <li key={h.id} className="relative border-l border-white/15 pl-4">
                  <span className="absolute top-1.5 -left-[4px] size-[7px] rounded-full bg-[#FCA5A5]" />
                  <p className="text-xs text-slate-400">
                    <span className="font-medium text-white">{h.nota.startsWith("Orden anulada") ? "Anulada" : ESTADO_TEXTO[h.estadoNuevo]}</span> · {fechaHora(h.createdAt)}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-300">{h.nota}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm">
          <p className="text-slate-400">¿Tienes alguna consulta sobre tu equipo?</p>
          <a
            href={`https://wa.me/${WHATSAPP_TIENDA}?text=${mensaje}`}
            target="_blank"
            rel="noopener noreferrer"
            className={botonSecCls}
          >
            Contactar por WhatsApp
          </a>
        </div>
      </div>
    </MarcoPublico>
  );
}
