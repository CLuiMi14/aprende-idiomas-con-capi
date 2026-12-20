// ---------- Idiomas ----------
const LANGS={
 en:{n:'Inglés',full:'Inglés americano',in:'en inglés',tts:'en-US',ttsc:'en',dict:'en-US',an:'águila calva',av:'eagleUS',flag:'us'},
 pt:{n:'Portugués',full:'Portugués de Brasil',in:'en portugués',tts:'pt-BR',ttsc:'pt-BR',dict:'pt-BR',an:'tucán',av:'toucan',flag:'br'},
 de:{n:'Alemán',full:'Alemán',in:'en alemán',tts:'de-DE',ttsc:'de',dict:'de-DE',an:'águila',av:'eagleDE',flag:'de'},
 it:{n:'Italiano',full:'Italiano',in:'en italiano',tts:'it-IT',ttsc:'it',dict:'it-IT',an:'lobo capitolino',av:'wolf',flag:'it'},
 fr:{n:'Francés',full:'Francés de Francia',in:'en francés',tts:'fr-FR',ttsc:'fr',dict:'fr-FR',an:'gallo galo',av:'rooster',flag:'fr'}
};
const LCODES=Object.keys(LANGS).filter(c=>CAPY_MANIFEST.idiomas[c]);
// ---------- Utilidades ----------
const LV=['A1','A2','B1','B2','C1','C2'];
const LVDESC={A1:'Primeras palabras: te presentas y entiendes frases muy simples.',A2:'Situaciones cotidianas: compras, familia, rutina, el pasado simple.',B1:'Te defiendes solo: viajes, opiniones simples, textos cortos.',B2:'Conversas con fluidez y entiendes textos más largos.',C1:'Uso avanzado: matices, trabajo y estudios exigentes.',C2:'Casi nativo: entiendes todo con facilidad.'};
const LVICON={A1:'🌱',A2:'🌿',B1:'🌳',B2:'🌲',C1:'🏔️',C2:'🌟'};
const SK={sel:{n:'Elegir',e:'🎯',d:'Elige la opción correcta'},rsel:{n:'Leer y elegir',e:'📖',d:'Lee y elige la respuesta'},rwr:{n:'Leer y responder',e:'✍️',d:'Lee y responde escribiendo'},wr:{n:'Escribir',e:'📝',d:'Traduce o completa escribiendo'},lis:{n:'Escuchar',e:'🎧',d:'Escucha y escribe lo que oyes'},spk:{n:'Hablar',e:'🗣️',d:'Responde con tu voz'},ord:{n:'Ordenar',e:'🧩',d:'Ordena las palabras'}};
const SKS=Object.keys(SK);
const LESSON_SIZE=3,PASS_NOTA=5.0,LESSONS_NEEDED=2,FINAL_NOTA=6.0;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const fmt=n=>n.toFixed(1).replace('.',',');
const pad=n=>String(n).padStart(2,'0');
const dayKey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function nota(p){const n=p<0.6?1+3*p/0.6:4+3*(p-0.6)/0.4;return Math.round(n*10)/10;}
const CONTR=[[/\bi'm\b/g,'i am'],[/\bhe's\b/g,'he is'],[/\bshe's\b/g,'she is'],[/\bit's\b/g,'it is'],[/\bthey're\b/g,'they are'],[/\bwe're\b/g,'we are'],[/\byou're\b/g,'you are'],[/\bdon't\b/g,'do not'],[/\bdoesn't\b/g,'does not'],[/\bdidn't\b/g,'did not'],[/\bisn't\b/g,'is not'],[/\baren't\b/g,'are not'],[/\bcan't\b/g,'can not'],[/\bwhere's\b/g,'where is'],[/\bwhat's\b/g,'what is'],[/\bi've\b/g,'i have'],[/\bwe've\b/g,'we have'],[/\byou've\b/g,'you have'],[/\bthey've\b/g,'they have'],[/\b(i|we|you|they|he|she|it)'ll\b/g,'$1 will'],[/\bwon't\b/g,'will not'],[/\bhasn't\b/g,'has not'],[/\bhaven't\b/g,'have not'],[/\bwasn't\b/g,'was not'],[/\bweren't\b/g,'were not'],[/\bshouldn't\b/g,'should not']];
function norm(s){s=String(s).toLowerCase().replace(/[’`´]/g,"'");if(LC==='en')CONTR.forEach(([r,t])=>s=s.replace(r,t));return s.replace(/[^\p{L}\p{N}' ]+/gu,' ').replace(/\s+/g,' ').trim();}
const loose=s=>s.replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[̀-ͯ]/g,'');
const loose2=s=>s.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/œ/g,'oe').normalize('NFD').replace(/[̀-ͯ]/g,'');
const eqTok=(a,b)=>a===b||loose(a)===loose(b)||loose2(a)===loose2(b);
function lcs(a,b){const n=a.length,m=b.length,d=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=eqTok(a[i],b[j])?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);const ma=new Set(),mb=new Set();let i=0,j=0;while(i<n&&j<m){if(eqTok(a[i],b[j])){ma.add(i);mb.add(j);i++;j++;}else if(d[i+1][j]>=d[i][j+1])i++;else j++;}return{n:d[0][0],ma,mb};}

// ---------- Estado y guardado (por dispositivo, un perfil por idioma) ----------
const KEY2='idiomas_proto_v2',KEY1='ingles_proto_v1';
const freshL=()=>({placed:false,lv:{},seen:{},hist:[],errs:[],days:{}});
let ROOT={name:'',langs:{}};
try{const r=localStorage.getItem(KEY2);if(r){ROOT=Object.assign(ROOT,JSON.parse(r));}else{const o=localStorage.getItem(KEY1);if(o)ROOT.langs.en=Object.assign(freshL(),JSON.parse(o));}}catch(e){}
let S=null,LC=null,BANK=null,PLACE=null,ITEMS=null;
const ITEMSBY={};
let saveWarnAt=0;
function save(){try{localStorage.setItem(KEY2,JSON.stringify(ROOT));return true;}catch(e){const n=Date.now();if(n-saveWarnAt>10000){saveWarnAt=n;toast('⚠️ No pude guardar tu avance (almacenamiento lleno o bloqueado). Descarga un respaldo.');}return false;}}
function buildItems(code){if(ITEMSBY[code])return ITEMSBY[code];const B=LOADED[code].BANK,P=LOADED[code].PLACE,I={};
  SKS.forEach(k=>{Object.keys(B[k]).forEach(l=>B[k][l].forEach((it,i)=>{it.id=k+'.'+l+'.'+i;it.skill=k;it.level=l;it.idx=i;I[it.id]=it;}));P[k].forEach((it,i)=>{it.id='P.'+k+'.'+i;it.skill=k;it.level=LV[i];I[it.id]=it;});});
  return ITEMSBY[code]=I;}
function selectLang(code){LC=code;S=ROOT.langs[code]||(ROOT.langs[code]=freshL());SKS.forEach(k=>{if(S.lv[k]==null)S.lv[k]=0;});BANK=LOADED[code].BANK;PLACE=LOADED[code].PLACE;CFG=LOADED[code].CFG;ITEMS=buildItems(code);}
// ---------- Carga de contenido (un archivo por idioma y nivel) ----------
let CFG={};const LOADED={},LOADING={};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=false;const t=setTimeout(()=>{s.remove();no(new Error('tiempo agotado'));},15000);s.onload=()=>{clearTimeout(t);ok();};s.onerror=()=>{clearTimeout(t);s.remove();no(new Error('no se pudo cargar'));};document.head.appendChild(s);});}
// Carga placement + niveles de un idioma. Un nivel roto no bloquea a los demás: queda "no disponible".
function loadLang(code){
  if(LOADED[code])return Promise.resolve(LOADED[code]);
  if(LOADING[code])return LOADING[code];
  const info=CAPY_MANIFEST.idiomas[code],base='content/'+code+'/';
  const files=['placement'].concat(info.niveles.map(l=>l.toLowerCase()));
  return LOADING[code]=Promise.all(files.map(f=>loadScript(base+f+'.js').then(()=>null,e=>base+f+'.js: '+e.message))).then(errs=>{
    errs=errs.filter(Boolean);
    const D=CapyLearn.data[code]||{},P=CapyLearn.place[code];
    if(!P)throw new Error('Falta la prueba de nivel de '+code+' ('+(errs.join('; ')||'archivo sin registrar')+')');
    const B={};SKS.forEach(k=>{B[k]={};});const C={};const broken=[];
    info.niveles.forEach(l=>{const d=D[l];if(!d||!SKS.every(k=>Array.isArray(d[k])&&d[k].length)){broken.push(l);return;}SKS.forEach(k=>{B[k][l]=d[k];});C[l]={examen:d.examen};});
    if(!B.sel.A1)throw new Error('Falta el nivel A1 de '+code+' ('+(errs.join('; ')||'archivo con errores')+')');
    if(broken.length||errs.length)console.warn('[CapyLearn] niveles no disponibles en '+code+':',broken,errs);
    delete LOADING[code];return LOADED[code]={BANK:B,PLACE:P,CFG:C,broken};
  },e=>{delete LOADING[code];throw e;});
}
async function openLang(code){
  toast('Cargando '+LANGS[code].n+'…');
  try{await loadLang(code);selectLang(code);go('home');if(LOADED[code].broken.length)toast('Atención: no se pudieron cargar los niveles '+LOADED[code].broken.join(', ')+'.');}
  catch(e){console.error(e);toast('No pude cargar '+LANGS[code].n+'. Revisa tu conexión y vuelve a intentar.');}
}

// ---------- Lógica de niveles ----------
// Los ejercicios del final de cada tipo se reservan para el examen; el resto son de lecciones.
// Cantidad de examen: la que diga el archivo del nivel ("examen: N") o, si no, un tercio (mínimo 1). 9 ejercicios -> 3 de examen.
function examCount(level,n){const e=CFG[level]&&CFG[level].examen;const want=Number.isInteger(e)&&e>0?e:Math.max(1,Math.round(n/3));return Math.max(1,Math.min(want,n-1));}
function pool(skill,level,part){const a=BANK[skill][level]||[];const k=a.length-examCount(level,a.length);return part==='exam'?a.slice(k):a.slice(0,k);}
function pick(items,n){const un=shuffle(items.filter(i=>!S.seen[i.id])),se=shuffle(items.filter(i=>S.seen[i.id]));const chosen=un.concat(se).slice(0,n);return{items:chosen,reused:chosen.filter(i=>S.seen[i.id]).length};}
const minLvOf=s=>Math.min(...SKS.map(k=>s.lv[k]||0));
const minLv=()=>minLvOf(S);
const hasContent=(skill,lv)=>!!BANK[skill][LV[lv]];
const needNota=lv=>lv===5?FINAL_NOTA:PASS_NOTA;
const doneOf=(s,k)=>s.hist.some(h=>h.skill===k&&h.lv===5&&h.kind==='exam'&&h.nota>=FINAL_NOTA);
const courseDone=s=>!!s.placed&&SKS.every(k=>doneOf(s,k));
const lastCounted=(skill,lv)=>{const a=S.hist.filter(h=>h.skill===skill&&h.lv===lv&&['lesson','exam','refuerzo'].includes(h.kind));return a[a.length-1];};
const passedOf=(s,skill,lv)=>s.hist.filter(h=>h.skill===skill&&h.lv===lv&&(h.kind==='lesson'||h.kind==='refuerzo')&&h.nota>=PASS_NOTA).length;
const passedLessons=(skill,lv)=>passedOf(S,skill,lv);
const avgOf=s=>{const h=s.hist.filter(h=>['lesson','exam','refuerzo'].includes(h.kind));return h.length?h.reduce((a,b)=>a+b.nota,0)/h.length:null;};
const avgNota=()=>avgOf(S);
function skillAvg(k){const h=S.hist.filter(h=>h.skill===k&&['lesson','exam','refuerzo'].includes(h.kind));return h.length?h.reduce((a,b)=>a+b.nota,0)/h.length:null;}
function weakest(){const open=SKS.filter(k=>!doneOf(S,k));const pool0=open.length?open:SKS;const att=pool0.filter(k=>skillAvg(k)!==null);const lvmin=Math.min(...pool0.map(k=>S.lv[k]));const c=pool0.filter(k=>S.lv[k]===lvmin);const p=att.length?att:c;return p.slice().sort((a,b)=>(skillAvg(a)??9)-(skillAvg(b)??9))[0]||SKS[0];}
function streakOf(days){let n=0;const d=new Date();if(!days[dayKey(d)])d.setDate(d.getDate()-1);while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1);}return n;}
const streak=()=>streakOf(S.days);
function globalDays(){const o={};LCODES.forEach(c=>{const s=ROOT.langs[c];if(s)Object.keys(s.days).forEach(d=>o[d]=1);});return o;}
const todayDone=()=>S.hist.filter(h=>h.date===dayKey()&&h.kind!=='practice'&&h.kind!=='repaso').length;
function progressOf(s){if(!s.placed)return 0;const m=minLvOf(s);let t=0;SKS.forEach(k=>{t+=Math.min(passedOf(s,k,s.lv[k]),LESSONS_NEEDED)/LESSONS_NEEDED;});return t/SKS.length;}

// ---------- Voz (dictado y lectura con las funciones del navegador) ----------
let TTS=null,DICT=null,listening=false;
(function(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;let rec=null;
  const setState=s=>{listening=s==='listening';const m=$('#mic');if(m)m.textContent=listening?'⏹ Detener':'🎤 Hablar';};
  DICT={
    start({language}){return new Promise((ok,no)=>{try{rec=new SR();rec.lang=language;rec.interimResults=true;rec.continuous=false;let started=false;
      rec.onstart=()=>{started=true;setState('listening');ok();};
      rec.onresult=ev=>{let txt='',fin=false;for(const r of ev.results){txt+=r[0].transcript;if(r.isFinal)fin=true;}const x=$('#ans');if(x&&txt)x.value=txt.trim();};
      rec.onerror=ev=>{setState('idle');if(!started)no({code:ev.error==='not-allowed'||ev.error==='service-not-allowed'?'not_granted':ev.error==='language-not-supported'?'unavailable':'error'});};
      rec.onend=()=>setState('idle');
      rec.start();}catch(e){no({code:'error'});}});},
    stop(){try{rec&&rec.stop();}catch(e){}return Promise.resolve();}
  };})();
function speak(text,rate){
  const cfg=LANGS[LC];
  const fb=()=>{try{const u=new SpeechSynthesisUtterance(text);u.lang=cfg.tts;u.rate=rate||1;const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').toLowerCase().startsWith(cfg.tts.slice(0,2)));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){toast('Tu navegador no puede reproducir audio aquí.');}};
  if(TTS){TTS.speak(text,{language:cfg.ttsc,rate:rate||1}).catch(fb);}else fb();
}
// Descarga del respaldo: archivo normal del navegador
const DL={save({filename,data}){const u=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return Promise.resolve();}};
// Instalación como app (PWA)
let installBtn=null,deferredPrompt=null;
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(!isStandalone()){installBtn={st:'available'};if(!cur&&nav==='menu')view();}});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;installBtn=null;toast('¡CapyLearn instalada!');if(!cur&&nav==='menu')view();});

// ---------- Ilustraciones ----------
function capy(m='happy',size=96){
  const eye=m==='sad'?'<path d="M30 42q4-4 8 0M62 42q4-4 8 0" stroke="#2d2a3e" stroke-width="3" fill="none" stroke-linecap="round"/>':'<circle cx="34" cy="42" r="4.5" fill="#2d2a3e"/><circle cx="66" cy="42" r="4.5" fill="#2d2a3e"/><circle cx="35.5" cy="40.5" r="1.5" fill="#fff"/><circle cx="67.5" cy="40.5" r="1.5" fill="#fff"/>';
  const mouth=m==='sad'?'<path d="M43 78q7-5 14 0" stroke="#4a2e1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>':m==='wow'?'<ellipse cx="50" cy="77" rx="4" ry="5" fill="#4a2e1a"/>':'<path d="M42 74q8 9 16 0" stroke="#4a2e1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Capi, el capibara"><circle cx="24" cy="22" r="9" fill="#8a5a36"/><circle cx="24" cy="22" r="4.5" fill="#d99a86"/><circle cx="76" cy="22" r="9" fill="#8a5a36"/><circle cx="76" cy="22" r="4.5" fill="#d99a86"/><path d="M50 14c-22 0-38 14-38 36 0 16 8 32 38 40 30-8 38-24 38-40 0-22-16-36-38-36z" fill="#b5834f"/><rect x="26" y="52" width="48" height="36" rx="18" fill="#cfa06b"/><rect x="34" y="50" width="32" height="14" rx="7" fill="#5a3a22"/><ellipse cx="44" cy="57" rx="3" ry="2.2" fill="#2d1b0e"/><ellipse cx="56" cy="57" rx="3" ry="2.2" fill="#2d1b0e"/>${eye}${mouth}</svg>`;
}
const AN={
eagleUS:'<ellipse cx="50" cy="78" rx="32" ry="20" fill="#5b3a29"/><circle cx="50" cy="44" r="26" fill="#fff"/><path d="M46 46q24 2 26 20q-16-2-26-8z" fill="#f2b705"/><circle cx="42" cy="38" r="4" fill="#2d2a3e"/><path d="M33 31l16 6" stroke="#2d2a3e" stroke-width="3" stroke-linecap="round"/>',
toucan:'<circle cx="40" cy="58" r="30" fill="#232323"/><ellipse cx="34" cy="76" rx="14" ry="11" fill="#fff"/><path d="M52 42Q92 38 98 60Q78 66 52 62Z" fill="#f4a21b"/><path d="M82 44Q96 48 98 60Q90 63 83 62Z" fill="#e63946"/><circle cx="44" cy="50" r="8" fill="#4cc9f0"/><circle cx="44" cy="50" r="4.5" fill="#fff"/><circle cx="45" cy="50" r="2.4" fill="#232323"/>',
eagleDE:'<ellipse cx="50" cy="78" rx="32" ry="20" fill="#2b2b2b"/><circle cx="50" cy="44" r="26" fill="#3a3a3a"/><path d="M46 46q24 2 26 20q-16-2-26-8z" fill="#f2b705"/><circle cx="42" cy="38" r="5" fill="#f2b705"/><circle cx="42" cy="38" r="2.6" fill="#111"/><path d="M32 30l16 6" stroke="#dd0000" stroke-width="3.5" stroke-linecap="round"/>',
wolf:'<polygon points="20,10 42,38 12,44" fill="#6c7689"/><polygon points="80,10 58,38 88,44" fill="#6c7689"/><polygon points="22,18 36,36 18,40" fill="#f6b7c1"/><polygon points="78,18 64,36 82,40" fill="#f6b7c1"/><ellipse cx="50" cy="54" rx="31" ry="30" fill="#8d99ae"/><ellipse cx="50" cy="70" rx="16" ry="13" fill="#e3e6ee"/><ellipse cx="50" cy="62" rx="6" ry="4.5" fill="#2d2a3e"/><circle cx="37" cy="46" r="4.5" fill="#f2c14e"/><circle cx="63" cy="46" r="4.5" fill="#f2c14e"/><circle cx="37" cy="46" r="2" fill="#111"/><circle cx="63" cy="46" r="2" fill="#111"/><path d="M44 76q6 5 12 0" stroke="#2d2a3e" stroke-width="2" fill="none" stroke-linecap="round"/>',
rooster:'<ellipse cx="44" cy="84" rx="32" ry="20" fill="#2c4a9a"/><circle cx="42" cy="22" r="9" fill="#e63946"/><circle cx="52" cy="16" r="9" fill="#e63946"/><circle cx="62" cy="22" r="9" fill="#e63946"/><circle cx="50" cy="46" r="26" fill="#f4f1ea"/><path d="M70 40l22 7-22 8z" fill="#f4a21b"/><ellipse cx="68" cy="62" rx="7" ry="10" fill="#e63946"/><circle cx="54" cy="40" r="4" fill="#2d2a3e"/><circle cx="55" cy="39" r="1.3" fill="#fff"/>'
};
const animal=(code,size=64)=>`<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${esc(LANGS[code].an)}">${AN[LANGS[code].av]}</svg>`;
const FLAGS={
us:'<rect width="30" height="20" fill="#fff"/>'+[0,1,2,3,4,5,6].map(i=>`<rect y="${i*3.08}" width="30" height="1.54" fill="#b22234"/>`).join('')+'<rect width="13" height="10.8" fill="#3c3b6e"/>',
br:'<rect width="30" height="20" fill="#009739"/><polygon points="15,2 27,10 15,18 3,10" fill="#fedd00"/><circle cx="15" cy="10" r="4.4" fill="#012169"/>',
de:'<rect width="30" height="6.7" fill="#111"/><rect y="6.7" width="30" height="6.7" fill="#dd0000"/><rect y="13.4" width="30" height="6.6" fill="#ffce00"/>',
it:'<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
fr:'<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>'
};
const flag=(code,w=30)=>`<svg viewBox="0 0 30 20" width="${w}" height="${w*2/3}" class="flag" aria-hidden="true">${FLAGS[LANGS[code].flag]}</svg>`;
const mascots=(m='happy',s=84)=>`<div class="mascots">${capy(m,s)}${LC?animal(LC,Math.round(s*0.62)):''}</div>`;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2800);}

