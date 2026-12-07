"use client";

// Botón que abre el diálogo de impresión (permite guardar como PDF)
export default function BotonImprimir() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white print:hidden"
    >
      Imprimir / Guardar PDF
    </button>
  );
}
