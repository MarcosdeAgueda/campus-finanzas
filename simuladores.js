// Simuladores del laboratorio. Cada uno: título, color, lecciones donde aparece, controles y cálculo.
// Control: [clave, etiqueta, mínimo, máximo, paso, valor inicial, unidad]
// calc(v) devuelve {pre, n, txt, g}: frase inicial, cifra grande, explicación y datos del gráfico.
const nf=(v,d=0)=>(Math.abs(v)<.5*10**-d?0:v).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:"always"});
const eur=(v,d=0)=>nf(v,d)+"\u00a0€",pct=(v,d=1)=>nf(v,d)+"\u00a0%";

// Fórmulas, separadas de la presentación para poder comprobarlas
const FIN={
 // Aportación al final de cada mes, con tipo anual efectivo
 ahorro(ini,mes,anos,r){const i=(1+r)**(1/12)-1,n=anos*12,f=(1+i)**n;return ini*f+(Math.abs(i)<1e-12?mes*n:mes*(f-1)/i)},
 neta:(r,com)=>(1+r)*(1-com)-1,
 real:(c,i,inf,t)=>c*((1+i)/(1+inf))**t,
 bono(nom,cup,y,n){let p=0;for(let t=1;t<=n;t++)p+=nom*cup/(1+y)**t;return p+nom/(1+y)**n},
 durMod(nom,cup,y,n){let s=0;for(let t=1;t<=n;t++)s+=t*(nom*cup+(t===n?nom:0))/(1+y)**t;return s/FIN.bono(nom,cup,y,n)/(1+y)},
 van(inv,c,r,n){let v=-inv;for(let t=1;t<=n;t++)v+=c/(1+r)**t;return v},
 tir(inv,c,n){let a=-.99,b=10;for(let k=0;k<100;k++){const m=(a+b)/2;FIN.van(inv,c,m,n)>0?a=m:b=m}return (a+b)/2},
 vol:(w,a,b,ro)=>Math.sqrt(Math.max(0,(w*a)**2+((1-w)*b)**2+2*w*(1-w)*a*b*ro))
};
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));

