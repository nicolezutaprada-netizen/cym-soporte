// Gestión del equipo técnico (HU-02)
import { Avatar, Aviso, btnCls, Encabezado, inputCls, labelCls, Tarjeta } from "@/components/cym/ui";
import { cambiarEstadoTecnico, crearTecnico } from "@/lib/acciones";
import { requerirAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Equipo técnico" };

type Props = { searchParams: Promise<{ error?: string; ok?: string }> };

export default async function TecnicosPage({ searchParams }: Props) {
  const sesion = await requerirAdmin();
  const { error, ok } = await searchParams;

  // Usuarios con conteo de órdenes por estado
  const usuarios = await prisma.usuario.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    include: { ordenes: { where: { anulada: false }, select: { estado: true } } },
  });

  return (
    <>
      <Encabezado icono="tecnicos" titulo="Equipo técnico" subtitulo="Crea cuentas para los técnicos y administra su acceso." />

      <div className="cym-e2 grid gap-5 px-4 lg:grid-cols-3 lg:px-8">
        <Tarjeta titulo="Crear cuenta" icono="usuario" className="h-fit">
          {error === "correo" && <Aviso>Ya existe un usuario con ese correo.</Aviso>}
          {error === "datos" && <Aviso>Completa los datos. La contraseña debe tener mínimo 6 caracteres.</Aviso>}
          {ok && <Aviso tipo="ok">Usuario creado correctamente.</Aviso>}
          <form action={crearTecnico} className="space-y-3">
            <div>
              <label className={labelCls}>Nombre completo</label>
              <input name="nombre" required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Correo</label>
              <input name="email" type="email" required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Contraseña (mín. 6 caracteres)</label>
              <input name="password" type="password" minLength={6} required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Sucursal</label>
              <input name="sucursal" defaultValue="Principal" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Rol</label>
              <select name="rol" className={inputCls}>
                <option value="TECNICO">Técnico</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>
            <button className={`${btnCls} w-full`}>Crear usuario</button>
          </form>
        </Tarjeta>

        <Tarjeta titulo={`Usuarios registrados (${usuarios.length})`} icono="tecnicos" className="lg:col-span-2">
          <div className="space-y-3">
            {usuarios.map((u) => {
              const enCurso = u.ordenes.filter((o) => o.estado !== "ENTREGADO" && o.estado !== "LISTO_ENTREGA").length;
              const listas = u.ordenes.filter((o) => o.estado === "LISTO_ENTREGA").length;
              const entregadas = u.ordenes.filter((o) => o.estado === "ENTREGADO").length;
              return (
                <div key={u.id} className={`rounded-lg border border-card-border p-4 ${u.activo ? "" : "opacity-60"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar nombre={u.nombre} tamano="size-10 text-xs" />
                        <span
                          className={`absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full border-2 border-card-background ${u.activo ? "bg-emerald-500" : "bg-slate-400"}`}
                        />
                      </div>
                      <div>
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-text-primary">
                          {u.nombre}
                          <span
                            className="rounded-md border border-card-border px-1.5 py-0.5 text-[11px] font-medium text-text-secondary"
                          >
                            {u.rol === "ADMIN" ? "Administrador" : "Técnico"}
                          </span>
                          {!u.activo && (
                            <span className="rounded-md border border-red-200 px-1.5 py-0.5 text-[11px] font-medium text-red-700 dark:border-red-500/30 dark:text-red-300">Inactivo</span>
                          )}
                        </p>
                        <p className="text-xs text-text-tertiary">
                          {u.email} · {u.sucursal.startsWith("Sucursal") ? u.sucursal : `Sucursal ${u.sucursal}`}
                        </p>
                      </div>
                    </div>
                    {u.id !== sesion.id && (
                      <form action={cambiarEstadoTecnico}>
                        <input type="hidden" name="id" value={u.id} />
                        <button className="rounded-md border border-card-border px-2.5 py-1 text-xs font-medium text-text-primary transition hover:bg-background-gray-primary">
                          {u.activo ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
                    <Mini titulo="Asignadas" valor={u.ordenes.length} />
                    <Mini titulo="En curso" valor={enCurso} />
                    <Mini titulo="Listas" valor={listas} />
                    <Mini titulo="Entregadas" valor={entregadas} />
                  </div>
                  {/* Carga: porcentaje entregado */}
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-gray-primary">
                      <div
                        className="cym-barra h-full rounded-full bg-[#E5323B]"
                        style={{ width: `${u.ordenes.length ? (entregadas / u.ordenes.length) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-text-tertiary">
                      {u.ordenes.length ? Math.round((entregadas / u.ordenes.length) * 100) : 0}% entregado
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Tarjeta>
      </div>
    </>
  );
}

function Mini({ titulo, valor }: { titulo: string; valor: number }) {
  return (
    <div className="rounded-md border border-card-border py-2">
      <p className="font-mono text-base font-semibold text-text-primary tabular-nums">{valor}</p>
      <p className="text-text-tertiary">{titulo}</p>
    </div>
  );
}
