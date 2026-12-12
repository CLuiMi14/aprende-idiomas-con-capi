# Cómo agregar o editar ejercicios

No necesitas saber programar. Cada **nivel de cada idioma** es un archivo aparte. Editas solo ese archivo y el resto de la app no se toca.

## 1. Dónde están los ejercicios

```
content/
  manifest.js        ← lista de idiomas y niveles que existen
  en/  a1.js a2.js b1.js b2.js c1.js c2.js placement.js     (inglés)
  pt/  ...                                                  (portugués)
  de/  ...                                                  (alemán)
  it/  ...                                                  (italiano)
  fr/  ...                                                  (francés)
```

- `a2.js` = ejercicios del nivel A2 de ese idioma. `placement.js` = la prueba de nivel inicial (2 ejercicios por tipo).
- Cada archivo tiene 7 listas, una por tipo de ejercicio: `sel` (elegir), `rsel` (leer y elegir), `rwr` (leer y responder), `wr` (escribir), `lis` (escuchar), `spk` (hablar) y `ord` (ordenar).
- **Cada lista puede tener la cantidad que quieras** (mínimo 4). Inglés A2 puede tener 20 de cada tipo e italiano A2 solo 10. No hay que tocar el código.

## 2. Editar o agregar un ejercicio (desde el navegador, también en el celular)

1. Entra a tu repositorio en GitHub y abre la carpeta `content`, luego el idioma, luego el archivo del nivel (por ejemplo `content/en/a2.js`).
2. Toca el ícono del lápiz ✏️ (**Edit this file**).
3. Para **editar**, cambia el texto del ejercicio. Para **agregar**, copia una línea completa de ejercicio de la misma lista, pégala justo debajo y cambia los textos. Mira la plantilla en [`docs/PLANTILLA-NIVEL.js`](PLANTILLA-NIVEL.js): tiene un ejemplo de cada tipo.
4. Abajo toca **Commit changes** (guardar). La revisión automática corre sola (pestaña **Actions**): ✅ verde = todo bien; ❌ rojo = hay un error, ábrela y lee el mensaje (dice el archivo y el número de ejercicio).
5. En 1 o 2 minutos la app publicada se actualiza. En el teléfono o computador, ábrela con internet; si ya la tenías abierta, ciérrala y ábrela de nuevo.

## 3. Reglas para no romper el archivo

- Cada ejercicio termina con una **coma** `,` (después del paréntesis de cierre).
- Los textos van entre **comillas invertidas** `` ` `` (la tecla junto a la Ñ en muchos teclados). No escribas una comilla invertida ni `${` dentro de un texto.
- Para citar palabras puedes usar «así» o "así".
- Dentro de `/ ... /` (las pistas de **escribir** y los criterios de **hablar**) escribe **sin tildes, sin ñ y en minúscula** (el programa compara contra texto sin tildes). No uses comas ni guiones ahí.
- En **elegir** y **leer y elegir**, el número después de la frase indica cuál opción es la correcta: `0` = la primera, `1` = la segunda, `2` = la tercera. Que haya solo una correcta.
- En **escribir**, **escuchar** y **leer y responder**, separa las respuestas aceptadas con `|` (por ejemplo `I am ten|I am ten years old`).
- En inglés se usa ortografía de Estados Unidos (color, neighbor, canceled).

## 4. Revisar antes de guardar (opcional)

Si tienes Node.js instalado: `node tools/validate.mjs`. Revisa todos los archivos y avisa de errores en español. Sin Node.js no hace falta: GitHub lo hace solo cuando guardas.

## 5. Cambiar la cantidad de ejercicios: ¿qué pasa con el avance guardado?

- Cada ejercicio se identifica por su **lista y su posición** (por ejemplo, el 4.º de «Elegir» de A2).
- **Agregar ejercicios al final de una lista: no pasa nada malo.** Las notas, niveles y calendario ya ganados no cambian. Los ejercicios nuevos aparecen como «sin hacer».
- **Quitar, mover o insertar ejercicios en medio**: las notas y los niveles tampoco cambian, pero la app puede considerar «ya hecho» o «con error» a un ejercicio distinto del que lo era antes. Es inofensivo; si te importa, agrega siempre al final.
- **Reparto lección / examen:** los últimos ejercicios de cada lista se reservan para el examen del nivel; el resto son de las lecciones. Por defecto es **un tercio** (con 9 ejercicios: 6 lecciones + 3 examen; con 20: 13 + 7). Si quieres otro número, agrega `examen: 5,` en la primera línea dentro del archivo del nivel (mira la plantilla).
- Cada lección usa 3 ejercicios y el examen 3. Con muchos ejercicios sin repetir, el banco dura más tiempo.
- Un ejercicio ya hecho que cambia de lista (de lección a examen) puede volver a salir; no afecta las notas.

## 6. Agregar un nivel nuevo o un idioma

- **Nivel que falta** (por ejemplo un C2 nuevo): crea `content/<idioma>/c2.js` (copia la plantilla) y agrega `'C2'` a la lista de ese idioma en `content/manifest.js`.
- **Quitar un nivel**: bórralo del manifiesto y borra el archivo (la revisión automática te avisa si queda algo sin coincidir).
- **Idioma nuevo**: además de la carpeta y el manifiesto, hay que registrar su nombre, bandera y animal en `js/app.js` (sección `LANGS`). Para eso pide ayuda.

## 7. Si algo sale mal

En GitHub abre el archivo → **History** → elige la versión anterior → **Revert**. Nada se pierde.
