// Autenticación con JWT guardado en una cookie httpOnly
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Sesion = {
  id: number;
  nombre: string;
  email: string;
  rol: "ADMIN" | "TECNICO";
};

const COOKIE = "cym_session";
const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "cambia-esta-clave-secreta");

// Genera el token y lo guarda en la cookie
export async function crearSesion(sesion: Sesion) {
  const token = await new SignJWT({ ...sesion })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);

  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

// Lee y valida el token; devuelve null si no hay sesión válida
export async function obtenerSesion(): Promise<Sesion | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as Sesion;
  } catch {
    return null;
  }
}

export async function cerrarSesion() {
  const store = await cookies();
  store.delete(COOKIE);
}

// Exige estar logueado; si no, redirige al login
export async function requerirSesion() {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  return sesion;
}

// Exige rol ADMIN
export async function requerirAdmin() {
  const sesion = await requerirSesion();
  if (sesion.rol !== "ADMIN") redirect("/");
  return sesion;
}
