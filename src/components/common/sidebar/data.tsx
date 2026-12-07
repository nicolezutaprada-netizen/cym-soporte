import type { ReactNode } from "react";
import { HomeIcon, TableIcon, UserGroupIcon, WindowIcon } from "./icon";

// Íconos simples para las opciones nuevas del menú
function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}
function CajaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </svg>
  );
}

// Tipos del menú (los subitems son opcionales)
type SubItem = { title: string; url: string };
type NavItem = { title: string; url?: string; icon: ReactNode; items: SubItem[] };
type NavSection = { label: string; items: NavItem[] };

// Menú lateral del sistema CYM
export const NAV_DATA: NavSection[] = [
  {
    label: "MENÚ PRINCIPAL",
    items: [
      { title: "Panel general", url: "/", icon: <HomeIcon />, items: [] },
      { title: "Órdenes de taller", url: "/ordenes", icon: <TableIcon />, items: [] },
      { title: "Registrar ingreso", url: "/ordenes/nueva", icon: <PlusIcon />, items: [] },
      { title: "Caja", url: "/caja", icon: <CajaIcon />, items: [] },
      { title: "Equipo técnico", url: "/tecnicos", icon: <UserGroupIcon />, items: [] },
      { title: "Seguimiento cliente", url: "/seguimiento", icon: <WindowIcon />, items: [] },
    ],
  },
];
