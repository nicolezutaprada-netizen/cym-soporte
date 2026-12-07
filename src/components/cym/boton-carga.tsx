"use client";

// Botón índigo que muestra un indicador de carga mientras se envía el formulario
import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = { texto: string; textoCarga: string; className?: string };

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5323B] font-semibold text-white shadow-[0_12px_30px_-10px_rgba(229,50,59,.8)] transition hover:bg-[#C9252E] disabled:opacity-70";

// Para formularios con Server Action (ej. login)
export function BotonAccion({ texto, textoCarga, className = "" }: Props) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${base} ${className}`}>
      {pending && <span className="cym-spinner" aria-hidden="true" />}
      {pending ? textoCarga : texto}
    </button>
  );
}

// Para formularios de búsqueda (GET), que cambian de página
export function BotonBuscar({ texto, textoCarga, className = "" }: Props) {
  const [cargando, setCargando] = useState(false);
  return (
    <button
      onClick={(e) => {
        // Solo muestra carga si el formulario es válido
        if (e.currentTarget.form?.checkValidity()) setCargando(true);
      }}
      className={`${base} ${className}`}
    >
      {cargando && <span className="cym-spinner" aria-hidden="true" />}
      {cargando ? textoCarga : texto}
    </button>
  );
}