// ---------- Extras: información, PIN opcional y aviso de respaldo ----------
const APP_VER='1.1';
const KPIN='capy_pin',KBK='capy_lastbk',KSINCE='capy_since',KPREV='idiomas_proto_v2_prev';
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch(e){return false;}};
if(!lsGet(KSINCE))lsSet(KSINCE,String(Date.now()));
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
const markBackup=()=>lsSet(KBK,String(Date.now()));
function bkDays(){const t=+lsGet(KBK)||+lsGet(KSINCE)||Date.now();return Math.max(0,Math.floor((Date.now()-t)/864e5));}
const hasProgress=()=>LCODES.some(c=>ROOT.langs[c]&&ROOT.langs[c].placed);
const bkDue=()=>hasProgress()&&bkDays()>=7;
function overlay(html){const o=document.createElement('div');o.className='ovl';o.innerHTML='<div class="ovl-box">'+html+'</div>';document.body.appendChild(o);return o;}
function showInfo(){
  const o=overlay(`<h2>ℹ️ CapyLearn ${APP_VER}</h2><ul class="small info">
<li><b>Qué es:</b> practica inglés, portugués, alemán, italiano y francés con Capi. Niveles A1 a C2, notas de 1 a 7.</li>
<li><b>Tus datos:</b> el avance se guarda solo en este dispositivo. No hay cuentas ni servidor.</li>
<li><b>Respaldo:</b> descárgalo cada semana. El archivo no está cifrado: guárdalo en un lugar seguro.</li>
<li><b>Micrófono (🎤):</b> el navegador puede enviar tu voz a su proveedor (en Chrome, Google) para transcribirla. Si no quieres, escribe.</li>
<li><b>PIN:</b> es opcional. Solo bloquea la pantalla al abrir; no cifra los datos.</li>
<li><b>Ejercicios:</b> no fueron revisados por hablantes nativos. Si ves un error, se corrige en los archivos de content/.</li>
<li><b>Sin conexión:</b> funciona después de abrirla una vez con internet.</li></ul><button class="btn" data-x>Cerrar</button>`);
  o.querySelector('[data-x]').onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove();};}
