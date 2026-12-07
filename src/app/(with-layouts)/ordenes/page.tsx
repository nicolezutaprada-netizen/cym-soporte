// Lista de órdenes con buscador y filtros
import { btnCls, btnSecCls, EstadoBadge, Encabezado, inputCls, Tarjeta } from "@/components/cym/ui";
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
  if (estado) where.estado = estado as Prisma.OrdenWhereInput["estado"];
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
        titulo={sesion.rol === "TECNICO" ? "Mis órdenes asignadas" : "Órdenes de taller"}
        subtitulo="Recepción, seguimiento y entrega de equipos."
        accion={
          sesion.rol === "ADMIN" && (
            <Link href="/ordenes/nueva" className={btnCls}>
              + Registrar ingreso
            </Link>
          )
        }
      />

      <div className="px-4 lg:px-8">
        <Tarjeta>
          {/* Filtros: se envían por la URL */}
          <form className="mb-4 grid gap-3 md:grid-cols-5">
            <input name="q" defaultValue={q} placeholder="Buscar por cliente, DNI/RUC, equipo o código" className={`${inputCls} md:col-span-2`} />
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
            <p className="py-6 text-center text-sm text-text-tertiary">
              {sesion.rol === "TECNICO" ? "No tienes órdenes asignadas." : "No se encontraron órdenes."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-card-border text-xs text-text-tertiary uppercase">
                  <tr>
                    <th className="py-3 pr-3">Orden</th>
                    <th className="py-3 pr-3">Tipo</th>
                    <th className="py-3 pr-3">Cliente</th>
                    <th className="py-3 pr-3">Equipo</th>
                    <th className="py-3 pr-3">Técnico</th>
                    <th className="py-3 pr-3">Estado</th>
                    <th className="py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {ordenes.map((o) => (
                    <tr key={o.id} className="text-text-primary">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-brand-500">{numeroOrden(o.id)}</p>
                        <p className="text-xs text-text-tertiary">{o.codigo}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs">{TIPO_TEXTO[o.tipo]}</td>
                      <td className="py-3 pr-3">
                        <p>{o.cliente.nombre}</p>
                        <p className="text-xs text-text-tertiary">{o.cliente.documento}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <p>
                          {o.equipo} · {o.marca}
                        </p>
                        <p className="text-xs text-text-tertiary">{fechaHora(o.createdAt)}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs">{o.tecnico?.nombre ?? "Sin asignar"}</td>
                      <td className="py-3 pr-3">
                        <EstadoBadge estado={o.estado} />
                      </td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <Link href={`/ordenes/${o.id}`} className="rounded-md bg-brand-500 px-3 py-1 text-xs text-white">
                            Gestionar
                          </Link>
                          <Link
                            href={`/comprobante/${o.id}`}
                            target="_blank"
                            className="rounded-md border border-card-border px-3 py-1 text-xs"
                          >
                            PDF/QR
                          </Link>
                        </div>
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
