# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

`escape-room-lloa/` (classic edition) and `escape-room-lloa-v2/` (games edition, every challenge is a minigame) are static HTML/CSS/JS escape rooms (no build, no dependencies). Open `escape-room-lloa/index.html` in a browser to run it. All game content lives in `escape-room-lloa/js/missions.js`; the engine is `js/game.js`. Each folder has the same layout; validate content after edits with `node <folder>/tests/verificar-contenido.js`.

## Design rule

When designing any page or interface, also use the `frontend-design` skill.
# Reglas del proyecto

## Diseño de interfaces

- Para diseñar, rediseñar o pulir cualquier interfaz, usa SIEMPRE la skill `impeccable`.

## Animaciones y transiciones

- Para animaciones o transiciones de UI, usa las skills `animate` y `emil-design-eng`.

## Gestos

- Para gestos de arrastre o deslizar, usa la skill `gestures`.

## Antes de terminar una pantalla

- Usa la skill `break-ui` para probar la pantalla con datos de peor caso.
- Revisa la pantalla con `impeccable` en modo `audit`.

## Pruebas en navegador
- Después de crear o cambiar cualquier página o interfaz, ábrela con Playwright, toma una captura de pantalla y revisa que se vea y funcione bien.
- Si hay errores en la consola o algo se ve roto, corrígelo y vuelve a probar antes de dar el trabajo por terminado.
- Prueba también en tamaño móvil, no solo en escritorio.