const pinOK=()=>!!(window.crypto&&crypto.subtle&&window.TextEncoder);
async function hashPin(p,salt){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+p));return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,'0')).join('');}
function getPin(){try{const p=JSON.parse(lsGet(KPIN)||'null');return p&&p.h&&p.s?p:null;}catch(e){return null;}}
const pinField=(id,ph)=>`<input class="inp" id="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="${ph}">`;
function managePin(){
  if(!pinOK()){toast('Este navegador no permite crear un PIN.');return;}
  const p=getPin();
  const o=overlay(p?`<h2>🔒 PIN activo</h2><p class="small muted">Escribe tu PIN actual para quitarlo.</p>${pinField('pa','PIN actual')}<p class="small" id="pm"></p><div class="row2"><button class="btn sm alt" data-x>Cancelar</button><button class="btn sm" data-ok>Quitar PIN</button></div>`
   :`<h2>🔒 Crear PIN (opcional)</h2><p class="small muted">Se pedirá al abrir la app. Solo bloquea la pantalla; no cifra los datos. Si lo olvidas, solo se recupera borrando el avance de este dispositivo: descarga un respaldo antes.</p>${pinField('pa','PIN de 4 a 8 números')}${pinField('pb','Repite el PIN')}<p class="small" id="pm"></p><div class="row2"><button class="btn sm alt" data-x>Cancelar</button><button class="btn sm" data-ok>Guardar PIN</button></div>`);
  const msg=o.querySelector('#pm');o.querySelector('[data-x]').onclick=()=>o.remove();
  o.querySelector('[data-ok]').onclick=async()=>{const a=o.querySelector('#pa').value;
    if(p){if(await hashPin(a,p.s)!==p.h){msg.textContent='PIN incorrecto.';return;}try{localStorage.removeItem(KPIN);}catch(e){}o.remove();toast('PIN quitado.');return;}
    if(!/^\d{4,8}$/.test(a)){msg.textContent='Usa 4 a 8 números.';return;}
    if(a!==o.querySelector('#pb').value){msg.textContent='Los PIN no coinciden.';return;}
    const s=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(x=>x.toString(16).padStart(2,'0')).join('');
    if(!lsSet(KPIN,JSON.stringify({s,h:await hashPin(a,s)}))){msg.textContent='No pude guardar el PIN.';return;}
    o.remove();toast('PIN activado.');};}
