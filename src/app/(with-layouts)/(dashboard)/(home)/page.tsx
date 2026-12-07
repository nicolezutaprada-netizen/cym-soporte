// Panel general (HU-16): resumen de órdenes del taller
import { Avatar, btnCls, btnSecCls, EstadoBadge, Encabezado, Icono, Tarjeta } from "@/components/cym/ui";
import { requerirSesion } from "@/lib/auth";
import { ESTADO_PUNTO, ESTADO_TEXTO, ESTADOS, fechaHora, numeroOrden, TIPO_TEXTO } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel general" };

export default async function PanelPage() {
  const sesion = await requerirSesion();

  // El técnico solo ve sus propias órdenes
  // Las órdenes anuladas no cuentan en el panel
  const filtro = sesion.rol === "TECNICO" ? { tecnicoId: sesion.id, anulada: false } : { anulada: false };

  const [servicios, garantias, entregadas, porEstado, recientes] = await Promise.all([
    prisma.orden.count({ where: { ...filtro, tipo: "SERVICIO" } }),
    prisma.orden.count({ where: { ...filtro, tipo: "GARANTIA" } }),
    prisma.orden.count({ where: { ...filtro, estado: "ENTREGADO" } }),
    prisma.orden.groupBy({ by: ["estado"], where: filtro, _count: { _all: true } }),
    prisma.orden.findMany({ where: filtro, orderBy: { createdAt: "desc" }, take: 6, include: { cliente: true } }),
  ]);

  const total = servicios + garantias;
  const pendientes = total - entregadas;
  const avance = total ? Math.round((entregadas / total) * 100) : 0;
  const conteo = Object.fromEntries(porEstado.map((e) => [e.estado, e._count._all]));

  const hoy = new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Lima" });

  // Indicadores principales
  const indicadores = [
    { titulo: "Órdenes recibidas", valor: total, detalle: "Total registrado" },
    { titulo: "Servicio técnico", valor: servicios, detalle: `${total ? Math.round((servicios / total) * 100) : 0}% del total` },
    { titulo: "Garantías (RMA)", valor: garantias, detalle: `${total ? Math.round((garantias / total) * 100) : 0}% del total` },
    { titulo: "En proceso", valor: pendientes, detalle: "Aún no entregadas" },
  ];

  return (
    <>
      <Encabezado
        titulo="Panel general"
        subtitulo={`${hoy.charAt(0).toUpperCase() + hoy.slice(1)}`}
        accion={
          <div className="flex gap-2">
            <Link href="/ordenes" className={btnSecCls}>
              Ver órdenes
            </Link>
            {sesion.rol === "ADMIN" && (
              <Link href="/ordenes/nueva" className={btnCls}>
                <Icono nombre="mas" className="size-4" /> Registrar ingreso
              </Link>
            )}
          </div>
        }
      />

      <div className="space-y-5 px-4 lg:px-8">
        {/* Indicadores: una sola franja con divisores */}
        <div className="cym-e2 grid grid-cols-2 overflow-hidden rounded-xl border border-card-border bg-card-background xl:grid-cols-4">
          {indicadores.map((t, i) => (
            <div
              key={t.titulo}
              className={`p-5 ${i % 2 === 1 ? "border-l border-card-border" : ""} ${i >= 2 ? "border-t border-card-border xl:border-t-0" : ""} ${i === 2 ? "xl:border-l" : ""}`}
            >
              <p className="text-xs font-medium text-text-tertiary">{t.titulo}</p>
              <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-text-primary tabular-nums">{t.valor}</p>
              <p className="mt-1 text-xs text-text-tertiary">{t.detalle}</p>
            </div>
          ))}
        </div>

        <div className="cym-e3 grid gap-5 xl:grid-cols-3">
          {/* Distribución por estado: lista con barras finas */}
          <Tarjeta titulo="Órdenes por estado" icono="ordenes" className="xl:col-span-2">
            <div className="space-y-3.5">
              {ESTADOS.map((e) => {
                const valor = conteo[e] ?? 0;
                const pct = total ? (valor / total) * 100 : 0;
                return (
                  <Link key={e} href={`/ordenes?estado=${e}`} className="group grid grid-cols-[minmax(0,180px)_1fr_auto] items-center gap-4">
                    <span className="flex items-center gap-2 text-sm text-text-secondary group-hover:text-text-primary">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: ESTADO_PUNTO[e] }} />
                      <span className="truncate">{ESTADO_TEXTO[e]}</span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-background-gray-primary">
                      <span className="cym-barra block h-full rounded-full bg-[#E5323B]" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="w-12 text-right font-mono text-sm text-text-primary tabular-nums">{valor}</span>
                  </Link>
                );
              })}
            </div>
          </Tarjeta>

          {/* Avance */}
          <Tarjeta titulo="Avance de resolución" icono="check">
            <p className="font-mono text-4xl font-semibold tracking-tight text-text-primary tabular-nums">{avance}%</p>
            <p className="mt-1 text-sm text-text-tertiary">
              {entregadas} de {total} equipos entregados
            </p>
            <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-background-gray-primary">
              <span className="cym-barra h-full bg-[#E5323B]" style={{ width: `${avance}%` }} />
            </div>
            <dl className="mt-5 divide-y divide-card-border text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-text-tertiary">Entregadas</dt>
                <dd className="font-mono text-text-primary tabular-nums">{entregadas}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-text-tertiary">Listas para entrega</dt>
                <dd className="font-mono text-text-primary tabular-nums">{conteo.LISTO_ENTREGA ?? 0}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-text-tertiary">En taller</dt>
                <dd className="font-mono text-text-primary tabular-nums">{pendientes - (conteo.LISTO_ENTREGA ?? 0)}</dd>
              </div>
            </dl>
          </Tarjeta>
        </div>

        {/* Últimas órdenes: tabla */}
        <Tarjeta
          titulo="Últimas órdenes"
          icono="historial"
          className="cym-e4"
          accion={
            <Link href="/ordenes" className="text-sm text-text-tertiary hover:text-text-primary">
              Ver todas →
            </Link>
          }
        >
          {recientes.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-tertiary">Aún no hay órdenes registradas.</p>
          ) : (
            <div className="-mx-5 -mb-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-card-border bg-background-gray-primary/50 text-xs text-text-tertiary">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Orden</th>
                    <th className="px-5 py-2.5 font-medium">Cliente</th>
                    <th className="px-5 py-2.5 font-medium">Equipo</th>
                    <th className="px-5 py-2.5 font-medium">Ingreso</th>
                    <th className="px-5 py-2.5 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {recientes.map((o) => (
                    <tr key={o.id} className="cym-fila">
                      <td className="px-5 py-3">
                        <Link href={`/ordenes/${o.id}`} className="font-mono text-text-primary hover:underline">
                          {numeroOrden(o.id)}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2.5 text-text-primary">
                          <Avatar nombre={o.cliente.nombre} tamano="size-6" />
                          {o.cliente.nombre}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-text-secondary">
                        {o.equipo} {o.marca}
                        <span className="ml-2 text-xs text-text-tertiary">{TIPO_TEXTO[o.tipo]}</span>
                      </td>
                      <td className="px-5 py-3 text-xs whitespace-nowrap text-text-tertiary">{fechaHora(o.createdAt)}</td>
                      <td className="px-5 py-3">
                        <EstadoBadge estado={o.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
