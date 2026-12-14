# Backline — Brief del proyecto

> **El backstage de tus grupos favoritos.**

Este archivo recoge la idea y las reglas del proyecto. Debe leerse y respetarse en todas las sesiones de trabajo.

---

## Qué es Backline

- App para seguir a los grupos de la **escena underground de rock y metal de cada país**: post-rock, prog, post-metal, math rock, stoner, shoegaze, doom, sludge, heavy, grunge y rock alternativo. No hay que cerrarse a géneros: lo que importa es que sea underground. Empezó en España; Portugal es el segundo país.
- **Lema:** "El backstage de tus grupos favoritos" (en portugués: "O backstage das tuas bandas favoritas").
- **Cada país, por separado y en su idioma mayoritario**, con la misma información, procedimientos, imágenes y métodos que España. Logo común; al abrir la app por primera vez se elige país con un pase de backstage.
- **Idea madre:** reunir en un solo sitio todo lo que publican tus grupos favoritos (discos, vídeos, conciertos, noticias), sin mirar sus redes una por una ni suscribirse a newsletters. **Lo que el grupo publica, el fan lo ve. Nada más.**
- **No es** una red social (sin comentarios públicos), **no es** una tienda, **sin** algoritmos y **sin** publicidad.
- **Solo enlaces de música y web:** Bandcamp, Spotify, Apple Music, YouTube y web propia.
- **Nunca** enlaces a Facebook, Instagram ni X.

## Alcance de la primera versión

- Solo **fans** y **grupos**. Las salas de conciertos quedan para más adelante.
- El fan:
  - sigue grupos,
  - ve un feed con sus novedades,
  - explora grupos por estilo,
  - ve la ficha de cada grupo (bio, discos, conciertos y enlaces).
- Cada grupo tiene una **ficha permanente**, aunque no publique.
- Habrá una **base de datos inicial de unos 200 grupos** que aportará Ignacio.

## Decisiones técnicas

- Primero será una **web app instalable (PWA)** publicada gratis con **GitHub Pages**. Más adelante se publicará en App Store y Google Play reutilizando el trabajo.
- **Coste cero** mientras sea posible.
- **Estética oscura, tipo noche de concierto:**
  - Fondo: `#0B0E13`
  - Acento ámbar: `#E8A13A`
  - Acento cian: `#4FC4D6`
  - La imagen manda, como en Bandcamp.
- **El repositorio es público:** nunca subir datos privados (emails de contacto, notas internas ni prioridades).
- **Cuentas: "registro para guardar" con Supabase** (siguiente paso):
  - El registro es **opcional**: cualquiera puede usar la app entera sin cuenta.
  - Sin cuenta, la lista de grupos seguidos se guarda en el propio móvil.
  - Al registrarse, esa lista se sube a su cuenta para no perderla al cambiar de móvil.
  - Toda la lógica de guardar la lista está en un solo archivo (`seguidos.js`), para conectar las cuentas sin rehacer pantallas ni botones.
- **Monetización futura:** está previsto monetizar la app más adelante. Sea cual sea la fórmula, debe respetar la idea madre: **sin publicidad y sin algoritmos**.

## Cómo trabajar con Ignacio

- Ignacio no sabe programar: explicar siempre todo **en español y sin jerga técnica**.
- Avanzar en **pasos pequeños** y explicar qué se ha hecho y por qué, en lenguaje sencillo.
- Haz solo la tarea que te pida en cada mensaje. No empieces el siguiente paso por tu cuenta: propónmelo y espera a que te diga que sí.
- Si una decisión cambia la idea del producto, **preguntar antes**.
- Cualquier propuesta que contradiga la idea madre **debe descartarse**.
