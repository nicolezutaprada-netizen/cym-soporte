// Devuelve una foto como imagen (solo para usuarios logueados)
import { obtenerSesion } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await obtenerSesion())) return new Response("No autorizado", { status: 401 });

  const { id } = await params;
  const foto = await prisma.foto.findUnique({ where: { id: Number(id) } });
  if (!foto) return new Response("No encontrada", { status: 404 });

  // data:image/jpeg;base64,XXXX -> tipo + bytes
  const [cabecera, base64] = foto.data.split(",");
  const tipo = cabecera.match(/data:(.*);base64/)?.[1] ?? "image/jpeg";

  return new Response(Buffer.from(base64, "base64"), {
    headers: { "Content-Type": tipo, "Cache-Control": "private, max-age=86400" },
  });
}