function lockScreen(){
  const p=getPin();if(!p||!pinOK())return;
  const o=overlay(`<h2>🔒 CapyLearn</h2><p class="small muted">Escribe tu PIN.</p>${pinField('pl','PIN')}<p class="small" id="pm"></p><button class="btn" data-ok>Entrar</button><button class="btn alt sm" data-f style="margin-top:14px">Olvidé mi PIN</button>`);
  o.classList.add('lock');const msg=o.querySelector('#pm'),inp=o.querySelector('#pl'),fb=o.querySelector('[data-f]');let armed=false;
  const tryIt=async()=>{if(await hashPin(inp.value,p.s)===p.h){o.remove();}else{msg.textContent='PIN incorrecto.';inp.value='';}};
  o.querySelector('[data-ok]').onclick=tryIt;inp.onkeydown=e=>{if(e.key==='Enter')tryIt();};
  fb.onclick=()=>{if(!armed){armed=true;fb.textContent='¿Seguro? Borra TODO tu avance de este dispositivo. Toca otra vez.';setTimeout(()=>{armed=false;fb.textContent='Olvidé mi PIN';},5000);return;}
    try{localStorage.removeItem(KEY2);localStorage.removeItem(KEY1);localStorage.removeItem(KPIN);localStorage.removeItem(KPREV);}catch(e){}location.reload();};
  setTimeout(()=>inp.focus(),50);}
lockScreen();

// ---------- Navegación ----------
let nav='menu',cur=null;
function go(n){if(n!=='menu'&&!LC)n='menu';nav=n;cur=null;view();window.scrollTo(0,0);}
function view(){
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===nav&&!cur));
  const app=$('#app');
  if(cur&&cur.type==='ex')app.innerHTML=exView();
  else if(cur&&cur.type==='res')app.innerHTML=resView();
  else if(nav==='menu'||!LC)app.innerHTML=menuView();
  else if(nav==='home')app.innerHTML=!S.placed?introView():homeView();
  else if(nav==='prog')app.innerHTML=progView();
  else if(nav==='prac')app.innerHTML=pracView();
  bind();
}
function bind(){
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>openLang(b.dataset.lang));
  document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{const[k,kind]=b.dataset.start.split(':');startSet(k,kind);});
  document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act,b));
  const ex=cur&&cur.type==='ex'?cur.items[cur.i]:null;
  if(ex&&!cur.fb)bindEx(ex);
  bindBackup();
  const nm=$('#nameBtn');if(nm)nm.onclick=()=>{const v=($('#nameIn').value||'').trim().slice(0,30);if(v){ROOT.name=v;save();view();}};
  if(installBtn){const b=$('#inst');if(b)b.onclick=async()=>{try{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn=null;view();}catch(e){toast('No se pudo instalar desde aquí.');}};}
}
let resetArmed=false;
function act(a,btn){
  if(a==='info')showInfo();
  else if(a==='pin')managePin();
  else if(a==='place')startPlacement();
  else if(a==='next')nextEx();
  else if(a==='reset'){if(!resetArmed){resetArmed=true;btn.textContent='¿Seguro? Toca otra vez para borrar '+LANGS[LC].n;setTimeout(()=>{resetArmed=false;},4000);return;}resetArmed=false;ROOT.langs[LC]=freshL();selectLang(LC);save();go('home');toast('Progreso de '+LANGS[LC].n+' reiniciado.');}
  else if(a==='repaso')startRepaso();
  else if(a==='weak')startSet(weakest(),'refuerzo');
}

