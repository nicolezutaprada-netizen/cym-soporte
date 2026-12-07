"use client";

// Selector de fotos: comprime cada imagen en el navegador y la envía con el formulario
import { useState } from "react";

// Reduce la imagen a máximo 1024 px y la convierte a JPEG liviano
function comprimir(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, 1024 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = String(lector.result);
    };
    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
}

export default function SelectorFotos() {
  const [fotos, setFotos] = useState<string[]>([]);
  const [cargando, setCargando] = useState(false);

  async function alSeleccionar(e: React.ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(e.target.files ?? []);
    setCargando(true);
    const nuevas = await Promise.all(archivos.map(comprimir));
    setFotos((prev) => [...prev, ...nuevas].slice(0, 6)); // máximo 6
    setCargando(false);
    e.target.value = "";
  }

  return (
    <div>
      <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-card-border px-4 py-5 text-sm text-text-tertiary hover:border-brand-500">
        {cargando ? "Procesando fotos..." : "📷 Seleccionar fotos del equipo (máx. 6)"}
        <input type="file" accept="image/*" multiple onChange={alSeleccionar} className="hidden" />
      </label>

      {fotos.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {fotos.map((f, i) => (
            <div key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f} alt={`Foto ${i + 1}`} className="size-24 rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => setFotos(fotos.filter((_, j) => j !== i))}
                className="absolute -top-2 -right-2 size-6 rounded-full bg-red-600 text-xs text-white"
              >
                ✕
              </button>
              {/* Campo oculto que viaja con el formulario */}
              <input type="hidden" name="fotos" value={f} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
