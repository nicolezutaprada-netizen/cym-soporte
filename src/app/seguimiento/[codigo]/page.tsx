// Detalle público de una orden (HU-13 / HU-14): se abre al escanear el QR
import { EstadoBadge } from "@/components/cym/ui";
import { COTIZACION_TEXTO, ESTADO_TEXTO, fechaHora, numeroOrden, TIPO_TEXTO, WHATSAPP_TIENDA } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estado de mi equipo" };

// Etapas que ve el cliente en la barra de progreso
const ETAPAS = ["INGRESADO", "EN_DIAGNOSTICO", "EN_REPARACION", "LISTO_ENTREGA", "ENTREGADO"];

type Props = { params: Promise<{ codigo: string }> };

export default async function SeguimientoDetallePage({ params }: Props) {
  const { codigo } = await params;

  // Solo datos que el cliente puede ver (sin notas internas de otros clientes)
  const orden = await prisma.orden.findUnique({
    where: { codigo: decodeURIComponent(codigo).toUpperCase() },
    include: {
      cliente: { select: { nombre: true } },
      items: true,
      historial: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!orden) notFound();

  // ENVIADO_AUTORIZADO se muestra como parte de la etapa de reparación
  const etapaActual = ETAPAS.indexOf(orden.estado === "ENVIADO_AUTORIZADO" ? "EN_REPARACION" : orden.estado);
  const total = orden.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const mensaje = `Hola, consulto por mi orden ${numeroOrden(orden.id)} (código ${orden.codigo}).`;

  return (
    <div className="h-full overflow-y-auto bg-gray-50 p-4">
      <div className="mx-auto max-w-2xl space-y-5 py-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">CYM Computadoras e Ingeniería</p>
            <h1 className="text-2xl font-bold text-gray-900">Orden {numeroOrden(orden.id)}</h1>
            <p className="text-sm text-gray-500">
              {orden.codigo} · {TIPO_TEXTO[orden.tipo]}
            </p>
          </div>
          <EstadoBadge estado={orden.estado} />
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Cliente: {orden.cliente.nombre}</p>
          <p className="text-lg font-semibold text-gray-900">
            {orden.equipo} · {orden.marca} {orden.modelo ?? ""}
          </p>
          <p className="mt-1 text-sm text-gray-600">Falla reportada: {orden.falla}</p>

          {/* Barra de progreso */}
          <div className="mt-6 flex items-start">
            {ETAPAS.map((e, i) => (
              <div key={e} className="flex flex-1 flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <div className={`h-1 flex-1 ${i === 0 ? "invisible" : i <= etapaActual ? "bg-indigo-600" : "bg-gray-200"}`} />
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      i <= etapaActual ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div
                    className={`h-1 flex-1 ${i === ETAPAS.length - 1 ? "invisible" : i < etapaActual ? "bg-indigo-600" : "bg-gray-200"}`}
                  />
                </div>
                <span className="mt-2 text-[11px] text-gray-600">{ESTADO_TEXTO[e]}</span>
              </div>
            ))}
          </div>
          {orden.estado === "ENVIADO_AUTORIZADO" && (
            <p className="mt-3 text-sm text-purple-700">Tu equipo fue enviado al servicio técnico autorizado de la marca.</p>
          )}
        </div>

        {/* Cotización */}
        {orden.items.length > 0 && (
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex justify-between">
              <h2 className="font-semibold text-gray-900">Cotización</h2>
              <span className="text-sm text-gray-500">{COTIZACION_TEXTO[orden.estadoCotizacion]}</span>
            </div>
            {orden.items.map((i) => (
              <div key={i.id} className="flex justify-between border-b border-gray-100 py-2 text-sm text-gray-700">
                <span>
                  {i.descripcion} x{i.cantidad}
                </span>
                <span>S/ {(i.cantidad * i.precio).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-2 font-semibold text-gray-900">
              <span>Total</span>
              <span>S/ {total.toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Historial de avances */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-gray-900">Historial de avances</h2>
          <ol className="space-y-3">
            {orden.historial.map((h) => (
              <li key={h.id} className="border-l-2 border-indigo-600 pl-3">
                <p className="text-xs font-semibold text-indigo-600">{ESTADO_TEXTO[h.estadoNuevo]}</p>
                <p className="text-sm text-gray-800">{h.nota}</p>
                <p className="text-xs text-gray-500">{fechaHora(h.createdAt)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(mensaje)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white"
          >
            Consultar por WhatsApp
          </a>
          <Link href="/seguimiento" className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700">
            Consultar otra orden
          </Link>
        </div>
      </div>
    </div>
  );
}
