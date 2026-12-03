# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

- `escape-room-lloa/`: educational escape room (plain HTML/CSS/JS, no build). Open `escape-room-lloa/index.html` directly in a browser. Content lives in `js/missions.js`; logic in the other `js/` files.
- Test: `node escape-room-lloa/tests/recorrido.js [shots-dir] [width] [height]` plays the whole game with Playwright and fails on console errors.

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
