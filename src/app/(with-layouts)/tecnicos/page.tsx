// Gestión del equipo técnico (HU-02)
import { Aviso, btnCls, Encabezado, inputCls, labelCls, Tarjeta } from "@/components/cym/ui";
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
    include: { ordenes: { select: { estado: true } } },
  });

  return (
    <>
      <Encabezado titulo="Equipo técnico" subtitulo="Crea cuentas para los técnicos y administra su acceso." />

      <div className="grid gap-5 px-4 lg:grid-cols-3 lg:px-8">
        <Tarjeta titulo="Crear cuenta">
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

        <Tarjeta titulo={`Usuarios registrados (${usuarios.length})`} className="lg:col-span-2">
          <div className="space-y-3">
            {usuarios.map((u) => {
              const enCurso = u.ordenes.filter((o) => o.estado !== "ENTREGADO" && o.estado !== "LISTO_ENTREGA").length;
              const listas = u.ordenes.filter((o) => o.estado === "LISTO_ENTREGA").length;
              const entregadas = u.ordenes.filter((o) => o.estado === "ENTREGADO").length;
              return (
                <div key={u.id} className="rounded-xl border border-card-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-text-primary">
                        {u.nombre}{" "}
                        <span className="ml-1 rounded bg-background-gray-primary px-1.5 py-0.5 text-xs text-text-tertiary">
                          {u.rol === "ADMIN" ? "Administrador" : "Técnico"}
                        </span>
                        {!u.activo && <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700">Inactivo</span>}
                      </p>
                      <p className="text-xs text-text-tertiary">
                        {u.email} · Sucursal {u.sucursal}
                      </p>
                    </div>
                    {u.id !== sesion.id && (
                      <form action={cambiarEstadoTecnico}>
                        <input type="hidden" name="id" value={u.id} />
                        <button className="rounded-md border border-card-border px-3 py-1 text-xs text-text-primary">
                          {u.activo ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                    <Mini titulo="Asignadas" valor={u.ordenes.length} />
                    <Mini titulo="En curso" valor={enCurso} />
                    <Mini titulo="Listas" valor={listas} />
                    <Mini titulo="Entregadas" valor={entregadas} />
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
    <div className="rounded-lg bg-background-gray-primary py-2">
      <p className="text-text-tertiary">{titulo}</p>
      <p className="font-semibold text-text-primary">{valor}</p>
    </div>
  );
}
