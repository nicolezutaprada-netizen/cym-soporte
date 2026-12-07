"use client";

// Botón que pide confirmación antes de enviar el formulario
import { useState } from "react";

type Props = {
  texto: string; // texto del botón inicial
  pregunta: string; // pregunta de confirmación
  confirmar: string; // texto del botón que confirma
  className?: string; // estilo del botón inicial
  pequeno?: boolean; // versión compacta (para las fotos)
};

export default function BotonConfirmar({ texto, pregunta, confirmar, className = "", pequeno = false }: Props) {
  const [preguntando, setPreguntando] = useState(false);

  // Primer paso: solo muestra la pregunta
  if (!preguntando) {
    return (
      <button type="button" onClick={() => setPreguntando(true)} className={className}>
        {texto}
      </button>
    );
  }

  // Segundo paso: confirmar o cancelar
  return (
    <div className={pequeno ? "mt-0.5 flex flex-col items-center gap-1" : "space-y-2 rounded-lg border border-red-200 p-3 dark:border-red-500/30"}>
      <p className={pequeno ? "text-[11px] text-text-secondary" : "text-sm text-text-primary"}>{pregunta}</p>
      <div className="flex justify-center gap-2">
        <button
          type="submit"
          className={
            pequeno
              ? "rounded bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-red-700"
              : "inline-flex h-9 items-center rounded-lg bg-red-600 px-3.5 text-sm font-medium text-white hover:bg-red-700"
          }
        >
          {confirmar}
        </button>
        <button
          type="button"
          onClick={() => setPreguntando(false)}
          className={
            pequeno
              ? "rounded border border-card-border px-2 py-0.5 text-[11px] text-text-secondary hover:bg-background-gray-primary"
              : "inline-flex h-9 items-center rounded-lg border border-card-border px-3.5 text-sm text-text-secondary hover:bg-background-gray-primary"
          }
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
