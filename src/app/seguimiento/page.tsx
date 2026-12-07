// Consulta pública del estado del equipo (HU-13), sin iniciar sesión
import { EstadoBadge } from "@/components/cym/ui";
import { fechaHora, numeroOrden } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Seguimiento de equipo" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SeguimientoPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim().toUpperCase();

  // Si escribió un código válido, va directo al detalle
  if (q.startsWith("CYM-")) {
    const orden = await prisma.orden.findUnique({ where: { codigo: q } });
    if (orden) redirect(`/seguimiento/${orden.codigo}`);
  }

  // Si escribió un DNI/RUC, lista sus órdenes
  const ordenes = q
    ? await prisma.orden.findMany({
        where: { cliente: { documento: q } },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="h-full overflow-y-auto bg-gray-50 p-4">
      <div className="mx-auto max-w-2xl py-10">
        <h1 className="text-2xl font-bold text-gray-900">CYM Computadoras · Seguimiento</h1>
        <p className="mb-6 text-sm text-gray-500">Consulta el estado de tu equipo con tu código de orden o tu DNI/RUC.</p>

        <form className="mb-6 flex gap-2">
          <input
            name="q"
            defaultValue={q}
            required
            placeholder="CYM-XXXXXX o DNI/RUC"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          />
          <button className="rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white">Consultar</button>
        </form>

        {q && ordenes.length === 0 && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">Orden no encontrada. Verifica el código o el DNI/RUC.</p>
        )}

        <div className="space-y-3">
          {ordenes.map((o) => (
            <Link
              key={o.id}
              href={`/seguimiento/${o.codigo}`}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 hover:shadow"
            >
              <div>
                <p className="font-medium text-gray-900">
                  {numeroOrden(o.id)} · {o.equipo} {o.marca}
                </p>
                <p className="text-xs text-gray-500">Ingreso: {fechaHora(o.createdAt)}</p>
              </div>
              <EstadoBadge estado={o.estado} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
