// Lista de órdenes con buscador y filtros
import { Avatar, btnCls, btnSecCls, EstadoBadge, Encabezado, Icono, inputCls, Tarjeta } from "@/components/cym/ui";
import { requerirSesion } from "@/lib/auth";
import { ESTADO_TEXTO, ESTADOS, fechaHora, numeroOrden, TIPO_TEXTO } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Órdenes de taller" };

type Props = { searchParams: Promise<{ q?: string; estado?: string; tipo?: string; tecnico?: string }> };

export default async function OrdenesPage({ searchParams }: Props) {
  const sesion = await requerirSesion();
  const { q = "", estado = "", tipo = "", tecnico = "" } = await searchParams;

  // Armado de filtros
  const where: Prisma.OrdenWhereInput = {};
  if (sesion.rol === "TECNICO") where.tecnicoId = sesion.id;
  else if (tecnico) where.tecnicoId = Number(tecnico);
  // Las anuladas solo se ven con el filtro "Anuladas"
  if (estado === "ANULADA") where.anulada = true;
  else {
    where.anulada = false;
    if (estado) where.estado = estado as Prisma.OrdenWhereInput["estado"];
  }
  if (tipo === "SERVICIO" || tipo === "GARANTIA") where.tipo = tipo;
  if (q) {
    where.OR = [
      { codigo: { contains: q, mode: "insensitive" } },
      { equipo: { contains: q, mode: "insensitive" } },
      { marca: { contains: q, mode: "insensitive" } },
      { cliente: { nombre: { contains: q, mode: "insensitive" } } },
      { cliente: { documento: { contains: q } } },
    ];
  }

  const [ordenes, tecnicos] = await Promise.all([
    prisma.orden.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { cliente: true, tecnico: true },
    }),
    prisma.usuario.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
  ]);

  return (
    <>
      <Encabezado
        icono="ordenes"
        titulo={sesion.rol === "TECNICO" ? "Mis órdenes asignadas" : "Órdenes de taller"}
        subtitulo="Recepción, seguimiento y entrega de equipos."
        accion={
          sesion.rol === "ADMIN" && (
            <Link href="/ordenes/nueva" className={btnCls}>
              <Icono nombre="mas" className="size-4" /> Registrar ingreso
            </Link>
          )
        }
      />

      <div className="cym-e2 px-4 lg:px-8">
        <Tarjeta>
          {/* Filtros: se envían por la URL */}
          <form className="mb-4 grid gap-3 md:grid-cols-5">
            <label className="relative md:col-span-2">
              <span className="sr-only">Buscar</span>
              <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-tertiary" />
              <input name="q" defaultValue={q} placeholder="Buscar por cliente, DNI/RUC, equipo o código" className={`${inputCls} pl-10`} />
            </label>
            <select name="tipo" defaultValue={tipo} className={inputCls}>
              <option value="">Todos los tipos</option>
              <option value="SERVICIO">Servicio técnico</option>
              <option value="GARANTIA">Garantía</option>
            </select>
            <select name="estado" defaultValue={estado} className={inputCls}>
              <option value="">Todos los estados</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {ESTADO_TEXTO[e]}
                </option>
              ))}
              <option value="ANULADA">Anuladas</option>
            </select>
            {sesion.rol === "ADMIN" ? (
              <select name="tecnico" defaultValue={tecnico} className={inputCls}>
                <option value="">Todos los técnicos</option>
                {tecnicos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <span />
            )}
            <div className="flex gap-2 md:col-span-5">
              <button className={btnCls}>Filtrar</button>
              <Link href="/ordenes" className={btnSecCls}>
                Limpiar
              </Link>
            </div>
          </form>

          {ordenes.length === 0 ? (
            <div className="py-14 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-xl border border-card-border text-text-tertiary">
                <Icono nombre="buscar" className="size-6" />
              </span>
              <p className="mt-4 font-semibold text-text-primary">
                {sesion.rol === "TECNICO" ? "No tienes órdenes asignadas" : "No se encontraron órdenes"}
              </p>
              <p className="mt-1 text-sm text-text-tertiary">Prueba con otros filtros o limpia la búsqueda.</p>
            </div>
          ) : (
            <>
            {/* Celular: una tarjeta por orden */}
            <ul className="divide-y divide-card-border md:hidden">
              {ordenes.map((o) => (
                <li key={o.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-medium text-text-primary">
                        {numeroOrden(o.id)} <span className="text-xs text-text-tertiary">· {o.codigo}</span>
                      </p>
                      <p className="mt-1 truncate font-medium text-text-primary">{o.cliente.nombre}</p>
                      <p className="truncate text-sm text-text-secondary">
                        {o.equipo} · {o.marca}
                      </p>
                      <p className="mt-0.5 text-xs text-text-tertiary">
                        {TIPO_TEXTO[o.tipo]} · {o.tecnico?.nombre ?? "Sin asignar"}
                      </p>
                    </div>
                    {o.anulada ? <AnuladaBadge /> : <EstadoBadge estado={o.estado} />}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/ordenes/${o.id}`} className="flex-1 rounded-md border border-card-border py-2 text-center text-xs font-medium text-text-primary transition hover:bg-background-gray-primary">
                      Gestionar
                    </Link>
                    <Link
                      href={`/comprobante/${o.id}`}
                      target="_blank"
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-card-border py-2 text-xs font-medium text-text-secondary transition hover:bg-background-gray-primary"
                    >
                      <Icono nombre="qr" className="size-3.5" /> PDF/QR
                    </Link>
                  </div>
                </li>
              ))}
            </ul>

            {/* Computadora: tabla */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-card-border text-xs text-text-tertiary">
                  <tr>
                    <th className="px-2 py-2.5 pr-3 font-medium">Orden</th>
                    <th className="px-2 py-2.5 pr-3 font-medium">Tipo</th>
                    <th className="px-2 py-2.5 pr-3 font-medium">Cliente</th>
                    <th className="px-2 py-2.5 pr-3 font-medium">Equipo</th>
                    <th className="px-2 py-2.5 pr-3 font-medium">Técnico</th>
                    <th className="px-2 py-2.5 pr-3 font-medium">Estado</th>
                    <th className="px-2 py-2.5 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {ordenes.map((o) => (
                    <tr key={o.id} className="cym-fila text-text-primary">
                      <td className="px-2 py-3.5 pr-3">
                        <p className="font-mono font-medium text-text-primary">{numeroOrden(o.id)}</p>
                        <p className="font-mono text-xs text-text-tertiary">{o.codigo}</p>
                      </td>
                      <td className="px-2 py-3.5 pr-3">
                        <span className="text-xs text-text-secondary">{TIPO_TEXTO[o.tipo]}</span>
                      </td>
                      <td className="px-2 py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar nombre={o.cliente.nombre} tamano="size-7" />
                          <div>
                            <p className="font-medium">{o.cliente.nombre}</p>
                            <p className="text-xs text-text-tertiary">{o.cliente.documento}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3.5 pr-3">
                        <p>
                          {o.equipo} · {o.marca}
                        </p>
                        <p className="text-xs text-text-tertiary">{fechaHora(o.createdAt)}</p>
                      </td>
                      <td className="px-2 py-3.5 pr-3 text-xs">
                        {o.tecnico ? (
                          <span className="inline-flex items-center gap-2">
                            <Avatar nombre={o.tecnico.nombre} tamano="size-6 text-[10px]" />
                            {o.tecnico.nombre}
                          </span>
                        ) : (
                          <span className="text-text-tertiary">Sin asignar</span>
                        )}
                      </td>
                      <td className="px-2 py-3.5 pr-3">
                        {o.anulada ? <AnuladaBadge /> : <EstadoBadge estado={o.estado} />}
                      </td>
                      <td className="px-2 py-3.5">
                        <div className="flex gap-2">
                          <Link href={`/ordenes/${o.id}`} className="rounded-md border border-card-border px-2.5 py-1 text-xs font-medium text-text-primary transition hover:bg-background-gray-primary">
                            Gestionar
                          </Link>
                          <Link
                            href={`/comprobante/${o.id}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-md border border-card-border px-2.5 py-1 text-xs font-medium text-text-secondary transition hover:bg-background-gray-primary"
                          >
                            <Icono nombre="qr" className="size-3.5" /> PDF/QR
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </Tarjeta>
      </div>
    </>
  );
}

// Etiqueta roja para órdenes anuladas
function AnuladaBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-red-700 dark:border-red-500/30 dark:text-red-300">
      <span className="size-1.5 rounded-full bg-red-500" />
      Anulada
    </span>
  );
}
