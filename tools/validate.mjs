// Revisa que los archivos de ejercicios estén bien escritos.  Uso:  node tools/validate.mjs
// No necesita instalar nada (solo Node.js 18 o superior).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SK = ['sel', 'rsel', 'rwr', 'wr', 'lis', 'spk', 'ord'];
const SKN = { sel: 'Elegir', rsel: 'Leer y elegir', rwr: 'Leer y responder', wr: 'Escribir', lis: 'Escuchar', spk: 'Hablar', ord: 'Ordenar' };
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MIN = 4; // mínimo de ejercicios por tipo en cada nivel
const errors = [], warnings = [];
const err = (where, msg) => errors.push(`❌ ${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`⚠️  ${where}: ${msg}`);

const ctx = { console };
vm.createContext(ctx);
const run = (file) => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file, timeout: 5000 });

try {
  ctx.window = ctx;
  run('content/manifest.js'); run('js/helpers.js');
} catch (e) { console.error('❌ No se pudo leer content/manifest.js o js/helpers.js: ' + e.message); process.exit(1); }
const CL = vm.runInContext('CapyLearn', ctx);
const M = vm.runInContext('CAPY_MANIFEST', ctx);
if (!M || !M.idiomas) { console.error('❌ content/manifest.js no define CAPY_MANIFEST.idiomas'); process.exit(1); }

const isStr = (s) => typeof s === 'string' && s.trim().length > 0;
const isRe = (r) => Object.prototype.toString.call(r) === '[object RegExp]';
// vm crea objetos de otro "mundo": se comprueba por etiqueta en vez de instanceof
const isArr = Array.isArray;

function checkRegex(where, re) {
  if (!isRe(re)) return err(where, 'se esperaba una expresión regular (entre /barras/) y se encontró otra cosa.');
  if (/[À-ɏ]/.test(re.source)) warn(where, `la expresión ${re} tiene letras con tilde, ñ, ü o ß. Se comparan contra texto SIN tildes (ñ→n, ü→u, ß→ss): escríbela sin tildes (si no, esa parte nunca coincidirá).`);
  if (/\((?:[^()\\]|\\.)*[+*]\)[+*{]/.test(re.source)) err(where, `la expresión ${re} tiene repeticiones anidadas y puede congelar la app. Simplifícala.`);
  if (re.source.length > 600) warn(where, 'expresión muy larga.');
}
function checkOk(where, ok) {
  if (!isArr(ok) || !ok.length || !ok.every(isStr)) err(where, 'las respuestas correctas (ok) están vacías o mal escritas. Separa las variantes con | .');
}
function checkOpts(w, it) {
  if (!isArr(it.o) || it.o.length < 2 || it.o.length > 4) return err(w, 'debe tener entre 2 y 4 opciones.');
  it.o.forEach((o, j) => { if (!isArr(o) || !isStr(o[0]) || !isStr(o[1])) err(w, `la opción ${j + 1} necesita texto y explicación.`); });
  if (!Number.isInteger(it.a) || it.a < 0 || it.a >= it.o.length) err(w, `la respuesta correcta (a=${it.a}) no existe: usa un número entre 0 y ${it.o.length - 1} (0 = primera opción).`);
  const txt = it.o.map((o) => isArr(o) && String(o[0]).trim().toLowerCase());
  if (new Set(txt).size !== txt.length) err(w, 'hay opciones repetidas.');
}
const CHECK = {
  sel(w, it) { if (!isStr(it.q)) err(w, 'falta la pregunta.'); checkOpts(w, it); },
  rsel(w, it) { if (!isStr(it.t)) err(w, 'falta el texto a leer.'); if (!isStr(it.q)) err(w, 'falta la pregunta.'); checkOpts(w, it); },
  rwr(w, it) { if (!isStr(it.t)) err(w, 'falta el texto a leer.'); if (!isStr(it.q)) err(w, 'falta la pregunta.'); checkOk(w, it.ok); },
  wr(w, it) {
    if (!isStr(it.q)) err(w, 'falta la frase en español.'); checkOk(w, it.ok);
    if (!isArr(it.h)) return err(w, 'las pistas de error (h) deben ser una lista, aunque sea vacía: [].');
    it.h.forEach((p, j) => { if (!isArr(p) || !isStr(p[1])) return err(w, `la pista ${j + 1} debe ser [/regex/,'mensaje'].`); checkRegex(`${w} pista ${j + 1}`, p[0]); });
  },
  lis(w, it) { if (!isStr(it.say)) err(w, 'falta la frase que se escucha.'); checkOk(w, it.ok); },
  spk(w, it) {
    if (!isStr(it.q)) err(w, 'falta la consigna.'); if (!isStr(it.ex)) err(w, 'falta el ejemplo de respuesta (ex).');
    if (!isArr(it.chk) || !it.chk.length) return err(w, 'faltan los criterios de corrección (chk).');
    let sum = 0;
    it.chk.forEach((c, j) => { if (!isArr(c) || !isStr(c[1]) || typeof c[2] !== 'number' || !(c[2] > 0)) return err(w, `el criterio ${j + 1} debe ser [/regex/,'mensaje',peso] con peso mayor que 0.`); checkRegex(`${w} criterio ${j + 1}`, c[0]); sum += c[2]; });
    if (Math.abs(sum - 1) > 0.011) warn(w, `los pesos de los criterios suman ${sum.toFixed(2)} (lo normal es 1).`);
  },
  ord(w, it) {
    if (!isStr(it.es)) err(w, 'falta la frase en español.');
    if (!isStr(it.ok) || it.ok.trim().split(/\s+/).length < 2) err(w, 'la frase correcta (ok) debe tener al menos 2 palabras.');
  },
};

function checkItems(where, level, d) {
  if (!d || typeof d !== 'object') return err(where, 'el archivo no entregó datos.');
  SK.forEach((k) => {
    const a = d[k];
    if (!isArr(a)) return err(where, `falta la lista "${SKN[k]}" (${k}:[ ... ]).`);
    if (a.length < MIN) err(where, `"${SKN[k]}" tiene ${a.length} ejercicios; el mínimo es ${MIN}.`);
    const seen = new Set();
    a.forEach((it, i) => {
      const w = `${where} · ${SKN[k]} #${i + 1}`;
      if (!it || typeof it !== 'object') return err(w, 'ejercicio vacío o mal escrito (¿sobra una coma?).');
      if (!isStr(it.em)) err(w, 'falta el emoji (primer dato).');
      CHECK[k](w, it);
      if (!isStr(w)) return;
      const key = String(it.q || it.es || it.say || '').trim().toLowerCase() + '|' + String(it.t || '').slice(0, 40);
      if (seen.has(key)) warn(w, 'enunciado repetido en este nivel.'); seen.add(key);
    });
  });
  Object.keys(d).forEach((k) => { if (!SK.includes(k) && k !== 'examen') err(where, `clave desconocida "${k}". Las válidas: ${SK.join(', ')}, examen.`); });
  if (d.examen !== undefined) {
    if (!Number.isInteger(d.examen) || d.examen < 1) err(where, '"examen" debe ser un número entero mayor que 0.');
    else SK.forEach((k) => { if (isArr(d[k]) && d.examen >= d[k].length) err(where, `"examen: ${d.examen}" es demasiado: "${SKN[k]}" tiene solo ${d[k].length} ejercicios y deben quedar algunos para las lecciones.`); });
  }
}

