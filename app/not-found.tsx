import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Game Over · 404 · Arcade Vault",
};

const DIGITS = ["9", "8", "7", "6", "5", "4", "3", "2", "1", "0"];

// 404 temática: la misma pantalla CRT del reproductor, ya sin partida.
// Único momento animado: la cuenta atrás "¿CONTINUAR?" de 9 a 0; al llegar
// a 0 el botón empieza a latir (pulse con 9 s de retardo).
export default function NotFound() {
  return (
    <div className="fade-in mx-auto max-w-[720px] px-4 py-12 text-center sm:px-6 sm:py-16">
      <div className="crt">
        <div className="crt-screen">
          <div className="crt-content flex-col gap-4 px-4 sm:gap-6">
            <h1 className="pixel neon-magenta m-0 text-[clamp(22px,6vw,52px)] font-normal tracking-[0.08em]">
              GAME OVER
            </h1>
            <p className="pixel m-0 text-[8px] leading-[1.8] tracking-[0.2em] text-ink-dim sm:text-[11px]">
              ERROR 404 · PANTALLA NO ENCONTRADA
            </p>
            <div className="mt-2 flex items-center gap-3 sm:mt-4 sm:gap-5" aria-hidden>
              <span className="pixel text-[10px] tracking-[0.16em] text-yellow sm:text-[14px]">
                ¿CONTINUAR?
              </span>
              <span className="countdown neon-yellow pixel text-[28px] sm:text-[44px]">
                <span className="countdown-strip">
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            </div>
          </div>
        </div>
        <div className="crt-bottom">
          <span>CANAL 404</span>
          <span>SIN SEÑAL</span>
        </div>
      </div>

      <p className="mx-auto mt-10 mb-6 max-w-[46ch] text-[13px] leading-relaxed text-ink-dim">
        El juego o la página que buscas no está en el vault. Revisa la dirección o vuelve al
        catálogo para elegir otra partida.
      </p>
      <Link
        href="/"
        className="btn lg pulse [animation-delay:9s] motion-reduce:[animation:none]"
      >
        VOLVER AL VAULT
      </Link>
    </div>
  );
}