// ---------- Vistas ----------
const bar=(a,b)=>`<div class="bar"><i style="width:${Math.min(100,Math.round(100*a/b))}%"></i></div>`;
function topbar(){return `<div class="topbar"><button class="back" data-go="menu">← Idiomas</button><span class="langtag">${flag(LC,26)} ${esc(LANGS[LC].full)}</span><button class="ibtn" data-act="info" aria-label="Información">ℹ️</button></div>`;}
function menuView(){
  const g=streakOf(globalDays());
  const tiles=LCODES.map(c=>{const s=ROOT.langs[c];const placed=s&&s.placed;const m=placed?minLvOf(s):0,av=placed?avgOf(s):null;
    return `<button class="tile" data-lang="${c}"><div class="tile-art">${animal(c,70)}<span class="tile-flag">${flag(c,34)}</span></div><div class="tile-name">${esc(LANGS[c].n)}</div><div class="tile-meta">${placed?`<span class="pill">${courseDone(s)?'🎓 Curso completo':LVICON[LV[m]]+' Nivel '+LV[m]}</span><div class="small">Promedio: <b>${av!==null?fmt(av):'—'}</b></div>${bar(progressOf(s),1)}`:`<span class="pill soft">Sin empezar</span><div class="small muted">Empieza con la prueba de nivel</div>`}</div></button>`;}).join('');
  return `<div class="card hero row">${capy(g>0?'happy':'wow',88)}<div><h1>${ROOT.name?'¡Hola, '+esc(ROOT.name)+'!':'¡Hola! Soy Capi 🌿'}</h1><p class="muted">¿Qué idioma practicamos hoy?</p>${g>0?`<span class="pill">🔥 Racha: ${g} ${g===1?'día':'días'}</span>`:''}</div><button class="ibtn" data-act="info" aria-label="Información">ℹ️</button></div>
${ROOT.name?'':`<div class="card"><p class="small muted">¿Cómo te llamas? (se guarda solo en este dispositivo)</p><div class="row"><input id="nameIn" class="inp" style="margin:0" placeholder="Tu nombre" maxlength="30"><button id="nameBtn" class="btn sm">Guardar</button></div></div>`}
<div class="grid">${tiles}</div>
<p class="small muted center">Cada idioma tiene su propio progreso, guardado en este dispositivo.</p>
${bkDue()?`<div class="card note"><b>⏰ Hace ${bkDays()} días sin respaldo.</b><br>Descarga tu avance para no perderlo.${DL?'<button class="btn sm" data-bk="dl" style="margin-top:8px">⬇️ Descargar ahora</button>':''}</div>`:''}
${backupCard()}
<div id="clm-host"></div>
${installBtn?`<div class="card"><button class="btn alt" id="inst">📲 Instalar CapyLearn como app</button></div>`:''}`;}
function introView(){const c=LANGS[LC];return topbar()+`<div class="card hero">${mascots('happy',100)}<h1>¡Vamos con ${esc(c.n)}! 🌿</h1><p>Soy Capi, tu guía. Hoy te acompaña también el ${esc(c.an)}. Empezarás <b>desde cero</b>: primero una <b>prueba de nivel</b> corta para saber dónde estás en cada habilidad.</p></div>
<div class="card"><h2>¿Qué significan A1, A2…?</h2><p class="muted">Son los niveles internacionales de idiomas (se llaman <b>CEFR</b>). Van de A1 (principiante) a C2 (casi nativo). Para terminar el curso, el examen final de C2 exige 6,0 o más.</p>${LV.map(l=>`<div class="lvrow"><span class="pill">${LVICON[l]} ${l}</span><span>${esc(LVDESC[l])}</span></div>`).join('')}</div>
<div class="card"><p class="muted"><b>La prueba:</b> 7 a 14 preguntas (una por habilidad, y una más difícil si aciertas). Las explicaciones están en español.</p><button class="btn big" data-act="place">Empezar la prueba de nivel</button></div>`;}
function homeView(){
  const st=streak(),done=todayDone(),m=minLv(),avg=avgNota(),w=weakest();
  return topbar()+`<div class="card hero row">${mascots(st>0?'happy':'wow',80)}<div><h1>${ROOT.name?esc(ROOT.name)+', ':''}¡a practicar ${esc(LANGS[LC].n)}!</h1><div class="chips"><span class="pill">🔥 Racha: ${st} ${st===1?'día':'días'}</span><span class="pill">${LVICON[LV[m]]} Nivel general: ${LV[m]}</span>${avg!==null?`<span class="pill">⭐ Promedio: ${fmt(avg)}</span>`:''}</div></div></div>
<div class="card"><h2>Hoy</h2><p class="muted">Meta: 3 lecciones (unos 15 a 30 minutos)</p>${bar(Math.min(done,3),3)}<p class="small">${Math.min(done,3)} de 3 hechas</p>
<button class="btn big" data-start="${w}:lesson">▶ Empezar: ${SK[w].e} ${SK[w].n}</button><p class="small muted">Te sugiero esta porque es tu habilidad más débil.</p></div>
<div class="card"><h2>Mis habilidades</h2>${SKS.map(k=>`<div class="skill"><div><span class="big-e">${SK[k].e}</span> <b>${SK[k].n}</b><div class="small muted">${SK[k].d}</div></div><div class="skr"><span class="pill">${doneOf(S,k)?'🎓 C2 completo':LVICON[LV[S.lv[k]]]+' '+LV[S.lv[k]]}</span>${doneOf(S,k)?'':`<button class="btn sm" data-start="${k}:lesson">Lección</button>`}</div></div>`).join('')}</div>
<div class="card row2"><button class="btn alt" data-act="weak">💪 Reforzar: ${SK[w].n}</button><button class="btn alt" data-act="repaso">🔁 Repaso de errores${S.errs.length?' ('+S.errs.length+')':''}</button></div>`;}
function progView(){
  const avg=avgNota(),hist=S.hist.slice().reverse();
  const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),first=new Date(y,mo,1),dim=new Date(y,mo+1,0).getDate(),off=(first.getDay()+6)%7;
  let cal='<div class="cal">'+['L','M','X','J','V','S','D'].map(d=>`<b>${d}</b>`).join('');
  for(let i=0;i<off;i++)cal+='<span></span>';
  for(let d=1;d<=dim;d++){const k=y+'-'+pad(mo+1)+'-'+pad(d);cal+=`<span class="${S.days[k]?'on':''} ${d===now.getDate()?'today':''}">${S.days[k]?'🔥':d}</span>`;}
  cal+='</div>';
  const meses=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  return topbar()+`<div class="card"><h1>Mi progreso · ${esc(LANGS[LC].n)}</h1><div class="chips"><span class="pill">${LVICON[LV[minLv()]]} Nivel general: ${LV[minLv()]}</span><span class="pill">⭐ Promedio: ${avg!==null?fmt(avg):'—'}</span><span class="pill">🔥 Racha: ${streak()}</span></div><p class="small muted">Nivel general = el de tu habilidad más baja. Ninguna habilidad puede estar más de un nivel sobre ella.</p></div>
<div class="card"><h2>Nivel por habilidad</h2>${SKS.map(k=>{const a=skillAvg(k),lv=S.lv[k],ps=passedLessons(k,lv);return `<div class="skill"><div><span class="big-e">${SK[k].e}</span> <b>${SK[k].n}</b><div class="small muted">${doneOf(S,k)?'Completado: examen final aprobado (6,0 o más)':hasContent(k,lv)?`${lv===5?'Para terminar: 2 lecciones aprobadas y examen final con 6,0 · ':''}Lecciones aprobadas: ${Math.min(ps,LESSONS_NEEDED)}/${LESSONS_NEEDED} · Promedio: ${a!==null?fmt(a):'—'}`:'Contenido de este nivel: en construcción'}</div></div><span class="pill">${LVICON[LV[lv]]} ${LV[lv]}</span></div>`;}).join('')}</div>
<div class="card"><h2>Notas por lección</h2>${hist.length?hist.map(h=>`<div class="skill"><div>${SK[h.skill].e} ${SK[h.skill].n} · ${LV[h.lv]}<div class="small muted">${({lesson:'Lección',exam:'Examen de nivel',refuerzo:'Refuerzo',practice:'Práctica (no cuenta)',repaso:'Repaso (no cuenta)'})[h.kind]} · ${h.date}</div></div><span class="nota ${h.nota>=PASS_NOTA?'ok':'no'}">${fmt(h.nota)}</span></div>`).join(''):'<p class="muted">Aún no hay lecciones.</p>'}</div>
<div class="card"><h2>Calendario · ${meses[mo]}</h2>${cal}</div>
<div class="card"><button class="btn alt sm" data-act="reset">Reiniciar ${esc(LANGS[LC].n)}</button></div>`;}
function pracView(){return topbar()+`<div class="card"><h1>Práctica libre</h1><p class="muted">Repite ejercicios que ya hiciste, aprobados o no. Estas notas <b>no</b> cuentan en tu promedio.</p>${SKS.map(k=>{const n=Object.keys(BANK[k]).reduce((a,l)=>a+pool(k,l).concat(pool(k,l,'exam')).filter(i=>S.seen[i.id]).length,0);return `<div class="skill"><div><span class="big-e">${SK[k].e}</span> <b>${SK[k].n}</b><div class="small muted">${n} ejercicios ya hechos</div></div><button class="btn sm" ${n?'':'disabled'} data-start="${k}:practice">Practicar</button></div>`;}).join('')}</div>`;}

