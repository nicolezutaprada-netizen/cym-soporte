# CYM Soporte Técnico y Garantías

Módulo web de servicio técnico y garantías (RMA) para **CM Computadoras e Ingeniería** (Trujillo, Perú).

Reemplaza la hoja de orden de servicio en papel y permite que el cliente consulte el estado de su equipo sin llamar a la tienda.

**Demo:** https://cym-soporte.vercel.app

## Funcionalidades

**Personal de la tienda**
- Inicio de sesión con JWT y dos roles: Administrador y Técnico.
- Panel general con órdenes por tipo, por estado y porcentaje de avance.
- Registro de órdenes de servicio o garantía con los datos del cliente, del equipo, accesorios, estado físico, falla reportada y fotos.
- Código de seguimiento único (`CYM-XXXXXX`) y comprobante imprimible con QR.
- Cambio de estado con diagnóstico, nota de avance e historial completo.
- Cotización de repuestos y mano de obra (solo después del diagnóstico), con aprobación o rechazo del cliente.
- Garantías clasificadas por causa: mal uso, software o defecto de fábrica.
- Asignación y transferencia de órdenes entre técnicos y sucursales.
- Gestión de técnicos: crear, activar y desactivar.
- Fotos de evidencia del equipo en la recepción y durante la reparación.
- Aviso al cliente por WhatsApp.

**Cliente**
- Consulta del estado de su equipo con el código de orden o su DNI/RUC, sin crear cuenta.
- Acceso directo escaneando el QR del comprobante.
- Barra de progreso, cotización e historial de avances.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions) |
| Base de datos | PostgreSQL en Neon |
| ORM | Prisma 6 |
| Autenticación | JWT (jose) + bcryptjs |
| Interfaz | Plantilla NextAdmin + Tailwind CSS |
| Despliegue | Vercel |

## Instalación local

```bash
git clone https://github.com/nicolezutaprada-netizen/cym-soporte.git
cd cym-soporte
npm install
```

Crear un archivo `.env` en la raíz:

```env
DATABASE_URL="postgresql://usuario:clave@host/neondb?sslmode=require"
JWT_SECRET="un-texto-largo-y-secreto"
```

Crear las tablas y los usuarios iniciales:

```bash
npx prisma db push
npm run seed
npm run dev
```

Abrir http://localhost:3000/login

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@cym.pe | admin123 |
| Técnico | tecnico@cym.pe | admin123 |

## Estructura principal

```
prisma/schema.prisma           Modelo de datos (usuarios, clientes, órdenes, historial, cotización, fotos)
src/lib/acciones.ts            Lógica del servidor (Server Actions)
src/lib/auth.ts                Sesión con JWT
src/app/(with-layouts)/        Panel, órdenes y técnicos (área privada)
src/app/seguimiento/           Consulta pública del cliente
src/app/comprobante/[id]/      Comprobante con QR
```

## Proyecto académico

Proyecto final del curso **Code 301n7 – Fullstack**.
