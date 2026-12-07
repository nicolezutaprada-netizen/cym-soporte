"use client";

// Fondo animado: malla 3D que ondula como un manto
import { useEffect, useRef } from "react";

export default function FondoMalla() {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = lienzo.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLS = 64; // puntos a lo ancho
    const FILAS = 36; // puntos a lo profundo
    let ancho = 0;
    let alto = 0;
    let animacion = 0;

    // Ajusta el tamaño del lienzo a la ventana (nítido en pantallas retina)
    function ajustar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = canvas!.clientWidth;
      alto = canvas!.clientHeight;
      canvas!.width = ancho * dpr;
      canvas!.height = alto * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Proyecta un punto 3D (x, y, z) a la pantalla con perspectiva
    function proyectar(x: number, y: number, z: number) {
      const camara = 1.6;
      const escala = camara / (camara + z);
      return { px: ancho / 2 + x * escala * ancho * 0.6, py: alto * 0.38 + y * escala * alto };
    }

    function dibujar(t: number) {
      ctx!.clearRect(0, 0, ancho, alto);
      const puntos: { px: number; py: number }[][] = [];

      for (let f = 0; f < FILAS; f++) {
        const fila: { px: number; py: number }[] = [];
        const z = (f / (FILAS - 1)) * 5; // profundidad
        for (let c = 0; c < COLS; c++) {
          const x = (c / (COLS - 1) - 0.5) * 5;
          // Altura del manto: suma de ondas suaves
          const y = 0.62 + Math.sin(x * 1.3 + t * 0.6) * 0.16 + Math.cos(z * 1.4 - t * 0.5) * 0.14 + Math.sin((x + z) * 0.9 + t * 0.35) * 0.1;
          fila.push(proyectar(x, y, z));
        }
        puntos.push(fila);
      }

      ctx!.lineWidth = 1;
      for (let f = 0; f < FILAS; f++) {
        // Las líneas lejanas se ven más tenues
        const alfa = 0.06 + (1 - f / FILAS) * 0.38;
        ctx!.strokeStyle = `rgba(129, 140, 248, ${alfa})`;
        ctx!.beginPath();
        for (let c = 0; c < COLS; c++) {
          const p = puntos[f][c];
          if (c === 0) ctx!.moveTo(p.px, p.py);
          else ctx!.lineTo(p.px, p.py);
          // Línea hacia la fila siguiente (forma la cuadrícula)
          if (f < FILAS - 1) {
            const q = puntos[f + 1][c];
            ctx!.moveTo(p.px, p.py);
            ctx!.lineTo(q.px, q.py);
            ctx!.moveTo(p.px, p.py);
          }
        }
        ctx!.stroke();
      }
    }

    ajustar();
    window.addEventListener("resize", ajustar);

    if (reducir) {
      dibujar(0); // sin movimiento
    } else {
      const inicio = performance.now();
      const ciclo = (ahora: number) => {
        dibujar((ahora - inicio) / 1000);
        animacion = requestAnimationFrame(ciclo);
      };
      animacion = requestAnimationFrame(ciclo);
    }

    return () => {
      cancelAnimationFrame(animacion);
      window.removeEventListener("resize", ajustar);
    };
  }, []);

  return <canvas ref={lienzo} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
}
