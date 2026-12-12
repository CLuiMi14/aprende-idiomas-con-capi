# CapyLearn 🦫

App para aprender **inglés (EE. UU.), portugués (Brasil), alemán, italiano y francés** en español, con Capi el capibara. Niveles A1 a C2, prueba de nivel inicial, 7 tipos de ejercicio (elegir, leer y elegir, leer y responder, escribir, escuchar, hablar, ordenar), correcciones detalladas, notas de 1 a 7, calendario y racha. Funciona sin conexión y se puede instalar como app.

🔗 **Usar la app:** https://cluimi14.github.io/aprende-idiomas-con-capi/

## Instalarla como app

- **Celular Android (Chrome):** abre el link → menú ⋮ → **Instalar aplicación** (o el botón «Instalar CapyLearn como app» en la pantalla de inicio de la app).
- **Computador (Chrome o Edge):** abre el link → ícono de instalar en la barra de direcciones (⊕) → **Instalar**.

## Tu avance

El avance se guarda **en el dispositivo y navegador** donde estudias (no se sincroniza solo). Para llevarlo a otro dispositivo, o guardarlo antes de borrar datos del navegador, usa la tarjeta **💾 Mi avance** en la pantalla de idiomas (descargar, recuperar, copiar y pegar). Si antes usabas la versión de prueba en Claude, descarga el respaldo allá y recupéralo aquí.

## Modificar los ejercicios (sin tocar el código)

Cada nivel de cada idioma es un archivo en `content/<idioma>/<nivel>.js`, con la cantidad de ejercicios que quieras por tipo. Guía paso a paso: [docs/COMO-AGREGAR-EJERCICIOS.md](docs/COMO-AGREGAR-EJERCICIOS.md). Plantilla: [docs/PLANTILLA-NIVEL.js](docs/PLANTILLA-NIVEL.js).

Cada vez que guardas un cambio, una revisión automática (pestaña **Actions**) comprueba que los archivos estén bien escritos.

## Estructura

```
index.html, css/app.css      pantalla y estilos
js/app.js                    funcionamiento de la app (notas, niveles, pantallas)
js/helpers.js                herramientas para escribir ejercicios
content/manifest.js          idiomas y niveles disponibles
content/<idioma>/<nivel>.js  ejercicios de cada nivel (a1.js … c2.js) y placement.js (prueba de nivel)
tools/validate.mjs           revisor de archivos de ejercicios (node tools/validate.mjs)
.github/workflows/           revisión automática en GitHub
sw.js, manifest.webmanifest  modo sin conexión e instalación (PWA)
icons/                       íconos
docs/                        guías y plantilla
```

## Reglas de notas

Escala 1 a 7; 60 % de aciertos = 4,0. Lección aprobada con 5,0 o más. Para subir de nivel: 2 lecciones con 5,0 o más y el examen del nivel con 5,0 o más. El examen de C2 exige 6,0.
