// Detalle y gestión de una orden: estado, diagnóstico, cotización, asignación e historial
import BotonConfirmar from "@/components/cym/boton-confirmar";
import SelectorFotos from "@/components/cym/selector-fotos";
import { Aviso, btnCls, btnSecCls, EstadoBadge, Encabezado, inputCls, labelCls, Tarjeta } from "@/components/cym/ui";
import { agregarFotos, agregarItem, anularOrden, eliminarFoto, asignarTecnico, cambiarEstado, eliminarItem, responderCotizacion } from "@/lib/acciones";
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
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; nueva?: string; avisar?: string }>;
};

// Título de la pestaña: "Orden #000004"
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `Orden ${numeroOrden(Number(id))}` };
}

const ERRORES: Record<string, string> = {
  nota: "Escribe una nota de avance para cambiar el estado.",
  entrega: "Solo el administrador puede marcar la orden como entregada.",
  diagnostico: "Primero registra el diagnóstico; la cotización se hace después del servicio.",
  anulada: "Esta orden está anulada y ya no se puede modificar.",
  motivo: "Escribe el motivo para anular la orden.",
  entregada: "Un equipo ya entregado no se puede anular.",
};

export default async function OrdenDetallePage({ params, searchParams }: Props) {
  const sesion = await requerirSesion();
  const { id } = await params;
  const { error, nueva, avisar } = await searchParams;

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
  // Se puede modificar si no está anulada ni entregada
  const editable = !orden.anulada && orden.estado !== "ENTREGADO";
  const tecnicos = esAdmin
    ? await prisma.usuario.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } })
    : [];

  const total = orden.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const estadosPermitidos = esAdmin ? ESTADOS : ESTADOS.filter((e) => e !== "ENTREGADO");

  // Mensaje de WhatsApp para el cliente
  const telefono = orden.cliente.telefono.replace(/\D/g, "");
  // Link público de seguimiento (localhost o Vercel, según donde corra)
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const linkSeguimiento = `${protocolo}://${host}/seguimiento/${orden.codigo}`;
  const mensaje = `Hola ${orden.cliente.nombre}, le saludamos de CYM Computadoras e Ingeniería. Su orden ${numeroOrden(orden.id)} (${orden.equipo} ${orden.marca}) se encuentra en estado: ${ESTADO_TEXTO[orden.estado]}. Puede ver el avance aquí: ${linkSeguimiento}`;
  const linkWhatsapp = `https://wa.me/${telefono.length === 9 ? "51" + telefono : telefono}?text=${encodeURIComponent(mensaje)}`;

  return (
    <>
      <Encabezado
        volver="/ordenes"
        icono="ordenes"
        titulo={`Orden ${numeroOrden(orden.id)}`}
        subtitulo={`${TIPO_TEXTO[orden.tipo]} · Código de seguimiento ${orden.codigo}`}
        accion={
          <div className="flex flex-wrap gap-2">
            <Link href={`/comprobante/${orden.id}`} target="_blank" className={btnSecCls}>
              Comprobante PDF / QR
            </Link>
            <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className={btnSecCls}>
              Avisar por WhatsApp
            </a>
          </div>
        }
      />

      <div className="px-4 lg:px-8">
        {/* Orden nueva: enviar al cliente el link de seguimiento */}
        {nueva && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
            <span>
              Orden registrada. Código de seguimiento: <b>{orden.codigo}</b>. Envía el link al cliente e imprime el comprobante.
            </span>
            <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center rounded-lg bg-green-600 px-3.5 font-medium text-white hover:bg-green-700">
              Enviar link por WhatsApp
            </a>
          </div>
        )}
        {error && <Aviso>{ERRORES[error] ?? "Ocurrió un error."}</Aviso>}
        {/* Tras cambiar el estado: enviar el aviso al cliente */}
        {avisar && !orden.anulada && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
            <span>
              Estado actualizado a <b>{ESTADO_TEXTO[orden.estado]}</b>. Avísale al cliente por WhatsApp.
            </span>
            <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center rounded-lg bg-green-600 px-3.5 font-medium text-white hover:bg-green-700">
              Enviar WhatsApp al cliente
            </a>
          </div>
        )}
        {orden.anulada && (
          <Aviso>
            Orden anulada{orden.anuladaAt ? ` el ${fechaHora(orden.anuladaAt)}` : ""}. Motivo: <b>{orden.motivoAnulacion}</b>
          </Aviso>
        )}

        <div className="cym-e2 grid gap-5 lg:grid-cols-3">
          {/* Columna izquierda: datos y acciones */}
          <div className="space-y-5 lg:col-span-2">
            <Tarjeta titulo="Datos de la orden" icono="equipo">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <EstadoBadge estado={orden.estado} />
                {orden.anulada && (
                  <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">Anulada</span>
                )}
                {orden.reingreso && (
                  <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">Reingreso por garantía</span>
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
                {orden.montoCobrado !== null && (
                  <Dato titulo="Cobrado en caja" valor={`S/ ${orden.montoCobrado.toFixed(2)} · ${orden.metodoPago ?? ""}`} />
                )}
              </dl>
              <div className="mt-4 rounded-lg border border-card-border p-4 text-sm">
                <p className="text-xs text-text-tertiary">Falla reportada</p>
                <p className="text-text-primary">{orden.falla}</p>
              </div>
              {orden.diagnostico && (
                <div className="mt-3 rounded-lg border border-card-border p-4 text-sm">
                  <p className="text-xs text-text-tertiary">Diagnóstico técnico</p>
                  <p className="text-text-primary">{orden.diagnostico}</p>
                </div>
              )}
              {orden.causaGarantia && (
                <p className="mt-3 text-sm text-text-secondary">
                  Causa de garantía: <b>{CAUSA_TEXTO[orden.causaGarantia]}</b>
                </p>
              )}
            </Tarjeta>

            {/* Fotos del equipo */}
            <Tarjeta titulo={`Fotos del equipo / evidencia (${orden.fotos.length})`} icono="camara">
              {orden.fotos.length === 0 ? (
                <p className="mb-3 text-sm text-text-tertiary">No hay fotos adjuntas en esta orden.</p>
              ) : (
                <div className="mb-4 flex flex-wrap gap-3">
                  {orden.fotos.map((f) => (
                    <div key={f.id} className="text-center">
                      <a href={`/api/foto/${f.id}`} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/api/foto/${f.id}`} alt={f.etapa} className="size-28 rounded-lg border border-card-border object-cover transition hover:opacity-80" />
                      </a>
                      <span className="mt-1 block text-[11px] text-text-tertiary">{f.etapa}</span>
                      {/* Quitar foto: solo admin y si la orden no está anulada */}
                      {esAdmin && !orden.anulada && (
                        <form action={eliminarFoto}>
                          <input type="hidden" name="fotoId" value={f.id} />
                          <input type="hidden" name="ordenId" value={orden.id} />
                          <BotonConfirmar
                            pequeno
                            texto="Quitar"
                            pregunta="¿Quitar esta foto?"
                            confirmar="Sí, quitar"
                            className="text-[11px] font-medium text-red-600 hover:underline dark:text-red-400"
                          />
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {/* Se pueden subir fotos en cualquier orden, salvo las anuladas */}
              {!orden.anulada && (
                <form action={agregarFotos} className="space-y-3">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  {/* key: reinicia el selector después de subir */}
                  <SelectorFotos key={orden.fotos.length} />
                  <button className={btnSecCls}>Subir fotos</button>
                </form>
              )}
            </Tarjeta>

            {/* Cambio de estado */}
            {editable && (
              <Tarjeta titulo="Diagnóstico y cambio de estado" icono="llave">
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
            <Tarjeta titulo={`Cotización · ${COTIZACION_TEXTO[orden.estadoCotizacion]}`} icono="dinero">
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
                        <td className="py-2 pl-2 text-right whitespace-nowrap">S/ {i.precio.toFixed(2)}</td>
                        <td className="py-2 pl-2 text-right whitespace-nowrap">S/ {(i.cantidad * i.precio).toFixed(2)}</td>
                        <td className="py-2 text-right">
                          {editable && orden.estadoCotizacion === "PENDIENTE" && (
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
                      <td className="py-2 pl-2 text-right font-semibold whitespace-nowrap">S/ {total.toFixed(2)}</td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              )}

              {/* Agregar ítems: solo mientras no haya respuesta del cliente */}
              {(orden.estadoCotizacion === "SIN_COTIZACION" || orden.estadoCotizacion === "PENDIENTE") &&
                editable && (
                  <form action={agregarItem} className="grid gap-3 md:grid-cols-6">
                    <input type="hidden" name="ordenId" value={orden.id} />
                    <input name="descripcion" required placeholder="Repuesto o mano de obra" className={`${inputCls} md:col-span-3`} />
                    <input name="cantidad" type="number" min={1} defaultValue={1} className={inputCls} />
                    <input name="precio" type="number" min={0} step="0.01" required placeholder="Precio S/" className={inputCls} />
                    <button className={btnCls}>Agregar</button>
                  </form>
                )}

              {editable && !orden.diagnostico && (
                <p className="mt-2 text-xs text-text-tertiary">La cotización se habilita después de registrar el diagnóstico.</p>
              )}

              {/* Respuesta del cliente (solo admin) */}
              {esAdmin && editable && orden.estadoCotizacion === "PENDIENTE" && (
                <form action={responderCotizacion} className="mt-4 flex flex-wrap gap-2">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  <button name="respuesta" value="ACEPTADA" className={btnCls}>
                    Cliente aceptó
                  </button>
                  <button name="respuesta" value="RECHAZADA" className={`${btnSecCls} text-red-600 dark:text-red-400`}>
                    Cliente rechazó
                  </button>
                </form>
              )}
            </Tarjeta>
          </div>

          {/* Columna derecha: asignación e historial */}
          <div className="space-y-5">
            {esAdmin && editable && (
              <Tarjeta titulo={orden.tecnicoId ? "Transferir orden" : "Asignar técnico"} icono="transferir">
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

            {/* Anular: solo admin, no se borra la orden */}
            {esAdmin && editable && (
              <Tarjeta titulo="Anular orden" icono="alerta">
                <form action={anularOrden} className="space-y-3">
                  <input type="hidden" name="ordenId" value={orden.id} />
                  <p className="text-xs text-text-tertiary">
                    La orden no se borra: queda registrada como anulada con el motivo, la fecha y quién lo hizo.
                  </p>
                  <div>
                    <label className={labelCls}>Motivo *</label>
                    <input name="motivo" required className={inputCls} placeholder="Ej.: el cliente retiró su equipo sin reparar" />
                  </div>
                  <BotonConfirmar
                    texto="Anular orden"
                    pregunta="¿Seguro que quieres anular esta orden? No se puede deshacer."
                    confirmar="Sí, anular"
                    className={`${btnSecCls} w-full justify-center text-red-600 dark:text-red-400`}
                  />
                </form>
              </Tarjeta>
            )}

            <Tarjeta titulo="Historial de la orden" icono="historial">
              <ol className="space-y-4">
                {orden.historial.map((h) => (
                  <li key={h.id} className="relative border-l border-card-border pl-4"><span className="absolute top-1.5 -left-[4.5px] size-2 rounded-full border-2 border-card-background bg-text-tertiary" />
                    <p className="text-xs font-medium text-text-primary">
                      {h.nota.startsWith("Orden anulada")
                        ? "Anulada"
                        : h.estadoAnterior && h.estadoAnterior !== h.estadoNuevo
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