const SIMS={
interes:{t:"Interés compuesto y comisiones",c:"verde",l:["khan-1","khan-7","cnmv-5"],
 reto:"Pon la comisión en 0 % y luego en 2 %. ¿Cuánto cambia el final a 30 años?",
 nota:"Supone la misma rentabilidad todos los años, sin impuestos ni inflación. La realidad sube y baja.",
 k:[["mes","Aportas al mes",0,500,10,100," €"],["ini","Dinero inicial",0,10000,500,1000," €"],["anos","Años",1,40,1,25,""],["r","Rentabilidad anual supuesta",0,10,.5,5," %"],["com","Comisión anual",0,3,.1,1," %"]],
 calc(v){const r=FIN.neta(v.r/100,v.com/100),F=a=>FIN.ahorro(v.ini,v.mes,a,r),P=a=>v.ini+v.mes*12*a,f=F(v.anos),p=P(v.anos),sin=FIN.ahorro(v.ini,v.mes,v.anos,v.r/100);
  return {pre:`Al cabo de ${v.anos} ${v.anos===1?"año":"años"} tendrías`,n:eur(f),txt:`Has puesto ${eur(p)}. ${f>=p?`Los intereses suman ${eur(f-p)}`:`Pierdes ${eur(p-f)}`} y las comisiones te cuestan ${eur(sin-f)}.`,
   g:{tipo:"barras",claves:["Lo que aportas","Los intereses"],d:serie(v.anos,i=>{const q=F(i+1),a=P(i+1);return {x:i+1,a:Math.min(a,q),b:Math.max(0,q-a)}}),eje:"año"}}}},
inflacion:{t:"Lo que la inflación se come",c:"ambar",l:["khan-3"],
 reto:"Iguala el interés de la cuenta y la inflación. ¿Qué pasa con tu poder de compra?",
 nota:"Supone una inflación y un interés constantes, sin impuestos.",
 k:[["c","Dinero guardado",500,20000,500,10000," €"],["inf","Inflación anual",0,10,.5,3," %"],["i","Interés de la cuenta",0,10,.5,1," %"],["anos","Años",1,30,1,15,""]],
 calc(v){const f=v.c*(1+v.i/100)**v.anos,R=t=>FIN.real(v.c,v.i/100,v.inf/100,t),re=(1+v.i/100)/(1+v.inf/100)-1;
  return {pre:"Tu dinero compraría lo que hoy compran",n:eur(R(v.anos)),txt:`En la cuenta verías ${eur(f)}, pero lo que cuenta es el tipo real: ${pct(re*100,2)} al año.`,
   g:{tipo:"lineas",x:[0,v.anos],ejeX:"años",s:[{n:"En la cuenta",p:serie(v.anos+1,t=>[t,v.c*(1+v.i/100)**t])},{n:"Poder de compra",f:1,p:serie(v.anos+1,t=>[t,R(t)])}],fy:x=>eur(x)}}}},
bono:{t:"El precio de un bono",c:"azul",l:["khan-6","yale-8","mit-3"],
 reto:"Sube el tipo exigido con un bono a 2 años y repítelo a 30. ¿Cuál cae más?",
 nota:"Bono de 1.000 € con cupón anual, sin riesgo de impago. La duración es una aproximación para cambios pequeños.",
 k:[["cup","Cupón anual",0,10,.25,3," %"],["y","Tipo que exige el mercado",0,10,.25,4," %"],["n","Años hasta el vencimiento",1,30,1,10,""]],
 calc(v){const P=y=>FIN.bono(1000,v.cup/100,y/100,v.n),p=P(v.y),q=P(v.y+1),e=v.cup===v.y?"a la par: paga justo lo que se exige":v.cup<v.y?"por debajo de la par: su cupón se queda corto":"por encima de la par: su cupón es mejor que el del mercado";
  return {pre:"El bono de 1.000 € vale hoy",n:eur(p,2),txt:`Cotiza ${e}. Si el tipo sube un punto, el precio cambia un ${pct((q/p-1)*100)}. Duración modificada: ${nf(FIN.durMod(1000,v.cup/100,v.y/100,v.n),1)}.`,
   g:{tipo:"lineas",x:[0,10],ejeX:"% exigido",s:[{n:"Precio",f:1,p:serie(41,i=>[i/4,P(i/4)])}],pt:[v.y,p],fy:x=>eur(x)}}}},
van:{t:"¿Merece la pena el proyecto?",c:"tinta",l:["mit-2","mit-10"],
 reto:"Sube el tipo de descuento hasta que el VAN sea casi cero. Has encontrado la TIR.",
 nota:"Un único pago inicial y cobros iguales al final de cada año.",
 k:[["inv","Inversión hoy",50,500,10,100," €"],["c","Cobro cada año",10,200,5,60," €"],["n","Años de cobros",1,10,1,2,""],["r","Tipo de descuento",0,30,.5,10," %"]],
 calc(v){const x=FIN.van(v.inv,v.c,v.r/100,v.n);
  return {pre:"El valor actual neto es",n:eur(x,2),txt:`${Math.abs(x)<.005?"Ni crea ni destruye valor.":x>0?"Crea valor: rinde más de lo que exiges.":"Destruye valor: rinde menos de lo que exiges."} TIR: ${pct(FIN.tir(v.inv,v.c,v.n)*100)}. Los cobros suman ${eur(v.c*v.n)}, que hoy valen ${eur(x+v.inv,2)}.`,
   g:{tipo:"barras",claves:["Valor de hoy de cada cobro","Lo que se pierde al esperar"],d:serie(v.n,i=>{const a=v.c/(1+v.r/100)**(i+1);return {x:i+1,a,b:v.c-a}}),eje:"año"}}}},
diversificacion:{t:"Mezclar dos activos",c:"rojo",l:["yale-4","mit-7","mit-8"],
 reto:"Baja la correlación a −1 y busca el peso con menos volatilidad.",
 nota:"Dos activos inventados: A rinde un 7 % esperado y B un 4 %. En una crisis, las correlaciones suelen subir.",
 k:[["w","Peso del activo A",0,100,1,50," %"],["a","Volatilidad de A",5,40,1,20," %"],["b","Volatilidad de B",1,30,1,10," %"],["ro","Correlación",-1,1,.1,.2,""]],
 calc(v){const V=w=>FIN.vol(w,v.a,v.b,v.ro),R=w=>7*w+4*(1-w),w=v.w/100,s=V(w),m=w*v.a+(1-w)*v.b;
  return {pre:"La volatilidad de tu mezcla es",n:pct(s),txt:`Rentabilidad esperada: ${pct(R(w))}. La media de las dos volatilidades sería ${pct(m)}: diversificar te ahorra ${nf(m-s,1)} puntos.`,
   g:{tipo:"lineas",x:[0,Math.max(v.a,v.b)*1.12],y:[2,8],ejeX:"% de volatilidad",s:[{n:"Rentabilidad esperada",f:1,p:serie(101,i=>[V(i/100),R(i/100)])}],pt:[s,R(w)],mk:[["A",v.a,7],["B",v.b,4]],fy:x=>pct(x,0)}}}}
};
const simDe=id=>Object.keys(SIMS).find(k=>SIMS[k].l.includes(id));
const simVal={};
const simUni=(k,x)=>nf(x,k[4]<.1||String(k[4]).includes(".25")?2:k[4]<1?1:0)+k[6];

