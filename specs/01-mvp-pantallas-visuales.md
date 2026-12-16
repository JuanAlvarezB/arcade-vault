# SPEC 01 — MVP visual: portar las pantallas del prototipo a Next

> **Status:** Implemented
> **Depends on:** —
> **Date:** 2026-12-10
> **Objective:** Portar a rutas reales del App Router todas las pantallas de `references/templates/` (nav, biblioteca, detalle, reproductor, acceso y salón de la fama) con su interacción de UI local, sin persistencia ni autenticación.

## Por qué existe esta spec

El tema global y el layout raíz ya están portados, pero `app/page.tsx` sigue siendo el scaffold de `create-next-app`. El prototipo de `references/templates/` es la especificación visual y funcional. Esta spec lo convierte en una app Next navegable para tener un MVP visual sobre el que construir después la lógica real (auth, scores, juegos).

## Alcance

**Entra:**

- Datos mock tipados (`GAMES`, `CATS`, `PLAYERS`, `seededScores`) en `lib/games.ts`.
- Barra de navegación con menú móvil (hamburguesa + panel lateral) y footer, montados en el layout raíz.
- Pantalla **Biblioteca** en `/`: hero, buscador por nombre, chips de categoría, grid de tarjetas con efecto tilt y estado "NO HAY RESULTADOS".
- Pantalla **Detalle** en `/juegos/[id]`: portada, tags, descripción, stat-strip, acciones y leaderboard de 10 filas.
- Pantalla **Reproductor** en `/juegos/[id]/jugar`: HUD (jugador, puntuación, vidas, nivel), CRT con arena animada, pausa, fin de partida y modal de fin de juego con score simulado.
- Pantalla **Acceso** en `/acceso`: tabs "INICIAR SESIÓN" / "CREAR CUENTA", formulario, botón invitado y botones sociales.
- Pantalla **Salón de la Fama** en `/salon`: tabs por juego, podio top 3 y tabla de 12 filas.
- Página 404 temática (`app/not-found.tsx`) para ids de juego inexistentes y rutas desconocidas.
- `generateStaticParams` para prerenderizar las 8 fichas y los 8 reproductores.
- Metadata (`title`) por página.

**Fuera de alcance (para specs futuras):**

- Sesión de usuario: no hay `localStorage` (`av_user`), el usuario es siempre invitado y el nav siempre muestra "Iniciar Sesión".
- Autenticación real, validación de formularios y login social (Google / GitHub).
- Guardado de puntuaciones (`av_scores`) y fila "TU MEJOR MARCA" del salón (depende de tener usuario).
- Juegos reales: el reproductor sigue simulando el score con un intervalo aleatorio.
- Contador de créditos funcional (se muestra fijo "CRÉDITOS · 03").
- Sincronizar búsqueda/categoría/tab con la URL (`searchParams`).
- Framework de tests.

## Modelo de datos

Se introduce `lib/games.ts`, port tipado de `references/templates/data.jsx`. Los valores de `GAMES`, `CATS` y `PLAYERS` se copian 1:1 del prototipo.

```ts
// lib/games.ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameColor = "cyan" | "magenta" | "yellow" | "green";

export type Game = {
  id: string;          // slug usado en /juegos/[id]
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: `cover-${string}`; // clase CSS de globals.css
  color: GameColor;
  best: number;
  plays: string;       // ya formateado, p. ej. "12.4K"
};

export type ScoreRow = { rank: number; name: string; score: number; date: string }; // date "DD/MM/2026"

export const GAMES: Game[];
export const CATS: readonly ["TODOS", ...GameCategory[]];
export const PLAYERS: string[];
export function seededScores(seed: number, count?: number): ScoreRow[]; // mismo algoritmo LCG que el prototipo
export function getGame(id: string): Game | undefined;
export function formatScore(n: number): string; // n.toLocaleString("es-ES")
```

Semillas (iguales al prototipo para que los rankings coincidan):

- Detalle: `seededScores(id.length * 17 + 3, 10)`.
- Salón: `seededScores(id.length * 23 + 7, 12)`.

Mapa de rutas (sustituye al `route` serializado en `location.hash`):

| Prototipo (`route.name`) | Next (App Router)      |
| ------------------------ | ---------------------- |
| `biblioteca`             | `/`                    |
| `detalle` + `id`         | `/juegos/[id]`         |
| `player` + `id`          | `/juegos/[id]/jugar`   |
| `auth`                   | `/acceso`              |
| `salon`                  | `/salon`               |

## Plan de implementación

