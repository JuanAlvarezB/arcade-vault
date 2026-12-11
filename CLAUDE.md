# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

Arcade Vault es una plataforma para jugar juegos arcade online y competir por la mayor puntuación. La UI está en español.

El desarrollo sigue **Spec Driven Design** con los comandos `/spec` y `/spec-impl`, según las prácticas de https://github.com/Klerith/fernando-skills. Las skills están instaladas en `.claude/skills/` (versión fijada en `skills-lock.json`; restaurar con `npx skills@latest install`).

- `/spec` crea `specs/NN-slug.md` en estado `Draft` (sin escribir código). Solo el humano lo cambia a `Approved`.
- `/spec-impl NN-slug` exige estado `Approved`, crea la rama `spec-NN-slug` e implementa paso a paso con pausas para revisar el diff.
- `specs/.spec-config.yml` controla `AutoCreateBranch` (default `true`) y `AutoCommitSteps` (default `false`; si es `true`, cada paso se commitea como `spec-NN-step-MM`).

No hay framework de tests configurado todavía.

## Stack y particularidades

- **Next.js 16.5 (App Router) + React 19.3 + TypeScript strict.** La API difiere de versiones anteriores: consulta `node_modules/next/dist/docs/` (`app/`, `api-reference/`, `guides/`) antes de escribir código de Next.
- `next.config.ts` activa `cacheComponents` y `partialPrefetching` (afecta cómo se cachean/renderizan los Server Components y el uso de `"use cache"` / `Suspense`), además de `experimental.agentFeedback`.
- **Tailwind CSS v4 vía Turbopack**: no hay `postcss.config`; el CSS se procesa con el loader `@tailwindcss/turbopack` declarado en `turbopack.rules` de `next.config.ts`.
- **Tema global (`app/globals.css`)**: es un port 1:1 de `references/templates/styles.css`. Se importan solo `tailwindcss/theme.css` y `utilities.css`, **sin preflight**, porque el diseño depende de los estilos por defecto del navegador. Las clases del prototipo (`.btn`, `.card`, `.crt`, `.cover-*`, etc.) viven en `@layer components`, así que las utilidades de Tailwind pueden sobrescribirlas. Los tokens (`--cyan`, `--bg-2`, `--pixel`, `--mono`…) se exponen a Tailwind con `@theme inline` (`text-cyan`, `bg-bg-2`, `border-line`, `font-pixel`, `font-mono`).
- **Fuentes**: Press Start 2P, JetBrains Mono y Courier Prime se cargan con `next/font/google` en `app/layout.tsx` como variables (`--font-press-start-2p`, `--font-jetbrains-mono`, `--font-courier-prime`), y `globals.css` las compone en `--pixel` y `--mono`.
- **Estructura del layout raíz**: `body > .av-bg + .av-noise + #root`, igual que el HTML del prototipo. Las capas decorativas son fijas y el contenido va dentro de `#root`.
- Los layouts usan los tipos globales generados por Next (p. ej. `LayoutProps<"/">`), sin importarlos.
- Alias de imports: `@/*` → raíz del repo.

## Estado actual y prototipo de diseño

`app/page.tsx` aún es el scaffold de `create-next-app`; el tema global y el layout ya están portados. La referencia de producto y diseño está en `references/templates/` (excluida de ESLint): un prototipo HTML + React UMD/Babel en el navegador (abrir `Arcade Vault.html`). No es código de producción, es la especificación visual y funcional a portar a Next:

- **Pantallas**: `biblioteca` (catálogo con filtro por categoría), `detalle` (ficha del juego), `reproductor` (HUD con jugador/puntuación/vidas/nivel, pausa, fin de partida y guardado de score), `auth` (login/registro), `salon` (salón de la fama / rankings), más `nav`.
- **Routing del prototipo**: un único estado `route` (`{ name, id? }`) serializado en `location.hash`; en Next debe traducirse a rutas reales del App Router.
- **Datos mock** (`data.jsx`): `GAMES` (id, title, short, long, cat, cover, color, best, plays), `CATS` y `seededScores()` para rankings deterministas. Sesión y scores se guardan en `localStorage` (`av_user`, `av_scores`).
- **Tema** (`styles.css`): estética retro neón oscura con variables CSS (`--bg`, `--ink`, `--cyan`, `--magenta`, `--yellow`, `--green`, `--gold/silver/bronze`) y fuentes Press Start 2P, JetBrains Mono y Courier Prime. Las portadas de juegos son clases CSS (`cover-*`).
- La lógica de juego en el reproductor es simulada (score aleatorio por intervalo); los juegos reales aún no existen.


## Skills
Usa siempre /fronted-design para crear interfaz de usuario.