"use client";

// Campo de contraseña con botón para mostrar u ocultar
import { useState } from "react";

export default function CampoClave() {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <label htmlFor="password" className="sr-only">
        Contraseña
      </label>
      <input
        id="password"
        name="password"
        type={visible ? "text" : "password"}
        required
        placeholder="Contraseña *"
        className="h-14 w-full rounded-xl border border-white/10 bg-white px-4 pr-12 text-[15px] text-slate-900 placeholder:text-slate-500 outline-none focus:ring-4 focus:ring-[#E5323B]/40"
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="absolute top-0 right-0 flex h-14 w-12 items-center justify-center text-slate-400 hover:text-slate-700"
      >
        {visible ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.1 6.1C4 7.5 2.6 9.6 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.6-1.3" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
