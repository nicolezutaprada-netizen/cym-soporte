// Inicio de sesión del personal (HU-01) + consulta rápida para clientes
import { btnCls, inputCls, labelCls } from "@/components/cym/ui";
import { iniciarSesion } from "@/lib/acciones";
import { obtenerSesion } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = { title: "Iniciar sesión" };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  // Si ya está logueado, va directo al panel
  if (await obtenerSesion()) redirect("/");
  const { error } = await searchParams;

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4">
      <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
        {/* Presentación */}
        <div className="text-white">
          <p className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs">Plataforma de taller y garantías</p>
          <h1 className="text-4xl font-bold leading-tight">Control total en Soporte Técnico y RMA</h1>
          <p className="mt-4 text-white/70">
            Sistema de CYM Computadoras e Ingeniería SAC para recepción de equipos, seguimiento técnico en tiempo real,
            cotizaciones y atención al cliente.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-white/80">
            <li>✔ Servicio técnico con diagnóstico y cotización</li>
            <li>✔ Gestión de garantías (RMA) por causa</li>
            <li>✔ Seguimiento del cliente con código o QR</li>
          </ul>
        </div>

        <div className="space-y-4">
          {/* Login del personal */}
          <form action={iniciarSesion} className="space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">CYM Computadoras</h2>
              <p className="text-sm text-gray-500">Acceso del personal</p>
            </div>
            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Usuario o contraseña incorrectos.</p>
            )}
            <div>
              <label className={labelCls}>Correo electrónico</label>
              <input name="email" type="email" required className={inputCls} placeholder="admin@cym.pe" />
            </div>
            <div>
              <label className={labelCls}>Contraseña</label>
              <input name="password" type="password" required className={inputCls} />
            </div>
            <button className={`${btnCls} w-full`}>Ingresar al panel</button>
          </form>

          {/* Consulta para clientes, sin login */}
          <form action="/seguimiento" className="rounded-2xl bg-white/10 p-4 text-white">
            <p className="mb-2 text-sm">¿Eres cliente? Rastrea tu equipo</p>
            <div className="flex gap-2">
              <input
                name="q"
                required
                placeholder="Código (CYM-XXXXXX) o DNI/RUC"
                className="w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-gray-900"
              />
              <button className="rounded-lg bg-white px-4 text-sm font-medium text-gray-900">Consultar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
