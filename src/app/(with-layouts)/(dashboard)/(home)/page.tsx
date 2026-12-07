// Panel general (HU-16): resumen de órdenes del taller
import { EstadoBadge, Encabezado, Tarjeta } from "@/components/cym/ui";
import { requerirSesion } from "@/lib/auth";
import { ESTADO_TEXTO, ESTADOS, fechaHora, numeroOrden } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel general" };

export default async function PanelPage() {
  const sesion = await requerirSesion();

  // El técnico solo ve sus propias órdenes
  const filtro = sesion.rol === "TECNICO" ? { tecnicoId: sesion.id } : {};

  // Consultas en paralelo
  const [servicios, garantias, entregadas, porEstado, recientes] = await Promise.all([
    prisma.orden.count({ where: { ...filtro, tipo: "SERVICIO" } }),
    prisma.orden.count({ where: { ...filtro, tipo: "GARANTIA" } }),
    prisma.orden.count({ where: { ...filtro, estado: "ENTREGADO" } }),
    prisma.orden.groupBy({ by: ["estado"], where: filtro, _count: { _all: true } }),
    prisma.orden.findMany({
      where: filtro,
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { cliente: true },
    }),
  ]);

  const total = servicios + garantias;
  const pendientes = total - entregadas;
  const avance = total ? Math.round((entregadas / total) * 100) : 0;

  // Cantidad por cada estado (0 si no hay)
  const conteo = Object.fromEntries(porEstado.map((e) => [e.estado, e._count._all]));
  const maximo = Math.max(1, ...ESTADOS.map((e) => conteo[e] ?? 0));

  const tarjetas = [
    { titulo: "Servicio técnico", valor: servicios, color: "text-blue-600" },
    { titulo: "Garantías (RMA)", valor: garantias, color: "text-purple-600" },
    { titulo: "Pendientes", valor: pendientes, color: "text-amber-600" },
    { titulo: "Entregadas", valor: entregadas, color: "text-green-600" },
  ];

  return (
    <>
      <Encabezado titulo="Panel general" subtitulo={`Bienvenido, ${sesion.nombre}. Resumen de órdenes del taller.`} />

      <div className="space-y-5 px-4 lg:px-8">
        {/* Tarjetas de resumen */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tarjetas.map((t) => (
            <Tarjeta key={t.titulo}>
              <p className="text-sm text-text-tertiary">{t.titulo}</p>
              <p className={`mt-2 text-3xl font-semibold ${t.color}`}>{t.valor}</p>
            </Tarjeta>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Gráfico de barras por estado */}
          <Tarjeta titulo="Órdenes por estado" className="lg:col-span-2">
            <div className="flex h-56 items-end gap-3">
              {ESTADOS.map((e) => {
                const valor = conteo[e] ?? 0;
                return (
                  <div key={e} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-sm font-semibold text-text-primary">{valor}</span>
                    <div
                      className="w-full max-w-14 rounded-t-md bg-brand-500"
                      style={{ height: `${(valor / maximo) * 160 + 4}px` }}
                    />
                    <span className="text-center text-[11px] leading-tight text-text-tertiary">{ESTADO_TEXTO[e]}</span>
                  </div>
                );
              })}
            </div>
          </Tarjeta>

          {/* Avance de resolución */}
          <Tarjeta titulo="Avance de resolución">
            <div className="flex flex-col items-center justify-center py-4">
              <div
                className="flex size-36 items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#5750F1 ${avance * 3.6}deg, #e5e7eb 0deg)` }}
              >
                <div className="flex size-28 flex-col items-center justify-center rounded-full bg-card-background">
                  <span className="text-3xl font-semibold text-text-primary">{avance}%</span>
                  <span className="text-xs text-text-tertiary">
                    {entregadas} de {total}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-center text-sm text-text-tertiary">Equipos entregados sobre el total recibido</p>
            </div>
          </Tarjeta>
        </div>

        {/* Últimas órdenes */}
        <Tarjeta titulo="Últimas órdenes">
          {recientes.length === 0 ? (
            <p className="text-sm text-text-tertiary">Aún no hay órdenes registradas.</p>
          ) : (
            <div className="divide-y divide-card-border">
              {recientes.map((o) => (
                <Link
                  key={o.id}
                  href={`/ordenes/${o.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 hover:opacity-80"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {numeroOrden(o.id)} · {o.equipo} {o.marca}
                    </p>
                    <p className="text-xs text-text-tertiary">
                      {o.cliente.nombre} · {fechaHora(o.createdAt)}
                    </p>
                  </div>
                  <EstadoBadge estado={o.estado} />
                </Link>
              ))}
            </div>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
