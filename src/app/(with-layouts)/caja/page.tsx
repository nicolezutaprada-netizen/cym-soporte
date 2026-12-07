// Caja: cobra la liquidación de las órdenes listas y entrega el equipo
import BotonConfirmar from "@/components/cym/boton-confirmar";
import { Aviso, EstadoBadge, Encabezado, inputCls, Tarjeta } from "@/components/cym/ui";
import { cobrarYEntregar } from "@/lib/acciones";
import { requerirAdmin } from "@/lib/auth";
import { fechaHora, METODOS_PAGO, numeroOrden, TARIFA_DIAGNOSTICO, TIPO_TEXTO } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Caja" };

type Props = { searchParams: Promise<{ cobrado?: string }> };

// Monto sugerido según las reglas de cobro del taller
function montoSugerido(o: { tipo: string; estadoCotizacion: string; items: { cantidad: number; precio: number }[] }) {
  const total = o.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  if (o.estadoCotizacion === "ACEPTADA") return { monto: total, regla: "Servicios y repuestos aprobados (diagnóstico exonerado)" };
  if (o.tipo === "GARANTIA") return { monto: 0, regla: "Garantía válida: sin costo" };
  if (o.estadoCotizacion === "RECHAZADA") return { monto: TARIFA_DIAGNOSTICO, regla: "Cotización rechazada: tarifa mínima de diagnóstico" };
  return { monto: TARIFA_DIAGNOSTICO, regla: "Sin solución / sin cotización: tarifa mínima de diagnóstico" };
}

export default async function CajaPage({ searchParams }: Props) {
  await requerirAdmin();
  const { cobrado } = await searchParams;

  // Inicio del día en hora de Lima (UTC-5, sin horario de verano)
  const LIMA = 5 * 60 * 60 * 1000;
  const hoy = new Date(Date.now() - LIMA);
  hoy.setUTCHours(0, 0, 0, 0);
  hoy.setTime(hoy.getTime() + LIMA);

  const [porCobrar, cobradasHoy] = await Promise.all([
    prisma.orden.findMany({
      where: { estado: "LISTO_ENTREGA", anulada: false },
      include: { cliente: true, items: true },
      orderBy: { updatedAt: "asc" },
    }),
    prisma.orden.findMany({
      where: { estado: "ENTREGADO", anulada: false, montoCobrado: { not: null }, entregadoAt: { gte: hoy } },
      include: { cliente: true },
      orderBy: { entregadoAt: "desc" },
    }),
  ]);

  const totalHoy = cobradasHoy.reduce((s, o) => s + (o.montoCobrado ?? 0), 0);

  return (
    <>
      <Encabezado titulo="Caja" subtitulo="Cobro de la liquidación y entrega de equipos al cliente." />

      <div className="cym-e2 space-y-5 px-4 lg:px-8">
        {cobrado && <Aviso tipo="ok">Cobro registrado y orden {numeroOrden(Number(cobrado))} entregada.</Aviso>}

        {/* Resumen del día */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Resumen titulo="Por cobrar" valor={String(porCobrar.length)} detalle="Órdenes listas para entrega" />
          <Resumen titulo="Entregadas hoy" valor={String(cobradasHoy.length)} detalle="Cobradas en caja" />
          <Resumen titulo="Cobrado hoy" valor={`S/ ${totalHoy.toFixed(2)}`} detalle="Total del día" />
        </div>

        {/* Órdenes por cobrar */}
        <Tarjeta titulo="Listas para entrega" icono="dinero">
          {porCobrar.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-tertiary">No hay órdenes pendientes de cobro.</p>
          ) : (
            <ul className="divide-y divide-card-border">
              {porCobrar.map((o) => {
                const { monto, regla } = montoSugerido(o);
                return (
                  <li key={o.id} className="grid gap-4 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-medium text-text-primary">
                        <Link href={`/ordenes/${o.id}`} className="hover:underline">
                          {numeroOrden(o.id)}
                        </Link>{" "}
                        <span className="text-xs text-text-tertiary">· {TIPO_TEXTO[o.tipo]}</span>
                      </p>
                      <p className="mt-1 font-medium text-text-primary">{o.cliente.nombre}</p>
                      <p className="text-sm text-text-secondary">
                        {o.equipo} · {o.marca}
                      </p>
                      <p className="mt-1 text-xs text-text-tertiary">{regla}</p>
                    </div>

                    {/* Formulario de cobro */}
                    <form action={cobrarYEntregar} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="ordenId" value={o.id} />
                      <label className="text-xs text-text-secondary">
                        Monto S/
                        <input name="monto" type="number" min={0} step="0.01" defaultValue={monto.toFixed(2)} className={`${inputCls} mt-1 w-28`} />
                      </label>
                      <label className="text-xs text-text-secondary">
                        Método
                        <select name="metodo" className={`${inputCls} mt-1 w-36`}>
                          {METODOS_PAGO.map((m) => (
                            <option key={m}>{m}</option>
                          ))}
                        </select>
                      </label>
                      <BotonConfirmar
                        texto="Cobrar y entregar"
                        pregunta="¿Confirmas el cobro y la entrega del equipo?"
                        confirmar="Sí, cobrar"
                        className="inline-flex h-9 items-center rounded-lg bg-[#E5323B] px-3.5 text-sm font-medium text-white hover:bg-[#C9252E]"
                      />
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </Tarjeta>

        {/* Cobros del día */}
        <Tarjeta titulo="Cobros de hoy" icono="check">
          {cobradasHoy.length === 0 ? (
            <p className="py-6 text-center text-sm text-text-tertiary">Todavía no hay cobros hoy.</p>
          ) : (
            <ul className="divide-y divide-card-border text-sm">
              {cobradasHoy.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary">
                      <span className="font-mono">{numeroOrden(o.id)}</span> · {o.cliente.nombre}
                    </p>
                    <p className="text-xs text-text-tertiary">
                      {o.entregadoAt ? fechaHora(o.entregadoAt) : ""} · {o.metodoPago}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <EstadoBadge estado={o.estado} />
                    <span className="font-mono font-semibold whitespace-nowrap text-text-primary">S/ {(o.montoCobrado ?? 0).toFixed(2)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </>
  );
}

function Resumen({ titulo, valor, detalle }: { titulo: string; valor: string; detalle: string }) {
  return (
    <div className="rounded-xl border border-card-border bg-card-background p-5">
      <p className="text-xs text-text-tertiary">{titulo}</p>
      <p className="mt-2 font-mono text-2xl font-semibold text-text-primary">{valor}</p>
      <p className="mt-1 text-xs text-text-tertiary">{detalle}</p>
    </div>
  );
}
