// Logo oficial de CYM Computadoras e Ingeniería (archivos en public/images)
/* eslint-disable @next/next/no-img-element */

// Logo completo: ícono + "CyM Computadoras e Ingeniería"
export function LogoCym({ className = "h-10 w-auto" }: { className?: string }) {
  return <img src="/images/logo-cym.png" alt="CYM Computadoras e Ingeniería" className={className} />;
}

// Solo el ícono (para el menú lateral cerrado)
export function IconoCym({ className = "h-8 w-auto" }: { className?: string }) {
  return <img src="/images/logo-cym-icono.png" alt="CYM" className={className} />;
}
