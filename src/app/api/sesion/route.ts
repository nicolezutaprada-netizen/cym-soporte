// Devuelve los datos del usuario logueado (para el encabezado)
import { obtenerSesion } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const sesion = await obtenerSesion();
  return NextResponse.json(sesion);
}