Antes de escribir código de Next, consultar `node_modules/next/dist/docs/` (rutas dinámicas, `generateStaticParams`, `notFound`, `cacheComponents`). Las páginas son Server Components; solo los componentes con estado o eventos llevan `"use client"`. Los `style={{}}` del prototipo se traducen a utilidades Tailwind (`text-cyan`, `font-pixel`, `text-ink-faint`…) reutilizando las clases ya portadas en `app/globals.css`; solo se añade CSS nuevo si no existe equivalente.

1. **Datos.** Crear `lib/games.ts` con los tipos y funciones del modelo de datos. Prueba manual: `npm run lint` y `npx tsc --noEmit` sin errores.
2. **Shell.** Crear `components/nav/nav.tsx` (`"use client"`, `usePathname` para el estado activo: "Biblioteca" activo en `/` y `/juegos/*`; menú móvil con backdrop) y `components/footer.tsx`. Montarlos en `app/layout.tsx` dentro de `#root` como `<Nav/> <main className="av-main">{children}</main> <Footer/>`. Prueba: el nav y el footer se ven sobre el scaffold actual.
3. **Biblioteca.** Crear `components/library/game-card.tsx` (`"use client"`, tilt con `onMouseMove`/`onMouseLeave`, la tarjeta y el botón JUGAR enlazan a `/juegos/[id]`; variante de botón según `color`) y `components/library/library.tsx` (`"use client"`, estado `q` y `cat`, filtrado y vacío). Reemplazar el scaffold de `app/page.tsx` por hero + `<Library/>`. Prueba: buscar "ser" deja solo SERPENTINA; chip PUZZLE deja solo CAÍDA.
4. **404 temática.** Crear `app/not-found.tsx` con estética arcade (texto tipo "GAME OVER · 404" y botón "VOLVER AL VAULT" a `/`). Diseñar con la skill de frontend-design según `CLAUDE.md`. Prueba: `/no-existe` muestra la 404.
5. **Detalle.** Crear `app/juegos/[id]/page.tsx` con `generateStaticParams` desde `GAMES`, `generateMetadata` con el título del juego y `notFound()` si `getGame(id)` es `undefined`. Crear `components/game-detail/leaderboard.tsx` (Server Component, top1/top2/top3). Acciones como `Link`: "▶ JUGAR AHORA" → `/juegos/[id]/jugar`, "VOLVER AL VAULT" → `/`. Prueba: `/juegos/caida` muestra la ficha; `/juegos/xyz` muestra la 404.
6. **Reproductor.** Crear `app/juegos/[id]/jugar/page.tsx` (mismo `generateStaticParams` y `notFound()`) y `components/player/game-player.tsx` (`"use client"`): score por intervalo de 220 ms, subida de nivel, PAUSA/REANUDAR con overlay "EN PAUSA", FIN abre el modal, SALIR → `/juegos/[id]`. Jugador fijo "INVITADO". En el modal, "GUARDAR PUNTUACIÓN" solo muestra "▸ PUNTUACIÓN GUARDADA_" (no persiste); "JUGAR DE NUEVO" reinicia; "VOLVER AL VAULT" → `/`. Prueba: el score sube, pausa lo congela, FIN muestra el score final.
7. **Acceso.** Crear `app/acceso/page.tsx` y `components/auth/auth-form.tsx` (`"use client"`): tabs, campo email solo en "CREAR CUENTA" con `slide-in`, submit y "JUGAR COMO INVITADO" navegan a `/` con `useRouter`; botones sociales sin acción. Prueba: cambiar de tab muestra/oculta el email; enviar vuelve a la biblioteca.
8. **Salón de la Fama.** Crear `app/salon/page.tsx` y `components/hall/hall-of-fame.tsx` (`"use client"`): tabs por juego (por defecto `GAMES[0]`), podio plata/oro/bronce, tabla de 12 filas con `animationDelay` escalonado y botón "VOLVER A LA BIBLIOTECA". Sin fila "TU MEJOR MARCA". Prueba: cambiar de tab cambia podio y tabla.

## Criterios de aceptación