// ---------- Flujo de sets ----------
function startSet(skill,kind){
  const lv=S.lv[skill];
  if(kind==='lesson'&&doneOf(S,skill)){toast('¡Ya completaste C2 en esta habilidad! Puedes seguir en modo práctica.');return;}
  if(!hasContent(skill,lv)){toast(LV[lv]+' aún no tiene ejercicios.');return;}
  const L=LV[lv];let items,reused=0;
  if(kind==='practice'){items=shuffle(Object.keys(S.seen).map(id=>ITEMS[id]).filter(i=>i&&i.skill===skill&&!i.id.startsWith('P.'))).slice(0,LESSON_SIZE);if(!items.length){toast('Aún no has hecho ejercicios de esta habilidad.');return;}}
  else if(kind==='exam'){const p=pick(pool(skill,L,'exam'),LESSON_SIZE);items=p.items;reused=p.reused;}
  else{
    const lc=lastCounted(skill,lv),failedExam=lc&&lc.kind==='exam'&&lc.nota<needNota(lv);
    if(kind==='lesson'&&passedLessons(skill,lv)>=LESSONS_NEEDED&&!failedExam){
      if(lv<5&&lv+1-minLv()>1){toast('Primero sube tu habilidad más débil: tu nivel no puede quedar más de 1 sobre ella.');return;}
      return startSet(skill,'exam');}
    const p=pick(pool(skill,L),LESSON_SIZE);items=p.items;reused=p.reused;}
  cur={type:'ex',kind,skill,lv,items,i:0,scores:[],reused};view();window.scrollTo(0,0);
}
function startRepaso(){const ids=S.errs.filter(id=>ITEMS[id]&&!id.startsWith('P.'));if(!ids.length){toast('No tienes errores pendientes. ¡Bien!');return;}
  const items=shuffle(ids.map(id=>ITEMS[id])).slice(0,LESSON_SIZE);cur={type:'ex',kind:'repaso',skill:items[0].skill,lv:0,items,i:0,scores:[],reused:items.length};view();}
function startPlacement(){const items=SKS.map(k=>PLACE[k][0]);cur={type:'ex',kind:'place',stage:1,items,i:0,scores:[],res:{},skill:null,lv:0,reused:0};view();window.scrollTo(0,0);}

// ---------- Vista de ejercicio ----------
function head(){const L=cur;const lab=L.kind==='place'?'Prueba de nivel'+(L.stage===2?' · parte 2':''):({lesson:'Lección',exam:L.lv===5?'Examen final (mínimo 6,0)':'Examen de nivel',refuerzo:'Refuerzo',practice:'Práctica',repaso:'Repaso de errores'})[L.kind]+' · '+SK[L.skill].n+' · '+LV[L.lv];
  return `<div class="card slim"><div class="row"><b>${flag(LC,22)} ${lab}</b><span class="small muted">${L.i+1} de ${L.items.length}</span></div>${bar(L.i+(L.fb?1:0),L.items.length)}${L.reused>0&&L.i===0&&!L.fb?`<p class="small note">ℹ️ Ya hiciste casi todos los ejercicios de este nivel: ${L.reused} se repiten. Puedes agregar más en los archivos de contenido.</p>`:''}</div>`;}
function exView(){
  const L=cur,it=L.items[L.i],lg=LANGS[LC];
  if(!L.fb){
    if(!L.perm)L.perm=shuffle(it.o?it.o.map((_,i)=>i):[]);
    if(it.es&&!L.words)L.words=shuffle(it.ok.split(' ').map((w,i)=>({w,i})));
    L.sel=L.sel||[];
  }
  let body='';
  const em=`<div class="em">${it.em||'💬'}</div>`;
  const ph=`Escribe ${lg.in}`;
  if(it.skill==='sel'||it.skill==='rsel'){
    body=em+(it.t?`<div class="read" lang="${lg.ttsc}">${esc(it.t)}</div>`:'')+`<p class="q" lang="${lg.ttsc}">${esc(it.q)}</p><div class="opts">${L.perm.map(i=>`<button class="opt" data-o="${i}">${esc(it.o[i][0])}</button>`).join('')}</div>`;
  }else if(it.skill==='rwr'){body=em+`<div class="read" lang="${lg.ttsc}">${esc(it.t)}</div><p class="q" lang="${lg.ttsc}">${esc(it.q)}</p><input id="ans" class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}"><button class="btn" data-ck="1">Comprobar</button>`;}
  else if(it.skill==='wr'){body=em+`<p class="q">Escribe ${lg.in}:</p><div class="read es">${esc(it.q)}</div><input id="ans" class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tu traducción"><button class="btn" data-ck="1">Comprobar</button>`;}
  else if(it.skill==='lis'){body=em+`<p class="q">Escucha y escribe lo que oyes.</p><div class="row2"><button class="btn alt" data-say="1">🔊 Escuchar</button><button class="btn alt" data-say="0.7">🐢 Más lento</button></div><input id="ans" class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}"><button class="btn" data-ck="1">Comprobar</button>`;}
  else if(it.skill==='spk'){body=em+`<p class="q">${esc(it.q)}</p>${DICT&&!lg.noDict?`<button class="btn mic" id="mic">🎤 Hablar</button><p class="small muted">Se te pedirá permiso del micrófono la primera vez. Puede reconocer mal ${esc(lg.n.toLowerCase())}: corrige el texto antes de comprobar.</p>`:`<p class="small note">🎙️ El reconocimiento de voz no está disponible aquí. Escribe tu respuesta; igual practicas la estructura.</p>`}<input id="ans" class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}"><button class="btn" data-ck="1">Comprobar</button>`;}
  else if(it.skill==='ord'){body=em+`<p class="q">Ordena las palabras para decir:</p><div class="read es">${esc(it.es)}</div><div class="ans-area" id="aa">${L.sel.map(w=>`<button class="w used" data-un="${w.i}">${esc(w.w)}</button>`).join('')||'<span class="small muted">Toca las palabras en orden…</span>'}</div><div class="words" lang="${lg.ttsc}">${L.words.filter(w=>!L.sel.find(s=>s.i===w.i)).map(w=>`<button class="w" data-w="${w.i}">${esc(w.w)}</button>`).join('')}</div><div class="row2"><button class="btn alt sm" data-clr="1">Borrar</button><button class="btn" data-ck="1">Comprobar</button></div>`;}
  return topbar()+head()+`<div class="card">${body}</div>`+(L.fb?L.fb:'');
}
function bindEx(it){
  const L=cur;
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>checkChoice(+b.dataset.o));
  document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(it.say,+b.dataset.say));
  document.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>checkFree());
  const a=$('#ans');if(a){a.onkeydown=e=>{if(e.key==='Enter')checkFree();};}
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{L.sel.push(L.words.find(w=>w.i==b.dataset.w));view();});
  document.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{L.sel=L.sel.filter(w=>w.i!=b.dataset.un);view();});
  const c=document.querySelector('[data-clr]');if(c)c.onclick=()=>{L.sel=[];view();};
  const m=$('#mic');if(m&&DICT){m.onclick=()=>{
    if(listening){DICT.stop().catch(()=>{});return;}
    try{DICT.start({language:LANGS[LC].dict}).catch(e=>{
      const c=e&&e.code;
      if(c==='unavailable'){LANGS[LC].noDict=true;toast('El dictado no está disponible para este idioma: escribe tu respuesta.');view();}
      else toast(c==='not_granted'?'Sin permiso de micrófono: escribe tu respuesta.':'No pude usar el micrófono: escribe tu respuesta.');});}
    catch(e){toast('No pude usar el micrófono.');}};}
}

// ---------- Corrección ----------
function wordsDiff(user,ok){const ua=norm(user).split(' ').filter(Boolean),oa=norm(ok).split(' ').filter(Boolean);const r=lcs(ua,oa);
  return{user:ua.map((w,i)=>`<span class="${r.ma.has(i)?'g':'r'}">${esc(w)}</span>`).join(' '),missing:oa.filter((w,i)=>!r.mb.has(i)),ratio:r.n/Math.max(ua.length,oa.length,1),n:r.n,ua,oa};}
