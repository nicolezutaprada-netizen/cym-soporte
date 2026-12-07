// Formulario de recepción (HU-03): reemplaza la ficha en papel
import SelectorFotos from "@/components/cym/selector-fotos";
import { Aviso, btnCls, btnSecCls, Encabezado, inputCls, labelCls, Tarjeta } from "@/components/cym/ui";
import { crearOrden } from "@/lib/acciones";
import { requerirAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registrar ingreso" };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NuevaOrdenPage({ searchParams }: Props) {
  await requerirAdmin();
  const { error } = await searchParams;
  const tecnicos = await prisma.usuario.findMany({ where: { activo: true, rol: "TECNICO" }, orderBy: { nombre: "asc" } });

  return (
    <>
      <Encabezado volver="/ordenes" icono="mas" titulo="Registrar ingreso de equipo" subtitulo="Formato de recepción — CYM Computadoras e Ingeniería" />

      <div className="px-4 lg:px-8">
        {error && <Aviso>Completa todos los campos obligatorios (*).</Aviso>}

        <form action={crearOrden} className="cym-e2 space-y-5">
          <Tarjeta titulo="Tipo de ingreso" icono="ordenes">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelCls}>Tipo *</label>
                <select name="tipo" className={inputCls}>
                  <option value="SERVICIO">Servicio técnico (taller)</option>
                  <option value="GARANTIA">Garantía (RMA)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Asignar técnico</label>
                <select name="tecnicoId" className={inputCls}>
                  <option value="">-- Sin asignar aún --</option>
                  {tecnicos.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre} ({t.sucursal})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Sucursal</label>
                <input name="sucursal" defaultValue="Principal" className={inputCls} />
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm text-text-secondary">
              <input type="checkbox" name="reingreso" /> Es reingreso por garantía de servicio (dentro de 60 días)
            </label>
          </Tarjeta>

          <Tarjeta titulo="1. Datos del cliente" icono="usuario">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <label className={labelCls}>DNI / RUC *</label>
                <input name="documento" required className={inputCls} placeholder="12345678" />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Cliente / Razón social *</label>
                <input name="nombre" required className={inputCls} placeholder="Nombre completo o empresa" />
              </div>
              <div>
                <label className={labelCls}>WhatsApp / Celular *</label>
                <input name="telefono" required className={inputCls} placeholder="987654321" />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Correo (opcional)</label>
                <input name="email" type="email" className={inputCls} placeholder="cliente@correo.com" />
              </div>
            </div>
          </Tarjeta>

          <Tarjeta titulo="2. Equipo o componente" icono="equipo">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <label className={labelCls}>Equipo / Parte *</label>
                <input name="equipo" required className={inputCls} placeholder="Laptop, PC, impresora..." />
              </div>
              <div>
                <label className={labelCls}>Marca *</label>
                <input name="marca" required className={inputCls} placeholder="Lenovo, HP, Epson..." />
              </div>
              <div>
                <label className={labelCls}>Modelo</label>
                <input name="modelo" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>N° de serie</label>
                <input name="serie" className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Accesorios dejados</label>
                <input name="accesorios" className={inputCls} placeholder="Cargador, mochila, cable de poder..." />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Estado físico inicial</label>
                <input name="estadoFisico" className={inputCls} placeholder="Buen estado, golpes, rayones..." />
              </div>
            </div>
          </Tarjeta>

          <Tarjeta titulo="3. Falla reportada / servicio solicitado" icono="llave">
            <textarea name="falla" required rows={4} className={inputCls} placeholder="Describe el problema que reporta el cliente" />
          </Tarjeta>

          <Tarjeta titulo="4. Fotos de recepción (estado físico, serie, accesorios)" icono="camara">
            <SelectorFotos />
          </Tarjeta>

          <div className="flex gap-3">
            <button className={btnCls}>Guardar orden y generar código</button>
            <Link href="/ordenes" className={btnSecCls}>
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
