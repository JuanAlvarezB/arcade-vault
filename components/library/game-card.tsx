"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import { formatScore, type Game, type GameColor } from "@/lib/games";

const BUTTON_VARIANT: Record<GameColor, string> = {
  cyan: "",
  green: "",
  magenta: " magenta",
  yellow: " yellow",
};

export function GameCard({ game }: { game: Game }) {
  const tiltRef = useRef<HTMLAnchorElement>(null);

  // Tilt 3D: se muta style.transform por ref (como en el prototipo) para no
  // re-renderizar en cada mousemove. No usar clases transform de Tailwind en .card.
  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };
  const onLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    // Toda la tarjeta es un único enlace: el botón JUGAR va dentro como <span>
    // con aspecto de .btn, porque HTML no permite un <a> dentro de otro <a>.
    <Link
      ref={tiltRef}
      href={`/juegos/${game.id}`}
      className="card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="cover">
        <div className={"cover-bg " + game.cover} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{formatScore(game.best)}</b>
          </div>
          <span className={"btn" + BUTTON_VARIANT[game.color]}>JUGAR</span>
        </div>
      </div>
    </Link>
  );
}
