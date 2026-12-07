// Inicio de sesión del personal (HU-01)
import { BotonAccion } from "@/components/cym/boton-carga";
import CampoClave from "@/components/cym/campo-clave";
import MarcoPublico, { campoCls, tituloCls } from "@/components/cym/marco-publico";
import { VistaTaller } from "@/components/cym/vista-previa";
import { iniciarSesion } from "@/lib/acciones";
import { obtenerSesion } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = { title: "Iniciar sesión" };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  // Si ya está logueado, va directo al panel
  if (await obtenerSesion()) redirect("/");
  const { error } = await searchParams;

  return (
    <MarcoPublico logo={false}>
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Izquierda: título y formulario */}
        <section className="cym-e2 min-w-0">
          <h1 className={tituloCls}>
            Servicio técnico y garantías en un solo lugar
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
            Registra cada equipo, su diagnóstico, cotización y fotos. El cliente sigue el avance con el QR de su comprobante,
            sin llamar a la tienda.
          </p>

          <form action={iniciarSesion} className="mt-9 flex max-w-md flex-col gap-4">
            {error && (
              <p className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
                Usuario o contraseña incorrectos.
              </p>
            )}

            <label htmlFor="email" className="sr-only">
              Correo electrónico
            </label>
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="Correo electrónico *" className={campoCls} />

            <CampoClave />

            <BotonAccion texto="Ingresar al panel" textoCarga="Verificando…" className="mt-1 h-14 text-base" />

            <p className="text-center text-[13px] text-slate-500">Acceso exclusivo para administradores y técnicos de CYM.</p>
          </form>

          <p className="mt-8 max-w-md border-t border-white/10 pt-6 text-sm text-slate-400">
            ¿Dejaste un equipo en la tienda?{" "}
            <Link href="/seguimiento" className="font-semibold text-white underline decoration-[#E5323B] decoration-2 underline-offset-4 hover:text-red-200">
              Consulta su estado
            </Link>
          </p>
        </section>

        {/* Derecha: vista del sistema */}
        <section className="cym-e3 min-w-0">
          <VistaTaller />
        </section>
      </div>
    </MarcoPublico>
  );
}
