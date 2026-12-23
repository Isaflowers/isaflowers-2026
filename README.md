# IsaFlowers 2026

Una página navideña independiente, hecha con HTML, CSS y JavaScript, lista para publicar como sitio estático en GitHub Pages.

## Personalizar

Abre `script.js` y edita el objeto `CONFIG`:

- `letterParagraphs`: los párrafos de la carta.
- `signoff`: la firma de la carta.
- `videos`: agrega una entrada por video. El orden de la lista será el orden de reproducción. Cada entrada puede tener `src`, `fanName`, `socials` (una lista de redes y usuarios), `city`, `country` y `poster`.
- Audio: coloca `campanitas.mp3` y `piano-navideno.mp3` en `audio/`. Las campanitas suenan al abrir el regalo; el piano acompaña la carta y los videos.

Coloca tus videos en `videos/` y agrega cada archivo como un elemento en `CONFIG.videos` en `script.js`. Los videos se reproducen en el mismo orden de la lista y avanzan automáticamente cuando termina cada uno. El navegador no ofrece una forma segura de enumerar automáticamente archivos de una carpeta estática, así que al añadir un video también hay que agregar su entrada a la lista. Agrega el nombre del fan, sus redes (por ejemplo Instagram y TikTok, cada una con su usuario), ciudad y país. Solo publica nombre, usuarios y ubicación con permiso de la persona.

```text
audio/
  campanitas.mp3
  piano-navideno.mp3
videos/
  video-1.mp4
  video-2.mp4
  video-3.mp4
```

Puedes cambiar los nombres de archivo si también actualizas `src` en `script.js`. Al pulsar «Abrir sorpresa» comienza el primero; cada clip siguiente arranca automáticamente al terminar el anterior. El piano continúa entre videos, se pausa y reanuda junto con el reproductor y se desvanece antes del mensaje final. El audio original de los videos se conserva. Si quieres una imagen antes de reproducir cada clip, configura `poster` con una ruta relativa a esa imagen. Comprime los videos para que la página cargue bien con datos móviles.

## Niveles de sonido

La página utiliza copias ajustadas en `audio/nivelado/` y `videos/nivelados/`. Las voces de los seis videos se midieron cerca de −19 LUFS, las campanitas a −26 LUFS y el piano a −27 LUFS. Los archivos originales siguen en `audio/` y `videos/`.

Si añades nuevos videos, ajusta su audio a un nivel parecido antes de incluirlos en `CONFIG.videos`. La música se reproduce al volumen completo de su copia ajustada. Puedes bajar `PIANO_VOLUME` en `script.js` si prefieres menos acompañamiento.

## Publicar en GitHub Pages

Sube esta carpeta a un repositorio y, en la configuración del repositorio, activa GitHub Pages para la rama y carpeta donde esté `index.html`. No requiere compilación, servidor ni dependencias. Si el repositorio está en una subcarpeta de Pages, las rutas locales siguen siendo relativas al sitio.

## Archivos

- `index.html`: secciones y contenido de la experiencia.
- `styles.css`: estilo responsive, animaciones y movimiento reducido.
- `script.js`: textos, videos e interacciones.
- `audio/`: efectos y música de acompañamiento.
- `videos/`: espacio para los clips de los fans.

Las fuentes se cargan desde Google Fonts; si se desea operación completamente sin conexión, cambia las familias en `styles.css` por alternativas del sistema y quita el enlace de fuentes en `index.html`.
