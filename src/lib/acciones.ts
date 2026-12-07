"use server";

// Acciones del servidor: se ejecutan al enviar los formularios
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cerrarSesion, crearSesion, requerirAdmin, requerirSesion, Sesion } from "./auth";
import { ESTADO_TEXTO, ESTADOS, Estado } from "./constantes";
import { prisma } from "./prisma";

// Lee un campo de texto del formulario sin espacios extra
function txt(form: FormData, campo: string) {
  return String(form.get(campo) ?? "").trim();
}

// Genera un código único tipo CYM-A1B2C3
function generarCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let codigo = "CYM-";
  for (let i = 0; i < 6; i++) codigo += letras[Math.floor(Math.random() * letras.length)];
  return codigo;
}

// Verifica que el técnico solo toque sus propias órdenes
async function obtenerOrdenPermitida(ordenId: number, sesion: Sesion) {
  const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
  if (!orden) throw new Error("Orden no encontrada");
  if (sesion.rol === "TECNICO" && orden.tecnicoId !== sesion.id) {
    throw new Error("No tienes permiso sobre esta orden");
  }
  // Una orden anulada ya no se puede modificar
  if (orden.anulada) redirect(`/ordenes/${ordenId}?error=anulada`);
  return orden;
}

// Toma las fotos (data URL) del formulario, máximo 6 por envío
function leerFotos(form: FormData) {
  return form
    .getAll("fotos")
    .map(String)
    .filter((f) => f.startsWith("data:image/"))
    .slice(0, 6);
}

// ---------- LOGIN ----------

export async function iniciarSesion(form: FormData) {
  const email = txt(form, "email").toLowerCase();
  const password = txt(form, "password");

  const usuario = await prisma.usuario.findUnique({ where: { email } });

  // Credenciales incorrectas o usuario desactivado
  if (!usuario || !usuario.activo || !(await bcrypt.compare(password, usuario.password))) {
    redirect("/login?error=1");
  }

  await crearSesion({ id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol });
  redirect(usuario.rol === "ADMIN" ? "/" : "/ordenes");
}

export async function salir() {
  await cerrarSesion();
  redirect("/login");
}

// ---------- TÉCNICOS ----------

export async function crearTecnico(form: FormData) {
  await requerirAdmin();

  const nombre = txt(form, "nombre");
  const email = txt(form, "email").toLowerCase();
  const password = txt(form, "password");
  const sucursal = txt(form, "sucursal") || "Principal";
  const rol = txt(form, "rol") === "ADMIN" ? "ADMIN" : "TECNICO";

  if (!nombre || !email || password.length < 6) redirect("/tecnicos?error=datos");

  const existe = await prisma.usuario.findUnique({ where: { email } });
  if (existe) redirect("/tecnicos?error=correo");

  await prisma.usuario.create({
    data: { nombre, email, sucursal, rol, password: await bcrypt.hash(password, 10) },
  });

  revalidatePath("/tecnicos");
  redirect("/tecnicos?ok=1");
}

export async function cambiarEstadoTecnico(form: FormData) {
  const sesion = await requerirAdmin();
  const id = Number(form.get("id"));
  if (id === sesion.id) redirect("/tecnicos"); // no puede desactivarse a sí mismo

  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (usuario) {
    await prisma.usuario.update({ where: { id }, data: { activo: !usuario.activo } });
  }
  revalidatePath("/tecnicos");
}

// ---------- ÓRDENES ----------

export async function crearOrden(form: FormData) {
  const sesion = await requerirAdmin();

  const documento = txt(form, "documento");
  const nombre = txt(form, "nombre");
  const telefono = txt(form, "telefono");
  const email = txt(form, "email") || null;
  const equipo = txt(form, "equipo");
  const marca = txt(form, "marca");
  const falla = txt(form, "falla");

  // Campos obligatorios
  if (!documento || !nombre || !telefono || !equipo || !marca || !falla) {
    redirect("/ordenes/nueva?error=1");
  }

  // Reutiliza el cliente si el DNI/RUC ya existe
  const cliente = await prisma.cliente.upsert({
    where: { documento },
    update: { nombre, telefono, email },
    create: { documento, nombre, telefono, email },
  });

  // Código único (reintenta si se repite)
  let codigo = generarCodigo();
  while (await prisma.orden.findUnique({ where: { codigo } })) codigo = generarCodigo();

  const tecnicoId = Number(form.get("tecnicoId")) || null;

  const orden = await prisma.orden.create({
    data: {
      codigo,
      tipo: txt(form, "tipo") === "GARANTIA" ? "GARANTIA" : "SERVICIO",
      reingreso: form.get("reingreso") === "on",
      clienteId: cliente.id,
      equipo,
      marca,
      modelo: txt(form, "modelo") || null,
      serie: txt(form, "serie") || null,
      accesorios: txt(form, "accesorios") || null,
      estadoFisico: txt(form, "estadoFisico") || null,
      falla,
      sucursal: txt(form, "sucursal") || "Principal",
      tecnicoId,
      fotos: { create: leerFotos(form).map((data) => ({ data, etapa: "Recepción", usuario: sesion.nombre })) },
      historial: {
        create: {
          estadoNuevo: "INGRESADO",
          nota: `Equipo ingresado en recepción. Falla reportada: ${falla}`,
          usuario: sesion.nombre,
        },
      },
    },
  });

  revalidatePath("/ordenes");
  redirect(`/ordenes/${orden.id}?nueva=1`);
}

