// PLANTILLA de un nivel. Cópiala, cambia 'en' y 'A2' por el idioma y nivel, y llena los ejercicios.
// El archivo debe llamarse como el nivel en minúscula (a2.js) y estar en content/<idioma>/.
// Cada lista puede tener la cantidad de ejercicios que quieras (mínimo 4). No hace falta que todas tengan la misma.
// Reglas de oro: cada ejercicio termina con coma ( , ) · los textos van entre comillas invertidas ` ` · no escribas ` ni ${ dentro de un texto.

CapyLearn.level('en', 'A2', {

  // examen: 3,   // (opcional) cuántos ejercicios del FINAL de cada lista se reservan para el examen. Si no lo pones: un tercio.

  // ELEGIR: SEL(emoji, frase con ___, número de la opción correcta (0 = la primera), opción1, explicación1, opción2, explicación2, opción3, explicación3)
  sel: [
    SEL(`📺`, `Yesterday she ___ TV.`, 0, `watched`, `Correcto: pasado regular = verbo + -ed.`, `watch`, `«watch» es presente.`, `watching`, `«watching» es la forma -ing.`),
  ],

  // LEER Y ELEGIR: RSEL(emoji, texto a leer, pregunta, número de la correcta, opción1, explicación1, opción2, explicación2, ...)
  rsel: [
    RSEL(`🏖️`, `Last weekend, Maria went to the beach. It rained in the afternoon.`, `What happened in the afternoon?`, 1, `They swam`, `No: eso no está en el texto.`, `It rained`, `Correcto: «it rained in the afternoon».`),
  ],

  // LEER Y RESPONDER: RWR(emoji, texto, pregunta, `respuesta1|respuesta2|otra variante`, explicación)
  rwr: [
    RWR(`🌴`, `Tom lives in Miami.`, `Where does Tom live?`, `Miami|In Miami|He lives in Miami`, `La pregunta "Where" pide un lugar.`),
  ],

  // ESCRIBIR: WR(emoji, frase en español, `respuesta1|respuesta2`, [ [/error típico/, 'pista que se muestra'] ], explicación)
  // Las pistas pueden quedar vacías: [] . Dentro de /.../ escribe SIN tildes y en minúscula.
  wr: [
    WR(`🎓`, `Yo soy estudiante.`, `I am a student`, [[/i am student/, `Falta "a": a student.`]], `am + a + profesión.`),
  ],

  // ESCUCHAR: LIS(emoji, frase que se escucha, 0 (= se debe escribir lo mismo) o `variante1|variante2`, explicación)
  lis: [
    LIS(`🚲`, `I have a red bike.`, 0, `"have" = tener, "red" = rojo.`),
  ],

  // HABLAR: SPK(emoji, consigna, ejemplo de respuesta, [ [/qué buscar/, 'mensaje', peso] , ... ], explicación)
  // Los pesos deberían sumar 1 (por ejemplo 0.5 + 0.5). /regex/ sin tildes y en minúscula.
  spk: [
    SPK(`👋`, `Saluda y di cómo te llamas.`, `Hello, my name is Chris.`, [[/(hello|hi)/, `Saludaste.`, 0.5], [/(my name is|i am)/, `Dijiste tu nombre.`, 0.5]], `Hello + my name is + tu nombre.`),
  ],

  // ORDENAR: ORD(emoji, frase en español, frase correcta en el idioma, explicación)
  ord: [
    ORD(`🐶`, `Yo tengo un perro`, `I have a dog`, `sujeto + verbo + complemento.`),
  ],
});