function checkFree(){
  const L=cur,it=L.items[L.i];let user,score=0,html='',hints=[];
  if(it.skill==='ord')user=L.sel.map(w=>w.w).join(' ');else user=($('#ans')||{}).value||'';
  if(!user.trim()){toast('Escribe o arma tu respuesta primero.');return;}
  if(it.skill==='spk'){
    const nu=loose(norm(user)),tot=it.chk.reduce((a,c)=>a+c[2],0);let got=0;
    const lines=it.chk.map(c=>{const ok=c[0].test(nu);if(ok)got+=c[2];return `<li class="${ok?'g':'r'}">${ok?'✔':'✘'} ${ok?esc(c[1]):'Faltó: '+esc(c[1].replace(/^(Dijiste|Usaste|Saludaste con|Saludaste|Preguntaste|Mencionaste)\s*/,''))}</li>`;});
    score=got/tot;
    html=`<p><b>Tu respuesta:</b> “${esc(user)}”</p><ul class="chk">${lines.join('')}</ul><p><b>Ejemplo de respuesta:</b> <span lang="${LANGS[LC].ttsc}">${esc(it.ex)}</span> <button class="btn sm alt" data-say2="${esc(it.ex)}">🔊</button></p><p class="small muted">Nota: el programa revisa palabras y estructura, no tu pronunciación. Es una guía, no un examen oral real.</p>`;
  }else{
    const oks=it.ok instanceof Array?it.ok:[it.ok];let best=null;
    oks.forEach(o=>{const d=wordsDiff(user,o);d.o=o;if(!best||d.ratio>best.ratio)best=d;});
    const exact=best.ratio===1&&best.ua.length===best.oa.length;
    score=exact?1:Math.min(0.75,best.ratio*0.8);score=Math.round(score*20)/20;
    const nu=loose(norm(user));
    (it.h||[]).forEach(h=>{if(h[0].test(nu))hints.push(h[1]);});
    const accentNote=exact&&norm(user)!==norm(best.o)?`<p class="small note">✍️ Ojo con las tildes y signos especiales: se escribe <b>${esc(best.o)}</b>. Te lo acepté igual.</p>`:'';
    html=`<p><b>Tu respuesta:</b> ${exact?'<span class="g">'+esc(user)+'</span>':best.user}</p>`+(exact?accentNote:`<p><b>Correcta:</b> <span lang="${LANGS[LC].ttsc}">${esc(best.o)}</span>.</p>${best.missing.length?`<p><b>Te faltó:</b> <span class="r">${best.missing.map(esc).join(', ')}</span></p>`:''}`)+(oks.length>1?`<p class="small muted">También vale: ${oks.filter(o=>o!==best.o).slice(0,3).map(esc).join(' · ')||'—'}</p>`:'');
    if(hints.length)html+=`<div class="why"><b>Por qué falló:</b><ul>${hints.map(h=>`<li>${esc(h)}</li>`).join('')}</ul></div>`;
    if(it.say&&!exact)html+=`<p class="small muted">Tip: usa “Más lento” y escucha por partes.</p><button class="btn sm alt" data-say2="${esc(it.say)}">🔊 Escuchar la frase</button>`;
  }
  finish(it,score,html+(it.w?`<div class="why"><b>Regla / explicación:</b> ${esc(it.w)}</div>`:''),user);
}
function checkChoice(i){
  const L=cur,it=L.items[L.i];const score=i===it.a?1:0;
  const rows=L.perm.map(j=>`<div class="orow ${j===it.a?'g':(j===i?'r':'')}"><b>${j===it.a?'✔':(j===i?'✘':'•')} ${esc(it.o[j][0])}</b><div class="small">${esc(it.o[j][1])}</div></div>`).join('');
  finish(it,score,`<p><b>Elegiste:</b> ${esc(it.o[i][0])} ${score?'✅':'❌'}</p>${rows}`,it.o[i][0]);
}
function finish(it,score,detail,user){
  const L=cur;L.scores.push(score);
  S.seen[it.id]=true;
  if(L.kind!=='place'){if(score<0.75){if(!S.errs.includes(it.id))S.errs.push(it.id);}else S.errs=S.errs.filter(x=>x!==it.id);}
  if(L.kind==='place')L.res[it.skill+'.'+it.level]=score;
  save();
  const good=score>=0.75,mid=score>0&&score<0.75;
  const last=L.i===L.items.length-1;
  const pts=L.kind==='place'?'':`<span class="pill">${fmt(score)} de 1 punto</span>`;
  L.fb=`<div class="card fb ${good?'ok':mid?'mid':'no'}"><div class="row">${mascots(good?'happy':mid?'wow':'sad',60)}<div><h2>${good?'¡Muy bien!':mid?'Casi 👏':'No pasa nada, vamos a ver por qué'}</h2>${pts}</div></div>${detail}<button class="btn big" data-act="next">${last?'Ver resultado':'Siguiente →'}</button></div>`;
  view();
  document.querySelectorAll('[data-say2]').forEach(b=>b.onclick=()=>speak(b.dataset.say2,1));
  setTimeout(()=>{const e=document.querySelector('.fb');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});},50);
}
function nextEx(){
  const L=cur;L.i++;L.fb=null;L.perm=null;L.words=null;L.sel=[];
  if(L.i<L.items.length){view();window.scrollTo(0,0);return;}
  if(L.kind==='place'){
    if(L.stage===1){const nxt=SKS.filter(k=>L.res[k+'.A1']>=0.75).map(k=>PLACE[k][1]);if(nxt.length){L.stage=2;L.items=nxt;L.i=0;view();window.scrollTo(0,0);return;}}
    finishPlacement();return;}
  finishSet();
}
function finishPlacement(){
  const L=cur,res=L.res;SKS.forEach(k=>{S.lv[k]=(res[k+'.A1']>=0.75&&res[k+'.A2']>=0.75)?1:0;});S.placed=true;
  const m=minLv();SKS.forEach(k=>{if(S.lv[k]-m>1)S.lv[k]=m+1;});
  S.days[dayKey()]=true;save();
  cur={type:'res',place:true};view();
}
function finishSet(){
  const L=cur,p=L.scores.reduce((a,b)=>a+b,0)/L.scores.length,n=nota(p);
  S.hist.push({skill:L.skill,lv:L.lv,kind:L.kind,nota:n,date:dayKey()});
  S.days[dayKey()]=true;
  let up=false,blocked=false;
  if(L.kind==='exam'&&L.lv===5){up=n>=FINAL_NOTA;}
  else if(L.kind==='exam'&&n>=PASS_NOTA){if(L.lv+1-minLv()<=1||L.lv===minLv()){S.lv[L.skill]=Math.min(5,L.lv+1);up=true;}else blocked=true;}
  save();cur={type:'res',kind:L.kind,skill:L.skill,lv:L.lv,nota:n,up,blocked,ps:passedLessons(L.skill,L.lv)};view();window.scrollTo(0,0);
}
function resView(){
  const R=cur;
  if(R.place){const m=minLv();return topbar()+`<div class="card hero">${mascots('happy',100)}<h1>¡Prueba terminada!</h1><p>Tu nivel general en ${esc(LANGS[LC].n)} es <b>${LVICON[LV[m]]} ${LV[m]}</b> (el de tu habilidad más baja).</p></div><div class="card"><h2>Tu nivel por habilidad</h2>${SKS.map(k=>`<div class="skill"><div>${SK[k].e} <b>${SK[k].n}</b></div><span class="pill">${LVICON[LV[S.lv[k]]]} ${LV[S.lv[k]]}</span></div>`).join('')}<p class="small note">La prueba solo distingue A1 y A2; desde ahí avanzas con lecciones hasta C2.</p><button class="btn big" data-go="home">Ir al inicio</button></div>`;}
  const fin=R.kind==='exam'&&R.lv===5,ok=R.nota>=(fin?FINAL_NOTA:PASS_NOTA),pr=R.kind==='practice'||R.kind==='repaso';
  let msg;
  if(pr)msg='Esta práctica no cuenta para tu promedio.';
  else if(fin)msg=R.up?(courseDone(S)?'🎓 ¡Completaste el curso de '+LANGS[LC].n+'! Terminaste C2 en las 7 habilidades.':`🎓 ¡Completaste C2 en ${SK[R.skill].n}! Te faltan otras habilidades por completar.`):`Para completar C2 necesitas 6,0 o más en el examen final. Sigues en C2: haz otra lección para estudiar y vuelve a intentarlo.`;
  else if(R.kind==='exam')msg=R.up?`🎉 ¡Subiste a ${LV[S.lv[R.skill]]} en ${SK[R.skill].n}!`:R.blocked?'Aprobaste, pero tu nivel no puede quedar más de 1 sobre tu habilidad más débil. Refuerza esa primero.':'No alcanzaste 5,0. Sigue practicando y vuelve a intentarlo.';
  else msg=ok?(R.ps>=LESSONS_NEEDED?(R.lv===5?'✅ Lección aprobada. ¡Ya puedes dar el examen final! (necesitas 6,0)':'✅ Lección aprobada. ¡Ya puedes dar el examen de nivel!'):`✅ Lección aprobada (${R.ps}/${LESSONS_NEEDED} para el examen de nivel).`):'Para aprobar necesitas 5,0 o más. Te prepararé una lección nueva.';
  return topbar()+`<div class="card hero">${mascots(ok||pr?'happy':'sad',100)}<h1>Tu nota: <span class="nota big ${ok?'ok':'no'}">${fmt(R.nota)}</span></h1><p>${msg}</p></div><div class="card"><p class="small muted">Escala 1 a 7: 4,0 = 60 % de aciertos; 5,0 ≈ 73 %.</p><div class="row2"><button class="btn" data-go="home">Inicio</button><button class="btn alt" data-go="prog">Mi progreso</button></div></div>`;
}