function simHTML(id,h="h2"){const s=SIMS[id],v=simVal[id]??=Object.fromEntries(s.k.map(k=>[k[0],k[5]]));
 return `<section class="sim c-${s.c}" data-sim="${id}"><div class="w band"><${h}>${s.t}</${h}><div class="simg"><div class="simr"><p class="pre"></p><output class="cifra"></output><p class="txt"></p></div>
 <div class="ctr">${s.k.map(k=>`<div><label for="s-${id}-${k[0]}">${k[1]}</label><output for="s-${id}-${k[0]}">${simUni(k,v[k[0]])}</output><input type="range" id="s-${id}-${k[0]}" data-c="${k[0]}" min="${k[2]}" max="${k[3]}" step="${k[4]}" value="${v[k[0]]}" aria-valuetext="${simUni(k,v[k[0]])}"></div>`).join("")}</div></div>
 <div class="graf" aria-hidden="true"></div><div class="row pie"><p><b>Prueba esto:</b> ${s.reto}</p><button data-rs="${id}">Restablecer</button></div><p class="sm">${s.nota}</p></div></section>`}

function simPinta(el){const id=el.dataset.sim,s=SIMS[id],r=s.calc(simVal[id]),q=c=>el.querySelector(c);
 q(".pre").textContent=r.pre;q(".cifra").textContent=r.n;q(".txt").textContent=r.txt;
 const g=r.g,box=q(".graf");
 if(g.tipo==="barras"){const M=Math.max(...g.d.map(d=>d.a+d.b))||1,sal=Math.ceil(g.d.length/10);
  box.innerHTML=`<div class="ley"><span class="a">${g.claves[0]}</span><span class="b">${g.claves[1]}</span></div><div class="bars">${g.d.map(d=>`<div><i class="b" style="height:${(d.b/M*100).toFixed(2)}%"></i><i class="a" style="height:${(d.a/M*100).toFixed(2)}%"></i></div>`).join("")}</div><div class="ejes">${g.d.map(d=>`<span>${d.x===1||d.x%sal===0?d.x:""}</span>`).join("")}</div><div class="sm">${g.eje}</div>`;return}
 const W=box.clientWidth||320,H=250,L=66,R=16,T=30,B=42,ys=g.s.flatMap(x=>x.p.map(p=>p[1]));
 let [y0,y1]=g.y||[Math.min(...ys),Math.max(...ys)];if(!g.y){const m=(y1-y0)*.12||y1*.1||1;y0=Math.max(0,y0-m);y1+=m}
 const X=x=>L+(x-g.x[0])/(g.x[1]-g.x[0])*(W-L-R),Y=y=>H-B-(y-y0)/(y1-y0)*(H-T-B),n1=v=>v.toFixed(1);
 const tx=serie(5,i=>g.x[0]+(g.x[1]-g.x[0])*i/4),ty=serie(4,i=>y0+(y1-y0)*i/3);
 box.innerHTML=`<div class="ley">${g.s.map(x=>`<span class="${x.f?"a":"b"}">${x.n}</span>`).join("")}</div><svg width="${W}" height="${H}">${ty.map(y=>`<line class="gr" x1="${L}" x2="${W-R}" y1="${n1(Y(y))}" y2="${n1(Y(y))}"/><text x="${L-8}" y="${n1(Y(y)+4)}" text-anchor="end">${g.fy(y)}</text>`).join("")}${tx.map(x=>`<text x="${n1(X(x))}" y="${H-B+20}" text-anchor="middle">${nf(x,Number.isInteger(x)?0:1)}</text>`).join("")}<text x="${W-R}" y="${H-4}" text-anchor="end">${g.ejeX}</text>${g.s.map(x=>`<polyline class="${x.f?"la":"lb"}" points="${x.p.map(p=>n1(X(p[0]))+","+n1(Y(p[1]))).join(" ")}"/>`).join("")}${(g.mk||[]).map(m=>`<circle class="mk" cx="${n1(X(m[1]))}" cy="${n1(Y(m[2]))}" r="5"/><text x="${n1(X(m[1]))}" y="${n1(Y(m[2])-11)}" text-anchor="middle" font-weight="800">${m[0]}</text>`).join("")}${g.pt?`<circle class="pt" cx="${n1(X(g.pt[0]))}" cy="${n1(Y(g.pt[1]))}" r="9"/>`:""}</svg>`}

// Mueve un control: actualiza su valor y redibuja solo ese simulador
function simMueve(inp){const el=inp.closest("[data-sim]"),id=el.dataset.sim,k=SIMS[id].k.find(k=>k[0]===inp.dataset.c),t=simUni(k,+inp.value);
 simVal[id][k[0]]=+inp.value;inp.previousElementSibling.textContent=t;inp.setAttribute("aria-valuetext",t);simPinta(el)}
