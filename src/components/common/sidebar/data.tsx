import type { ReactNode } from "react";
import { HomeIcon, TableIcon, UserGroupIcon, WindowIcon } from "./icon";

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
      { title: "Equipo técnico", url: "/tecnicos", icon: <UserGroupIcon />, items: [] },
      { title: "Seguimiento cliente", url: "/seguimiento", icon: <WindowIcon />, items: [] },
    ],
  },
];