// ---------- Respaldo del avance ----------
let pending=null,showTxt=false;
const SKIND=['lesson','exam','refuerzo','practice','repaso'];
function cleanLang(x){const o=freshL();if(!x||typeof x!=='object')return o;o.placed=!!x.placed;
  SKS.forEach(k=>{const v=x.lv&&+x.lv[k];o.lv[k]=v>=0&&v<=5?Math.floor(v):0;});
  if(x.seen&&typeof x.seen==='object')Object.keys(x.seen).slice(0,20000).forEach(id=>{if(/^[A-Za-z0-9.]{1,30}$/.test(id))o.seen[id]=true;});
  if(Array.isArray(x.hist))x.hist.slice(0,5000).forEach(h=>{if(h&&SKS.includes(h.skill)&&SKIND.includes(h.kind)&&typeof h.nota==='number'&&h.nota>=1&&h.nota<=7&&/^\d{4}-\d{2}-\d{2}$/.test(h.date)&&h.lv>=0&&h.lv<=5)o.hist.push({skill:h.skill,lv:Math.floor(h.lv),kind:h.kind,nota:h.nota,date:h.date});});
  if(Array.isArray(x.errs))x.errs.slice(0,20000).forEach(id=>{if(typeof id==='string'&&/^[A-Za-z0-9.]{1,30}$/.test(id))o.errs.push(id);});
  if(x.days&&typeof x.days==='object')Object.keys(x.days).slice(0,5000).forEach(d=>{if(/^\d{4}-\d{2}-\d{2}$/.test(d))o.days[d]=1;});
  return o;}
function parseBackup(text){let j;try{j=JSON.parse(text);}catch(e){return null;}
  if(!j||j.app!=='idiomas'||!j.root||typeof j.root!=='object'||!j.root.langs)return null;
  const r={name:typeof j.root.name==='string'?j.root.name.slice(0,30):'',langs:{}};
  LCODES.forEach(c=>{if(j.root.langs[c])r.langs[c]=cleanLang(j.root.langs[c]);});
  return{root:r,date:typeof j.date==='string'?j.date.slice(0,10):'?'};}
function backupJSON(){return JSON.stringify({app:'idiomas',v:2,date:dayKey(),root:ROOT});}
function summary(root){return LCODES.filter(c=>root.langs[c]&&root.langs[c].placed).map(c=>{const s=root.langs[c],a=avgOf(s);return `${LANGS[c].n}: nivel ${LV[minLvOf(s)]}, promedio ${a!==null?fmt(a):'—'}`;}).join(' · ')||'sin avance en ningún idioma';}
if(window.CL_MANT){window.CL_MANT.puedeBackup=()=>!!DL;window.CL_MANT.backup=async()=>{try{await DL.save({filename:'avance-idiomas-'+dayKey()+'.json',data:backupJSON()});markBackup();toast('Avance descargado.');}catch(e){toast(e&&e.code==='declined'?'Descarga cancelada.':'No se pudo descargar.');}};}
function backupCard(){
  const prev=pending?`<div class="why"><b>Archivo listo para recuperar</b> (${esc(pending.date)}):<br>${esc(summary(pending.root))}<p class="small">Si continúas, esto <b>reemplaza</b> el avance que hay ahora en este dispositivo.</p><div class="row2"><button class="btn sm" data-bk="apply">Reemplazar mi avance</button><button class="btn sm alt" data-bk="cancel">Cancelar</button></div></div>`:'';
  return `<div class="card"><h2>💾 Mi avance</h2><p class="small muted">Para llevar tu avance a otro dispositivo, o guardarlo por si borras los datos del navegador.</p>
<div class="sq">${DL?'<button class="sqb" data-bk="dl"><span>⬇️</span>Descargar</button>':''}<label class="sqb filebtn"><span>📂</span>Recuperar<input type="file" id="bkfile" accept=".json,application/json" hidden></label><button class="sqb" data-bk="txt"><span>📋</span>${showTxt?'Ocultar':'Texto'}</button><button class="sqb" data-act="pin"><span>🔒</span>PIN</button><button class="sqb" data-act="info"><span>ℹ️</span>Info</button>${lsGet(KPREV)?'<button class="sqb" data-bk="undo"><span>↩️</span>Deshacer</button>':''}</div>
${showTxt?`<textarea id="bktxt" class="inp" rows="4" placeholder="Pega aquí un respaldo para recuperarlo…">${esc(backupJSON())}</textarea><div class="row2"><button class="btn sm alt" data-bk="copy">Copiar</button><button class="btn sm" data-bk="paste">Recuperar desde este texto</button></div>`:''}
${prev}</div>`;}
function bindBackup(){
  document.querySelectorAll('[data-bk]').forEach(b=>b.onclick=async()=>{const a=b.dataset.bk;
    if(a==='dl'){try{await DL.save({filename:'avance-idiomas-'+dayKey()+'.json',data:backupJSON()});markBackup();view();toast('Avance descargado.');}catch(e){toast(e&&e.code==='declined'?'Descarga cancelada.':'No se pudo descargar. Prueba con el respaldo en texto.');}}
    else if(a==='txt'){showTxt=!showTxt;view();}
    else if(a==='copy'){try{await navigator.clipboard.writeText(backupJSON());markBackup();toast('Copiado. Pégalo donde quieras guardarlo.');}catch(e){const t=$('#bktxt');if(t){t.select();}toast('Selecciona el texto y cópialo con Ctrl+C.');}}
    else if(a==='paste'){const t=$('#bktxt');const r=parseBackup(t?t.value:'');if(!r){toast('Ese texto no es un respaldo válido.');return;}pending=r;view();}
    else if(a==='apply'&&pending){lsSet(KPREV,backupJSON());ROOT=pending.root;pending=null;LC=null;S=null;save();showTxt=false;view();toast('Avance recuperado. Guardé una copia del anterior: botón Deshacer.');}
    else if(a==='undo'){const r=parseBackup(lsGet(KPREV)||'');if(!r){toast('No hay copia anterior.');return;}lsSet(KPREV,backupJSON());ROOT=r.root;LC=null;S=null;save();view();toast('Volviste al avance anterior.');}
    else if(a==='cancel'){pending=null;view();}});
  const f=$('#bkfile');if(f)f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;if(file.size>3e6){toast('El archivo es demasiado grande.');return;}
    const rd=new FileReader();rd.onload=()=>{const r=parseBackup(String(rd.result));if(!r){toast('Ese archivo no es un respaldo válido.');return;}pending=r;view();window.scrollTo(0,document.body.scrollHeight);};rd.onerror=()=>toast('No pude leer el archivo.');rd.readAsText(file);};
}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
view();
// ---------- Funciona sin conexión (service worker) ----------
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(nw)nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)toast('Hay una versión nueva. Cierra y abre la app para usarla.');});});
    }).catch(()=>{});
  });
}

