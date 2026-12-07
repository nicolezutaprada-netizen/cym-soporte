// Página 404: se muestra cuando la dirección o la orden no existe
import MarcoPublico, { botonSecCls, tituloCls } from "@/components/cym/marco-publico";
import Link from "next/link";

export const metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <MarcoPublico logo={false} pie={false}>
      <div className="cym-e2 mx-auto max-w-xl py-10 text-center">
        <p className="font-mono text-sm font-semibold text-[#FCA5A5]">Error 404</p>
        <h1 className={`${tituloCls} mt-4`}>No encontramos esta página</h1>
        <p className="mt-6 text-lg leading-relaxed text-slate-400">
          La dirección no existe o el código de la orden es incorrecto. Revisa el código de tu comprobante e inténtalo de nuevo.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/seguimiento"
            className="inline-flex min-h-11 items-center rounded-xl bg-[#E5323B] px-5 text-sm font-semibold text-white transition hover:bg-[#C9252E]"
          >
            Consultar mi equipo
          </Link>
          <Link href="/login" className={botonSecCls}>
            Ir al inicio
          </Link>
        </div>
      </div>
    </MarcoPublico>
  );
}