export async function asignarTecnico(form: FormData) {
  const sesion = await requerirAdmin();
  const ordenId = Number(form.get("ordenId"));
  const tecnicoId = Number(form.get("tecnicoId")) || null;
  const sucursal = txt(form, "sucursal") || "Principal";
  const motivo = txt(form, "motivo");

  const orden = await prisma.orden.findUnique({ where: { id: ordenId }, include: { tecnico: true } });
  if (!orden || orden.anulada) return;

  const nuevo = tecnicoId ? await prisma.usuario.findUnique({ where: { id: tecnicoId } }) : null;
  const esTransferencia = orden.tecnicoId !== null && orden.tecnicoId !== tecnicoId;

  let nota = nuevo ? `Orden asignada a ${nuevo.nombre} (sucursal ${sucursal})` : "Orden sin técnico asignado";
  if (esTransferencia) nota = `Transferida de ${orden.tecnico?.nombre} a ${nuevo?.nombre ?? "sin técnico"} (sucursal ${sucursal})`;
  if (motivo) nota += `. Motivo: ${motivo}`;

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      tecnicoId,
      sucursal,
      historial: {
        create: { estadoAnterior: orden.estado, estadoNuevo: orden.estado, nota, usuario: sesion.nombre },
      },
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
}

export async function cambiarEstado(form: FormData) {
  const sesion = await requerirSesion();
  const ordenId = Number(form.get("ordenId"));
  const estado = txt(form, "estado") as Estado;
  const nota = txt(form, "nota");
  const diagnostico = txt(form, "diagnostico");
  const causa = txt(form, "causaGarantia");

  const orden = await obtenerOrdenPermitida(ordenId, sesion);

  if (!ESTADOS.includes(estado)) return;
  // La nota de avance es obligatoria
  if (!nota) redirect(`/ordenes/${ordenId}?error=nota`);
  // Solo el admin entrega el equipo
  if (estado === "ENTREGADO" && sesion.rol !== "ADMIN") redirect(`/ordenes/${ordenId}?error=entrega`);

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      estado,
      diagnostico: diagnostico || orden.diagnostico,
      causaGarantia:
        causa === "MAL_USO" || causa === "SOFTWARE" || causa === "DEFECTO_FABRICA" ? causa : orden.causaGarantia,
      entregadoAt: estado === "ENTREGADO" ? new Date() : orden.entregadoAt,
      historial: {
        create: { estadoAnterior: orden.estado, estadoNuevo: estado, nota, usuario: sesion.nombre },
      },
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
  // Después de cambiar el estado se ofrece avisar al cliente por WhatsApp
  redirect(`/ordenes/${ordenId}?avisar=1`);
}

// ---------- COTIZACIÓN ----------

export async function agregarItem(form: FormData) {
  const sesion = await requerirSesion();
  const ordenId = Number(form.get("ordenId"));
  const orden = await obtenerOrdenPermitida(ordenId, sesion);

  // Solo se cotiza después del diagnóstico
  if (!orden.diagnostico) redirect(`/ordenes/${ordenId}?error=diagnostico`);

  const descripcion = txt(form, "descripcion");
  const cantidad = Math.max(1, Number(form.get("cantidad")) || 1);
  const precio = Math.max(0, Number(form.get("precio")) || 0);
  if (!descripcion) return;

  await prisma.itemCotizacion.create({ data: { ordenId, descripcion, cantidad, precio } });
  await prisma.orden.update({ where: { id: ordenId }, data: { estadoCotizacion: "PENDIENTE" } });

  revalidatePath(`/ordenes/${ordenId}`);
}

export async function eliminarItem(form: FormData) {
  const sesion = await requerirSesion();
  const id = Number(form.get("id"));
  const ordenId = Number(form.get("ordenId"));
  await obtenerOrdenPermitida(ordenId, sesion);

  await prisma.itemCotizacion.delete({ where: { id } });
  const quedan = await prisma.itemCotizacion.count({ where: { ordenId } });
  if (quedan === 0) {
    await prisma.orden.update({ where: { id: ordenId }, data: { estadoCotizacion: "SIN_COTIZACION" } });
  }
  revalidatePath(`/ordenes/${ordenId}`);
}

