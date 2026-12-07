// Comprobante de la orden con código QR (HU-04 / HU-06)
import BotonImprimir from "@/components/cym/boton-imprimir";
import { requerirSesion } from "@/lib/auth";
import { LogoCym } from "@/components/cym/logo-cym";
import { DIRECCION_TIENDA, ESTADO_TEXTO, fechaHora, HORARIO_TIENDA, numeroOrden, TIPO_TEXTO } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comprobante de orden" };

type Props = { params: Promise<{ id: string }> };

export default async function ComprobantePage({ params }: Props) {
  await requerirSesion();
  const { id } = await params;

  const orden = await prisma.orden.findUnique({ where: { id: Number(id) }, include: { cliente: true } });
  if (!orden) notFound();

  // URL pública de seguimiento según el dominio actual (localhost o Vercel)
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const url = `${protocolo}://${host}/seguimiento/${orden.codigo}`;

  // El QR solo guarda el link de seguimiento
  const qr = await QRCode.toDataURL(url, { width: 160, margin: 1 });

  return (
    <div className="h-full overflow-y-auto bg-gray-100 p-4 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex justify-end print:hidden">
          <BotonImprimir />
        </div>

        <div className="rounded-xl bg-white p-8 text-sm text-gray-800 shadow print:shadow-none">
          <div className="flex items-start justify-between border-b pb-4">
            <div>
              <LogoCym className="h-12 w-auto" />
              <p className="mt-2 text-xs text-gray-500">CYM Computadoras e Ingeniería SAC · {DIRECCION_TIENDA} · WhatsApp: 959 378 700</p>
              <p className="text-xs text-gray-500">Horario: {HORARIO_TIENDA}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-gray-500">ORDEN DE SERVICIO / RMA</p>
              <p className="text-2xl font-bold text-red-700">{numeroOrden(orden.id)}</p>
              <p className="text-xs text-gray-500">Fecha: {fechaHora(orden.createdAt)}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-b py-4">
            <Campo t="Tipo de ingreso" v={TIPO_TEXTO[orden.tipo]} />
            <Campo t="Estado actual" v={orden.anulada ? "ANULADA" : ESTADO_TEXTO[orden.estado]} />
            <Campo t="Código de seguimiento" v={orden.codigo} />
          </div>

          <h3 className="mt-4 mb-2 text-xs font-bold text-red-700">1. DATOS DEL CLIENTE</h3>
          <div className="grid grid-cols-2 gap-3">
            <Campo t="Cliente / Razón social" v={orden.cliente.nombre} />
            <Campo t="DNI / RUC" v={orden.cliente.documento} />
            <Campo t="WhatsApp / Celular" v={orden.cliente.telefono} />
            <Campo t="Correo" v={orden.cliente.email ?? "No indicado"} />
          </div>

          <h3 className="mt-4 mb-2 text-xs font-bold text-red-700">2. EQUIPO O COMPONENTE</h3>
          <div className="grid grid-cols-2 gap-3">
            <Campo t="Equipo / Parte" v={orden.equipo} />
            <Campo t="Marca / Modelo" v={`${orden.marca} ${orden.modelo ?? ""}`} />
            <Campo t="N° de serie" v={orden.serie ?? "-"} />
            <Campo t="Estado físico inicial" v={orden.estadoFisico ?? "-"} />
            <Campo t="Accesorios dejados" v={orden.accesorios ?? "Ninguno"} />
          </div>

          <h3 className="mt-4 mb-2 text-xs font-bold text-red-700">3. FALLA REPORTADA / SERVICIO SOLICITADO</h3>
          <p className="rounded border p-3">{orden.falla}</p>

          <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
            <p className="font-semibold">Condiciones generales de recepción:</p>
            <p>1. Respaldo de información: CYM Computadoras no se responsabiliza por la pérdida de datos, software o archivos almacenados; el cliente declara haber realizado su copia de seguridad antes del ingreso.</p>
            <p>2. Diagnóstico y aprobación: todo presupuesto o resolución de garantía será notificado al WhatsApp registrado para su aprobación antes de proceder con la reparación.</p>
            <p>3. Garantía (RMA): sujeta a evaluación técnica. Equipos con daños físicos, humedad, manipulación externa o fallas de software no aplican a cobertura de garantía.</p>
            <p>4. Plazo de recojo: pasados 30 días calendario desde el aviso de entrega sin ser recogido, se cobrará almacenaje; pasados 90 días, la empresa no asume responsabilidad por el bien.</p>
            <p>Garantía de servicio técnico: 60 días por la misma falla. Garantía de producto: mantiene el plazo original de compra.</p>
          </div>

          <div className="mt-4 flex items-center justify-between rounded border border-red-200 bg-red-50 p-4">
            <div>
              <p className="font-semibold text-red-700">Escanee el QR o consulte en línea con su código o DNI/RUC:</p>
              <p className="text-xs break-all text-red-600">{url}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="QR de seguimiento" className="size-28" />
          </div>

          <div className="mt-12 grid grid-cols-2 gap-10 text-center text-xs">
            <p className="border-t pt-2">Firma del cliente</p>
            <p className="border-t pt-2">Recibido por CYM</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Campo({ t, v }: { t: string; v: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{t}</p>
      <p className="font-medium">{v}</p>
    </div>
  );
}
