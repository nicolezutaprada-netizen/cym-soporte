// Detalle y gestión de una orden: estado, diagnóstico, cotización, asignación e historial
import SelectorFotos from "@/components/cym/selector-fotos";
import { Aviso, btnCls, btnSecCls, EstadoBadge, Encabezado, inputCls, labelCls, Tarjeta } from "@/components/cym/ui";
import { agregarFotos, agregarItem, asignarTecnico, cambiarEstado, eliminarItem, responderCotizacion } from "@/lib/acciones";
import { requerirSesion } from "@/lib/auth";
import {
  CAUSA_TEXTO,
  COTIZACION_TEXTO,
  ESTADO_TEXTO,
  ESTADOS,
  fechaHora,
  numeroOrden,
  TIPO_TEXTO,
} from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; nueva?: string }>;
};

const ERRORES: Record<string, string> = {
  nota: "Escribe una nota de avance para cambiar el estado.",
  entrega: "Solo el administrador puede marcar la orden como entregada.",
  diagnostico: "Primero registra el diagnóstico; la cotización se hace después del servicio.",
};

export default async function OrdenDetallePage({ params, searchParams }: Props) {
  const sesion = await requerirSesion();
  const { id } = await params;
  const { error, nueva } = await searchParams;

  const orden = await prisma.orden.findUnique({
    where: { id: Number(id) },
    include: {
      cliente: true,
      tecnico: true,
      items: { orderBy: { id: "asc" } },
      fotos: { select: { id: true, etapa: true, createdAt: true }, orderBy: { id: "asc" } },
      historial: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!orden) notFound();
  // El técnico no puede ver órdenes ajenas
  if (sesion.rol === "TECNICO" && orden.tecnicoId !== sesion.id) redirect("/ordenes");

  const esAdmin = sesion.rol === "ADMIN";
  const tecnicos = esAdmin
    ? await prisma.usuario.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } })
    : [];

  const total = orden.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const estadosPermitidos = esAdmin ? ESTADOS : ESTADOS.filter((e) => e !== "ENTREGADO");

  // Mensaje de WhatsApp para el cliente
  const telefono = orden.cliente.telefono.replace(/\D/g, "");
  const mensaje = `Hola ${orden.cliente.nombre}, le saludamos de CYM Computadoras e Ingeniería. Su orden ${numeroOrden(orden.id)} (${orden.equipo} ${orden.marca}) se encuentra en estado: ${ESTADO_TEXTO[orden.estado]}. Puede ver el detalle con el código ${orden.codigo} en nuestra página de seguimiento.`;
  const linkWhatsapp = `https://wa.me/${telefono.length === 9 ? "51" + telefono : telefono}?text=${encodeURIComponent(mensaje)}`;

  return (
    <>
      <Encabezado
        titulo={`Orden ${numeroOrden(orden.id)}`}
        subtitulo={`${TIPO_TEXTO[orden.tipo]} · Código de seguimiento ${orden.codigo}`}
        accion={
          <div className="flex flex-wrap gap-2">
            <Link href={`/comprobante/${orden.id}`} target="_blank" className={btnSecCls}>
              Comprobante PDF / QR
            </Link>
            <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className={`${btnCls} bg-green-600!`}>
              Avisar por WhatsApp
            </a>
          </div>
        }
      />

      <div className="px-4 lg:px-8">
        {nueva && (
          <Aviso tipo="ok">
            Orden registrada. Código de seguimiento: <b>{orden.codigo}</b>. Imprime el comprobante para el cliente.
          </Aviso>
        )}
        {error && <Aviso>{ERRORES[error] ?? "Ocurrió un error."}</Aviso>}

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Columna izquierda: datos y acciones */}
          <div className="space-y-5 lg:col-span-2">
            <Tarjeta titulo="Datos de la orden">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <EstadoBadge estado={orden.estado} />
                {orden.reingreso && (
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs text-red-700">Reingreso por garantía</span>
                )}
                <span className="text-xs text-text-tertiary">Ingreso: {fechaHora(orden.createdAt)}</span>
              </div>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <Dato titulo="Cliente" valor={orden.cliente.nombre} />
                <Dato titulo="DNI / RUC" valor={orden.cliente.documento} />
                <Dato titulo="WhatsApp" valor={orden.cliente.telefono} />
                <Dato titulo="Correo" valor={orden.cliente.email ?? "No indicado"} />
                <Dato titulo="Equipo" valor={`${orden.equipo} · ${orden.marca} ${orden.modelo ?? ""}`} />
                <Dato titulo="N° de serie" valor={orden.serie ?? "-"} />
                <Dato titulo="Accesorios" valor={orden.accesorios ?? "Ninguno"} />
                <Dato titulo="Estado físico" valor={orden.estadoFisico ?? "-"} />
                <Dato titulo="Técnico" valor={orden.tecnico?.nombre ?? "Sin asignar"} />
                <Dato titulo="Sucursal" valor={orden.sucursal} />
              </dl>
              <div className="mt-4 rounded-lg bg-background-gray-primary p-3 text-sm">
                <p className="text-xs text-text-tertiary">Falla reportada</p>
                <p className="text-text-primary">{orden.falla}</p>
              </div>
              {orden.diagnostico && (
                <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm">
                  <p className="text-xs text-blue-600">Diagnóstico técnico</p>
                  <p className="text-gray-800">{orden.diagnostico}</p>
                </div>
              )}
              {orden.causaGarantia && (
                <p className="mt-3 text-sm text-text-secondary">
                  Causa de garantía: <b>{CAUSA_TEXTO[orden.causaGarantia]}</b>
                </p>
              )}
            </Tarjeta>

            {/* Fotos del equipo */}
            <Tarjeta titulo={`Fotos del equipo / evidencia (${orden.fotos.length})`}>
              {orden.fotos.length === 0 ? (
                <p className="mb-3 text-sm text-text-tertiary">No hay fotos adjuntas en esta orden.</p>
              ) : (
                <div className="mb-4 flex flex-wrap gap-3">
                  {orden.fotos.map((f) => (
                    <a key={f.id} href={`/api/foto/${f.id}`} target="_blank" rel="noopener noreferrer" className="text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/foto/${f.id}`} alt={f.etapa} className="size-28 rounded-lg object-cover hover:opacity-80" />
                      <span className="mt-1 block text-[11px] text-text-tertiary">{f.etapa}</span>
                    </a>
                  ))}
                </div>
              )}
              {orden.estado !== "ENTREGADO" && (
                <form action={agregarFotos} className="space-y-3">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  {/* key: reinicia el selector después de subir */}
                  <SelectorFotos key={orden.fotos.length} />
                  <button className={btnSecCls}>Subir fotos</button>
                </form>
              )}
            </Tarjeta>

            {/* Cambio de estado */}
            {orden.estado !== "ENTREGADO" && (
              <Tarjeta titulo="Diagnóstico y cambio de estado">
                <form key={`estado-${orden.historial.length}`} action={cambiarEstado} className="space-y-4">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className={labelCls}>Nuevo estado</label>
                      <select name="estado" defaultValue={orden.estado} className={inputCls}>
                        {estadosPermitidos.map((e) => (
                          <option key={e} value={e}>
                            {ESTADO_TEXTO[e]}
                          </option>
                        ))}
                      </select>
                    </div>
                    {orden.tipo === "GARANTIA" && (
                      <div>
                        <label className={labelCls}>Causa de la garantía</label>
                        <select name="causaGarantia" defaultValue={orden.causaGarantia ?? ""} className={inputCls}>
                          <option value="">-- Sin clasificar --</option>
                          {Object.entries(CAUSA_TEXTO).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>Diagnóstico técnico</label>
                    <textarea name="diagnostico" rows={2} defaultValue={orden.diagnostico ?? ""} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Nota de avance * (visible para el cliente)</label>
                    <textarea name="nota" rows={2} required className={inputCls} placeholder="Ej.: Se revisó el equipo y se encontró falla en la memoria RAM." />
                  </div>
                  <button className={btnCls}>Guardar cambios</button>
                </form>
              </Tarjeta>
            )}

            {/* Cotización */}
            <Tarjeta titulo={`Cotización · ${COTIZACION_TEXTO[orden.estadoCotizacion]}`}>
              {orden.items.length > 0 && (
                <table className="mb-4 w-full text-sm">
                  <thead className="border-b border-card-border text-xs text-text-tertiary">
                    <tr>
                      <th className="py-2 text-left">Repuesto / servicio</th>
                      <th className="py-2 text-right">Cant.</th>
                      <th className="py-2 text-right">P. unit.</th>
                      <th className="py-2 text-right">Subtotal</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody className="text-text-primary">
                    {orden.items.map((i) => (
                      <tr key={i.id} className="border-b border-card-border">
                        <td className="py-2">{i.descripcion}</td>
                        <td className="py-2 text-right">{i.cantidad}</td>
                        <td className="py-2 text-right">S/ {i.precio.toFixed(2)}</td>
                        <td className="py-2 text-right">S/ {(i.cantidad * i.precio).toFixed(2)}</td>
                        <td className="py-2 text-right">
                          {orden.estadoCotizacion === "PENDIENTE" && (
                            <form action={eliminarItem}>
                              <input type="hidden" name="id" value={i.id} />
                              <input type="hidden" name="ordenId" value={orden.id} />
                              <button className="text-xs text-red-600">Quitar</button>
                            </form>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} className="py-2 text-right font-semibold">
                        Total
                      </td>
                      <td className="py-2 text-right font-semibold">S/ {total.toFixed(2)}</td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              )}

              {/* Agregar ítems: solo mientras no haya respuesta del cliente */}
              {(orden.estadoCotizacion === "SIN_COTIZACION" || orden.estadoCotizacion === "PENDIENTE") &&
                orden.estado !== "ENTREGADO" && (
                  <form action={agregarItem} className="grid gap-3 md:grid-cols-6">
                    <input type="hidden" name="ordenId" value={orden.id} />
                    <input name="descripcion" required placeholder="Repuesto o mano de obra" className={`${inputCls} md:col-span-3`} />
                    <input name="cantidad" type="number" min={1} defaultValue={1} className={inputCls} />
                    <input name="precio" type="number" min={0} step="0.01" required placeholder="Precio S/" className={inputCls} />
                    <button className={btnCls}>Agregar</button>
                  </form>
                )}

              {!orden.diagnostico && (
                <p className="mt-2 text-xs text-text-tertiary">La cotización se habilita después de registrar el diagnóstico.</p>
              )}

              {/* Respuesta del cliente (solo admin) */}
              {esAdmin && orden.estadoCotizacion === "PENDIENTE" && (
                <form action={responderCotizacion} className="mt-4 flex flex-wrap gap-2">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  <button name="respuesta" value="ACEPTADA" className={`${btnCls} bg-green-600!`}>
                    Cliente aceptó
                  </button>
                  <button name="respuesta" value="RECHAZADA" className={`${btnCls} bg-red-600!`}>
                    Cliente rechazó
                  </button>
                </form>
              )}
            </Tarjeta>
          </div>

          {/* Columna derecha: asignación e historial */}
          <div className="space-y-5">
            {esAdmin && orden.estado !== "ENTREGADO" && (
              <Tarjeta titulo={orden.tecnicoId ? "Transferir orden" : "Asignar técnico"}>
                <form key={`asignar-${orden.historial.length}`} action={asignarTecnico} className="space-y-3">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  <div>
                    <label className={labelCls}>Técnico</label>
                    <select name="tecnicoId" defaultValue={orden.tecnicoId ?? ""} className={inputCls}>
                      <option value="">-- Sin asignar --</option>
                      {tecnicos.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nombre} ({t.sucursal})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Sucursal</label>
                    <input name="sucursal" defaultValue={orden.sucursal} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Motivo (opcional)</label>
                    <input name="motivo" className={inputCls} placeholder="Ej.: técnico de licencia" />
                  </div>
                  <button className={`${btnCls} w-full`}>Guardar</button>
                </form>
              </Tarjeta>
            )}

            <Tarjeta titulo="Historial de la orden">
              <ol className="space-y-4">
                {orden.historial.map((h) => (
                  <li key={h.id} className="border-l-2 border-brand-500 pl-3">
                    <p className="text-xs font-semibold text-brand-500">
                      {h.estadoAnterior && h.estadoAnterior !== h.estadoNuevo
                        ? `${ESTADO_TEXTO[h.estadoAnterior]} → ${ESTADO_TEXTO[h.estadoNuevo]}`
                        : ESTADO_TEXTO[h.estadoNuevo]}
                    </p>
                    <p className="text-sm text-text-primary">{h.nota}</p>
                    <p className="text-xs text-text-tertiary">
                      {fechaHora(h.createdAt)} · {h.usuario}
                    </p>
                  </li>
                ))}
              </ol>
            </Tarjeta>
          </div>
        </div>
      </div>
    </>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-text-tertiary">{titulo}</dt>
      <dd className="text-text-primary">{valor}</dd>
    </div>
  );
}
