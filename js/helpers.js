// Constructores para escribir ejercicios de forma compacta y registro de contenido.
// Los archivos en content/ usan estas funciones (SEL, RSEL, RWR, WR, LIS, SPK, ORD, O).
window.CapyLearn={data:{},place:{},
  level(lang,level,d){(this.data[lang]=this.data[lang]||{})[level]=d;},
  placement(lang,d){this.place[lang]=d;}};
const O=(t,e)=>[t,e];
// opciones planas [texto, explicación, texto, explicación, ...]
const opts=f=>{const r=[];for(let i=0;i<f.length;i+=2)r.push([f[i],f[i+1]]);return r;};
const SEL=(em,q,a,...f)=>({em,q,o:opts(f),a});
const RSEL=(em,t,q,a,...f)=>({em,t,q,o:opts(f),a});
const RWR=(em,t,q,ok,w)=>({em,t,q,ok:ok.split('|'),w});
const WR=(em,q,ok,h,w)=>({em,q,ok:ok.split('|'),h,w});
const LIS=(em,say,ok,w)=>({em,say,ok:(ok||say).split('|'),w});
const SPK=(em,q,ex,chk,w)=>({em,q,ex,chk,w});
const ORD=(em,es,ok,w)=>({em,es,ok,w});