export async function responderCotizacion(form: FormData) {
  const sesion = await requerirAdmin();
  const ordenId = Number(form.get("ordenId"));
  const acepta = form.get("respuesta") === "ACEPTADA";

  const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
  if (!orden || orden.anulada) return;

  // Si acepta pasa a reparación; si rechaza queda listo para devolver sin reparar
  const nuevoEstado = acepta ? "EN_REPARACION" : "LISTO_ENTREGA";

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      estadoCotizacion: acepta ? "ACEPTADA" : "RECHAZADA",
      estado: nuevoEstado,
      historial: {
        create: {
          estadoAnterior: orden.estado,
          estadoNuevo: nuevoEstado,
          nota: acepta
            ? "El cliente aceptó la cotización. Se inicia la reparación."
            : `El cliente rechazó la cotización. ${ESTADO_TEXTO.LISTO_ENTREGA} sin reparación.`,
          usuario: sesion.nombre,
        },
      },
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
}

// ---------- FOTOS ----------

export async function agregarFotos(form: FormData) {
  const sesion = await requerirSesion();
  const ordenId = Number(form.get("ordenId"));
  const orden = await obtenerOrdenPermitida(ordenId, sesion);
  const fotos = leerFotos(form);
  if (fotos.length === 0) return;

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      fotos: { create: fotos.map((data) => ({ data, etapa: "Seguimiento técnico", usuario: sesion.nombre })) },
      historial: {
        create: {
          estadoAnterior: orden.estado,
          estadoNuevo: orden.estado,
          nota: `Se adjuntaron ${fotos.length} foto(s) de evidencia.`,
          usuario: sesion.nombre,
        },
      },
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
}

// Solo el admin quita una foto (ej. subida por error); queda en el historial
export async function eliminarFoto(form: FormData) {
  const sesion = await requerirAdmin();
  const fotoId = Number(form.get("fotoId"));
  const ordenId = Number(form.get("ordenId"));

  const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
  if (!orden) return;
  // En una orden anulada no se cambia nada
  if (orden.anulada) redirect(`/ordenes/${ordenId}?error=anulada`);

  // Borra solo si la foto pertenece a esta orden
  const borradas = await prisma.foto.deleteMany({ where: { id: fotoId, ordenId } });
  if (borradas.count === 0) return;

  await prisma.historial.create({
    data: {
      ordenId,
      estadoAnterior: orden.estado,
      estadoNuevo: orden.estado,
      nota: "Se eliminó una foto de evidencia.",
      usuario: sesion.nombre,
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
}

// ---------- ANULAR ----------

// Solo el admin anula: la orden no se borra, queda marcada con el motivo
export async function anularOrden(form: FormData) {
  const sesion = await requerirAdmin();
  const ordenId = Number(form.get("ordenId"));
  const motivo = txt(form, "motivo");

  const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
  if (!orden || orden.anulada) return;
  // El motivo es obligatorio
  if (!motivo) redirect(`/ordenes/${ordenId}?error=motivo`);
  // Un equipo ya entregado no se anula
  if (orden.estado === "ENTREGADO") redirect(`/ordenes/${ordenId}?error=entregada`);

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      anulada: true,
      motivoAnulacion: motivo,
      anuladaAt: new Date(),
      historial: {
        create: {
          estadoAnterior: orden.estado,
          estadoNuevo: orden.estado,
          nota: `Orden anulada. Motivo: ${motivo}`,
          usuario: sesion.nombre,
        },
      },
    },
  });

  revalidatePath(`/ordenes/${ordenId}`);
  redirect(`/ordenes/${ordenId}`);
}

// ---------- CAJA ----------

// Caja cobra según la liquidación y entrega el equipo (cierra la orden)
export async function cobrarYEntregar(form: FormData) {
  const sesion = await requerirAdmin();
  const ordenId = Number(form.get("ordenId"));
  const monto = Math.max(0, Number(form.get("monto")) || 0);
  const metodo = txt(form, "metodo") || "Efectivo";

  const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
  // Solo se cobran órdenes listas para entrega y no anuladas
  if (!orden || orden.anulada || orden.estado !== "LISTO_ENTREGA") return;

  await prisma.orden.update({
    where: { id: ordenId },
    data: {
      estado: "ENTREGADO",
      entregadoAt: new Date(),
      montoCobrado: monto,
      metodoPago: metodo,
      historial: {
        create: {
          estadoAnterior: orden.estado,
          estadoNuevo: "ENTREGADO",
          nota: `Equipo entregado al cliente. Cobrado en caja: S/ ${monto.toFixed(2)} (${metodo}).`,
          usuario: sesion.nombre,
        },
      },
    },
  });

  revalidatePath("/caja");
  redirect(`/caja?cobrado=${ordenId}`);
}