// ---- recorrer manifiesto ----
const contentDir = path.join(root, 'content');
const langDirs = fs.readdirSync(contentDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
Object.keys(M.idiomas).forEach((l) => { if (!langDirs.includes(l)) err('manifest.js', `el idioma "${l}" está en el manifiesto pero no existe la carpeta content/${l}/.`); });
langDirs.forEach((l) => { if (!M.idiomas[l]) err(`content/${l}`, 'la carpeta no está en content/manifest.js. Agrégala o bórrala.'); });

let nLevels = 0, nEx = 0;
for (const l of Object.keys(M.idiomas)) {
  if (!langDirs.includes(l)) continue;
  const niveles = M.idiomas[l].niveles || [];
  if (!niveles.includes('A1')) err('manifest.js', `${l}: el nivel A1 es obligatorio.`);
  niveles.forEach((n) => { if (!LEVELS.includes(n)) err('manifest.js', `${l}: nivel "${n}" no existe (usa ${LEVELS.join(', ')}).`); });
  const expected = new Set(['placement.js', ...niveles.map((n) => n.toLowerCase() + '.js')]);
  fs.readdirSync(path.join(contentDir, l)).forEach((f) => { if (!expected.has(f)) err(`content/${l}/${f}`, 'este archivo no está en el manifiesto (o su nombre no es el nivel en minúscula, ej. a2.js).'); });
  // prueba de nivel
  const pf = `content/${l}/placement.js`;
  if (!fs.existsSync(path.join(root, pf))) err(pf, 'falta el archivo de la prueba de nivel.');
  else {
    try { run(pf); } catch (e) { err(pf, 'no se pudo leer: ' + e.message); }
    const P = CL.place[l];
    if (!P) err(pf, `no se registró (debe comenzar con CapyLearn.placement('${l}',{ ... ).`);
    else SK.forEach((k) => {
      if (!isArr(P[k]) || P[k].length !== 2) return err(pf, `"${SKN[k]}" debe tener exactamente 2 ejercicios (uno de nivel A1 y uno de A2).`);
      P[k].forEach((it, i) => CHECK[k](`${pf} · ${SKN[k]} #${i + 1}`, it));
    });
  }
  for (const n of niveles) {
    const f = `content/${l}/${n.toLowerCase()}.js`;
    if (!fs.existsSync(path.join(root, f))) { err(f, 'falta el archivo (está en el manifiesto).'); continue; }
    try { run(f); } catch (e) { err(f, 'error de escritura en el archivo: ' + e.message + '. Suele ser una coma, comilla o ` de más o de menos.'); continue; }
    const d = CL.data[l] && CL.data[l][n];
    if (!d) { err(f, `no se registró (debe comenzar con CapyLearn.level('${l}','${n}',{ ... ).`); continue; }
    checkItems(f, n, d); nLevels++;
    SK.forEach((k) => { if (isArr(d[k])) nEx += d[k].length; });
  }
}

warnings.forEach((w) => console.log(w));
errors.forEach((e) => console.log(e));
console.log(`\nRevisados ${nLevels} niveles, ${nEx} ejercicios. ${errors.length} error(es), ${warnings.length} aviso(s).`);
if (errors.length) { console.log('Corrige los errores marcados con ❌ antes de publicar.'); process.exit(1); }
console.log('✅ Todo en orden.');
