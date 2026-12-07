// Marco de las páginas públicas: fondo oscuro con cuadrícula en movimiento, barra superior y pie
import { fuenteTitulos } from "@/lib/fuentes";
import Link from "next/link";
import { ReactNode } from "react";

// Marca: cuadro índigo con las iniciales + nombre
export function Logo() {
  return (
    <Link href="/login" className="flex min-w-0 items-center gap-3">
      <span
        className={`${fuenteTitulos.className} flex size-10 items-center justify-center rounded-[10px] bg-[#E5323B] text-[15px] font-bold text-white`}
      >
        CYM
      </span>
      <span className="leading-tight">
        <span className={`${fuenteTitulos.className} block font-semibold whitespace-nowrap text-white`}>CYM Computadoras</span>
        <span className="hidden text-xs text-slate-400 sm:block">Soporte técnico y garantías</span>
      </span>
    </Link>
  );
}

// Botón redondo solo con flecha para regresar
export function BotonVolver({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Volver"
      title="Volver"
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
    </Link>
  );
}

// Etiqueta de estado para las páginas públicas
export function EstadoPublico({ texto, color }: { estado?: string; texto: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-200">
      <span className="size-1.5 rounded-full" style={{ background: color }} />
      {texto}
    </span>
  );
}

// Clases comunes
export const tarjetaCls = "rounded-2xl border border-white/10 bg-white/[.04]";
export const campoCls =
  "h-14 w-full rounded-xl border border-white/10 bg-white px-4 text-[15px] text-slate-900 placeholder:text-slate-500 outline-none focus:ring-4 focus:ring-[#E5323B]/40";
export const botonSecCls =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-medium text-slate-200 transition hover:bg-white/10";
export const tituloCls = `${fuenteTitulos.className} text-4xl leading-[1.05] font-bold tracking-tight text-white sm:text-5xl lg:text-[56px]`;

type Enlace = { href: string; texto: string };

type Props = {
  children: ReactNode;
  enlaces?: Enlace[]; // botones a la derecha de la barra superior
  logo?: boolean; // muestra el logo arriba a la izquierda
  pie?: boolean; // muestra el pie de página
};

export default function MarcoPublico({ children, enlaces = [], logo = true, pie = true }: Props) {
  return (
    <div className="cym-fondo relative h-full overflow-x-hidden overflow-y-auto text-slate-200">
      {/* Luces de fondo que flotan */}
      <div className="cym-orbe -top-24 -left-20 size-[460px] bg-[#E5323B]/35" />
      <div className="cym-orbe right-[-60px] bottom-0 size-[380px] bg-sky-400/20" style={{ animationDelay: "-7s" }} />

      <div className="relative flex min-h-full flex-col">
        {/* Barra superior: solo si hay logo o enlaces */}
        {(logo || enlaces.length > 0) && (
          <header className="cym-e1 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-6 sm:px-8">
            {logo ? <Logo /> : <span />}
            <nav className="flex items-center gap-1 text-sm">
              {enlaces.map((e) => (
                <Link
                  key={e.href}
                  href={e.href}
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-3 text-sm font-medium whitespace-nowrap text-slate-200 transition hover:bg-white/10 sm:px-4"
                >
                  {e.texto}
                </Link>
              ))}
            </nav>
          </header>
        )}

        <main
          className={`mx-auto w-full max-w-6xl flex-1 px-5 pb-16 sm:px-8 ${logo || enlaces.length > 0 ? "pt-6 lg:pt-12" : "pt-10 lg:pt-20"}`}
        >
          {children}
        </main>

        {pie && (
          <footer className="mx-auto w-full max-w-6xl border-t border-white/10 px-5 py-6 text-[13px] text-slate-400 sm:px-8">
            © {new Date().getFullYear()} CYM Computadoras e Ingeniería SAC
          </footer>
        )}
      </div>
    </div>
  );
}