- [ ] `npm run lint` termina sin errores.
- [ ] `npm run build` termina sin errores y lista como prerenderizadas `/`, `/acceso`, `/salon` y las 8 rutas `/juegos/[id]` y `/juegos/[id]/jugar`.
- [ ] La consola del navegador no muestra errores ni warnings de hidratación en ninguna pantalla.
- [ ] No queda rastro del scaffold de `create-next-app` en `app/page.tsx`.
- [ ] `/` muestra el hero "ARCADE VAULT" y las 8 tarjetas de juego.
- [ ] Escribir "ser" en el buscador deja visible solo SERPENTINA.
- [ ] Pulsar el chip "SHOOTER" deja visibles solo INVASORES y ROCAS.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Hacer clic en una tarjeta o en su botón JUGAR navega a `/juegos/[id]`.
- [ ] `/juegos/bloque-buster` muestra portada, tags, descripción, stat-strip y un leaderboard de 10 filas con los 3 primeros resaltados.
- [ ] `/juegos/id-inexistente` y `/juegos/id-inexistente/jugar` muestran la 404 temática.
- [ ] En `/juegos/[id]/jugar` la puntuación aumenta sola; PAUSA la congela y muestra "EN PAUSA"; REANUDAR la reactiva.
- [ ] FIN abre el modal "FIN DEL JUEGO" con la puntuación final; GUARDAR PUNTUACIÓN muestra "▸ PUNTUACIÓN GUARDADA_".
- [ ] JUGAR DE NUEVO resetea puntuación a 0, vidas a 3 y nivel a 01.
- [ ] Tras guardar una puntuación y recargar, `localStorage` no contiene `av_user` ni `av_scores`.
- [ ] En `/acceso` la pestaña "CREAR CUENTA" muestra el campo de correo y "INICIAR SESIÓN" lo oculta.
- [ ] Enviar el formulario de acceso o pulsar "JUGAR COMO INVITADO" navega a `/`.
- [ ] En `/salon` cambiar de pestaña de juego cambia los nombres del podio y de la tabla de 12 filas.
- [ ] El enlace activo del nav es "Biblioteca" en `/` y `/juegos/*`, y "Salón de la Fama" en `/salon`.
- [ ] A 375 px de ancho se ve el botón hamburguesa; abre el panel lateral y el backdrop lo cierra.
- [ ] Cada pantalla, a 1440 px y 375 px, coincide visualmente con su equivalente en `references/templates/Arcade Vault.html`.

## Decisiones

- **Sí:** portar toda la interacción de UI con estado local en cliente. El MVP debe sentirse como el prototipo.
- **No:** maquetación estática sin estado. Dejaría filtros, tabs y reproductor muertos.
- **Sí:** sin `localStorage` y usuario siempre invitado. "Solo visual" excluye sesión y persistencia; van en su propia spec.
- **No:** replicar el mock de `av_user` / `av_scores`. Habría que deshacerlo al implementar auth real.
- **Sí:** rutas en español (`/juegos/[id]`, `/juegos/[id]/jugar`, `/acceso`, `/salon`). Coherentes con la UI.
- **No:** rutas en inglés ni el routing por `location.hash` del prototipo.
- **Sí:** reutilizar las clases de `globals.css` y convertir los `style={{}}` inline a utilidades Tailwind. El tema ya está portado 1:1.
- **No:** copiar los estilos inline tal cual. Menos idiomático y duplica tokens.
- **Sí:** `components/` por pantalla y datos en `lib/games.ts`. Las páginas de `app/` quedan finas.
- **No:** componentes colocados en `app/**/_components`.
- **Sí:** `notFound()` con 404 temática propia. Es la única pantalla nueva sin referencia en el prototipo.
- **Sí:** `generateStaticParams` con Server Components para las rutas de juego. Los datos son estáticos y conocidos en build.
- **No:** render dinámico bajo demanda. Innecesario con datos mock.
- **Sí:** búsqueda, categoría y tab del salón en estado de React. Sincronizarlos con la URL queda fuera.
- **Sí:** verificación con `lint` + `build` + checklist manual. No hay framework de tests.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| `cacheComponents` exige que el acceso a `params` o datos en runtime esté dentro de `Suspense`, y el build puede fallar en las rutas dinámicas. | Leer `node_modules/next/dist/docs/` antes del paso 5. `generateStaticParams` cubre los 8 ids; si el build sigue fallando, envolver en `Suspense` según la guía. |
| Desajuste de hidratación por `toLocaleString("es-ES")` entre servidor y cliente. | Centralizar en `formatScore`. Si aparece warning, formatear solo en cliente o fijar el formato manualmente. |
| `Math.random` del score simulado provoca mismatch de hidratación. | El intervalo arranca en `useEffect`; el render inicial siempre es `score = 0`. |
| El tilt de `GameCard` muta `style.transform` vía ref y choca con transiciones de Tailwind. | Mantener la mutación directa por ref como en el prototipo, sin clases de transform de Tailwind en `.card`. |
| Sin preflight, algún reset implícito de Tailwind no aplica y el diseño difiere. | Es intencional (ver `CLAUDE.md`). Comparar contra el prototipo en el criterio visual. |

## Qué **no** entra en esta spec

- Sesión de usuario, login/registro reales y login social.
- Persistencia de puntuaciones y fila "TU MEJOR MARCA" del salón.
- Juegos reales en el reproductor.
- Contador de créditos funcional.
- Estado de filtros en la URL.
- Tests automatizados.

Cada uno de estos puntos, si llega, va en su propia spec.
