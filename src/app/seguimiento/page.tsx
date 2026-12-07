// Consulta pública del estado del equipo (HU-13), sin iniciar sesión
import { BotonBuscar } from "@/components/cym/boton-carga";
import MarcoPublico, { BotonVolver, EstadoPublico, tarjetaCls, tituloCls } from "@/components/cym/marco-publico";
import { VistaCliente } from "@/components/cym/vista-previa";
import { ESTADO_PUNTO, ESTADO_TEXTO, fechaHora, numeroOrden, WHATSAPP_TIENDA } from "@/lib/constantes";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consultar estado de equipo" };

type Props = { searchParams: Promise<{ q?: string }> };

// Pasos de "cómo funciona"
const PASOS = [
  { titulo: "Ubica tu código", texto: "Está en tu comprobante (CYM-XXXXXX). También sirve tu DNI/RUC.", icono: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6" },
  { titulo: "Consulta", texto: "Escríbelo arriba o escanea el QR impreso con tu celular.", icono: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5" },
  { titulo: "Revisa el avance", texto: "Mira el estado, la cotización y el historial de tu equipo.", icono: "M20 6 9 17l-5-5" },
];

export default async function SeguimientoPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim().toUpperCase();

  // Código válido: va directo al detalle
  if (q.startsWith("CYM-")) {
    const orden = await prisma.orden.findUnique({ where: { codigo: q } });
    if (orden) redirect(`/seguimiento/${orden.codigo}`);
  }

  // DNI/RUC: lista sus órdenes
  const ordenes = q
    ? await prisma.orden.findMany({ where: { cliente: { documento: q } }, orderBy: { createdAt: "desc" } })
    : [];

  const mensaje = encodeURIComponent(`Hola, no encuentro mi orden con el dato: ${q}. ¿Me pueden ayudar?`);

  return (
    <MarcoPublico logo={false} pie={false}>
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Izquierda: título, buscador y resultados */}
        <section className="cym-e2 min-w-0">
          <BotonVolver href={q ? "/seguimiento" : "/login"} />
          <h1 className={`${tituloCls} mt-6`}>¿Cómo va tu equipo?</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
            Escribe el código de tu comprobante o tu DNI/RUC. También puedes escanear el QR impreso.
          </p>

          {/* key: reinicia el botón de carga en cada búsqueda */}
          <form key={q} className="mt-9 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)]">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3 text-slate-500">
              <svg className="hidden sm:block" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="sr-only">Código o DNI/RUC</span>
              <input
                name="q"
                defaultValue={q}
                required
                placeholder="Código o DNI/RUC"
                className="h-12 min-w-0 flex-1 border-0 bg-transparent text-base text-slate-900 outline-none focus:ring-0"
              />
            </label>
            <BotonBuscar texto="Consultar" textoCarga="Buscando…" className="h-12 shrink-0 px-4 text-[15px] sm:px-7" />
          </form>

          {/* No encontrada */}
          {q && ordenes.length === 0 && (
            <div className={`${tarjetaCls} mt-6 max-w-xl p-6`}>
              <p className="font-semibold text-white">No encontramos órdenes para «{q}»</p>
              <p className="mt-1 text-sm text-slate-400">
                Revisa que el código o el DNI/RUC coincida con tu comprobante. Si el problema sigue, escríbenos y te ayudamos.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_TIENDA}?text=${mensaje}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Escribir por WhatsApp
              </a>
            </div>
          )}

          {/* Órdenes del DNI/RUC */}
          {ordenes.length > 0 && (
            <div className={`${tarjetaCls} mt-6 max-w-xl overflow-hidden`}>
              <p className="border-b border-white/10 px-5 py-3 text-xs font-medium text-slate-400">
                {ordenes.length} {ordenes.length === 1 ? "orden encontrada" : "órdenes encontradas"}
              </p>
              <ul className="divide-y divide-white/10">
                {ordenes.map((o) => (
                  <li key={o.id}>
                    <Link href={`/seguimiento/${o.codigo}`} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {o.equipo} {o.marca}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-400">
                          {numeroOrden(o.id)} · {fechaHora(o.createdAt)}
                        </p>
                      </div>
                      {o.anulada ? (
                        <EstadoPublico texto="Anulada" color="#EF4444" />
                      ) : (
                        <EstadoPublico texto={ESTADO_TEXTO[o.estado]} color={ESTADO_PUNTO[o.estado]} />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!q && (
            <p className="mt-8 max-w-xl border-t border-white/10 pt-6 text-sm text-slate-400">
              ¿Necesitas ayuda?{" "}
              <a
                href={`https://wa.me/${WHATSAPP_TIENDA}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-[#E5323B] decoration-2 underline-offset-4 hover:text-red-200"
              >
                Escríbenos por WhatsApp
              </a>
            </p>
          )}
        </section>

        {/* Derecha: vista de ejemplo */}
        <section className="cym-e3 min-w-0">
          <VistaCliente />
        </section>
      </div>

      {/* Cómo funciona */}
      {!q && (
        <div className="cym-e4 mt-20 grid gap-4 sm:grid-cols-3">
          {PASOS.map((p, i) => (
            <div key={p.titulo} className={`cym-tarjeta ${tarjetaCls} p-6`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={p.icono} />
              </svg>
              <p className="mt-3 font-semibold text-white">
                {i + 1}. {p.titulo}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{p.texto}</p>
            </div>
          ))}
        </div>
      )}
    </MarcoPublico>
  );
}
