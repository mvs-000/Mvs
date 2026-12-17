/* Historia en cinco actos. El scroll nativo es la única línea de tiempo.
   Todas las coordenadas de la cámara se expresan en píxeles CSS. */
(function(){
'use strict';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const stage=q('#escena'),track=q('#recorrido'),canvas=q('#cine'),screenContext=canvas.getContext('2d');
const mobile=matchMedia('(max-aspect-ratio:4/5)');
const light=q('.luz');
const progress=q('.barras'),buttons=all('.barras button'),cue=q('#sigue'),player=q('#reproducir');
const nodes=['intro','open','tilt','macro','final'].map(id=>q('#'+id));
const cuts=[0,.18,.421,.636,1], thresholds=[.087,.281,.52,.755];
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t;
const step=(a,b,v)=>clamp((v-a)/(b-a)),smooth=t=>t*t*(3-2*t),ease=(a,b,t)=>smooth(step(a,b,t));
const state={t:0,lead:0,to:0,index:-1,auto:false},assets={},sprites={};
let w=0,h=0,ratio=1,travel=1,raf=0,frameTime=null,playAt=null,initial=0,ready=false;
let drawJar,drawPan,drawJam;
const fotos=window.FOTOS||{};
function surface(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
function noise(){
  const c=surface(180,180),x=c.getContext('2d'),d=x.createImageData(180,180);
  let seed=7834;
  for(let i=0;i<d.data.length;i+=4){
    seed=seed*16807%2147483647;
    d.data[i]=d.data[i+1]=d.data[i+2]=seed%256;d.data[i+3]=255;
  }
  x.putImageData(d,0,0);
  document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')');
  q('.grano').style.backgroundImage='var(--grain)';
}
function sprite(name,blur=0){
  const key=name+':'+blur;
  if(sprites[key])return sprites[key];
  const def=frutasMVS[name],{w,h,cx,cy,src}=def;
  const c=surface(w+82,h+82),x=c.getContext('2d');
  x.translate(c.width/2-cx,c.height/2-cy);x.clip(new Path2D(def.path));
  x.drawImage(assets[src],0,0);
  if(!blur)return sprites[key]=c;
  let b=surface(c.width,c.height),y=b.getContext('2d');
  y.filter='blur('+blur+'px)';y.drawImage(c,0,0);
  return sprites[key]=b;
}
function fruit(g,name,x,y,width,angle,blur=0,alpha=1){
  if(alpha<.001)return;
  const c=sprite(name,blur),s=width/frutasMVS[name].w;
  g.save();g.globalAlpha=clamp(alpha);g.translate(x*w,y*h);g.rotate(angle);g.scale(s,s);
  g.drawImage(c,-c.width/2,-c.height/2);g.restore()
}

// Els retalls es preparen una sola vegada. En repòs només es mouen les
// capes de fruita, sense haver de tornar a dibuixar el vidre en cada fotograma.
const planes=new Map();
function floating(g,name,x,y,width,angle,blur,alpha,depth){
  if(g!==screenContext)return;
  const key=name+':'+blur;
  let plane=planes.get(key);
  if(!plane){
    const c=sprite(name,blur),leaf=name.startsWith('hoja');
    const el=document.createElement('div'),id=planes.size;
    el.setAttribute('aria-hidden','true');
    el.className='aire'+(leaf?' hoja':'');
    c.style.cssText=`left:${-c.width/2}px;top:${-c.height/2}px;animation-delay:${-.94*id}s;animation-duration:${(leaf?6.7:7.8)+id*.37}s`;
    el.append(c);
    canvas.parentNode.insertBefore(el,depth>1?q('.grano'):canvas);
    plane={el,depth};planes.set(key,plane);
  }
  plane.seen=true;
  const style=plane.el.style;
  style.display=alpha>0?'':'none';
  style.opacity=clamp(alpha);
  style.transform=`translate3d(${x*w}px,${y*h}px,0) rotate(${angle}rad) scale(${width/frutasMVS[name].w})`;
}
let cursorRAF=0,dx=0,dy=0;
function parallax(x=0,y=0){
  dx=x;dy=y;
  if(cursorRAF)return;
  cursorRAF=requestAnimationFrame(()=>{
    cursorRAF=0;
    for(const {el,depth} of planes.values())el.style.translate=`${dx*depth}px ${dy*depth}px`;
  });
}
stage.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||state.t>.08||state.auto)return;
  const distance=Math.min(9,w*.0066);
  parallax((.5-e.clientX/w)*distance*2,(.5-e.clientY/h)*distance*1.6);
},{passive:true});
stage.addEventListener('pointerleave',()=>parallax());
function shadow(g,x,y,rx,ry,opacity){
  if(opacity<=.001)return;
  g.save();g.translate(x,y);g.scale(rx,ry);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'rgba(29,0,5,'+opacity+')');a.addColorStop(.52,'rgba(40,0,5,'+opacity*.47+')');a.addColorStop(1,'#24000100');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
const opacity=[];
function setCopy(i,alpha,y=0){
  const el=nodes[i];
  alpha=clamp(alpha);
  if(opacity[i]===alpha)return;
  opacity[i]=alpha;
  el.style.opacity=alpha;
  el.style.visibility=alpha>.001?'visible':'hidden';
  el.setAttribute('aria-hidden',alpha<.3?'true':'false');
  if(i===4)el.inert=alpha<.55;
  el.style.translate='0 '+y.toFixed(2)+'px';
}
// El plat i la cullera es mantenen en les coordenades de la foto de la torrada.
// La llum del fons s'apaga abans de l'arribada al pa, sense canviar de foto.
const plate=new Path2D(`M 402 756
 C 537 755 656 811 722 901 C 752 940 779 995 779 1054
 C 781 1166 703 1260 549 1300
 Q 618 1348 618 1365 Q 616 1383 582 1371 Q 543 1354 487 1312
 C 371 1328 262 1295 174 1241 C 92 1185 41 1108 38 1024
 C 32 944 82 870 157 823 C 218 781 315 756 402 756 Z`);
let breakfast;
function preparePlate(){
  const c=surface(800,656),b=c.getContext('2d');
  b.translate(0,-744);b.clip(plate);b.drawImage(assets.c5,0,0);
  // Completem el perfil del plat projectant el mateix vernís en un arc el·líptic.
  const rim=surface(180,300),r=rim.getContext('2d');
  r.translate(0,-960);
  r.save();r.translate(408,1034);r.scale(378,284);r.rotate(1.82);
  r.scale(1/370,-1/277);r.translate(-408,-1034);
  r.drawImage(assets.c5,0,0);r.restore();
  r.globalCompositeOperation='destination-in';
  r.filter='blur(8px)';
  r.fill(new Path2D('M 2 990 Q 145 1023 159 1203 L 173 1246 L 3 1245 Z'));
  b.drawImage(rim,0,960);
  b.save();b.translate(420,989);b.scale(1,.79);
  const shade=b.createRadialGradient(0,0,228,0,0,468);
  shade.addColorStop(0,'#00000000');shade.addColorStop(.64,'#09040121');shade.addColorStop(1,'#000000bb');
  b.fillStyle=shade;b.fillRect(-490,-490,980,1100);
  b.restore();
  return c;
}
function tabletop(g,p,m){
  const on=ease(.622,.759,p),zoom=ease(.76,.963,p);
  const endScale=m?Math.min(w*.948/744,h*.445/563):Math.min(w*.52/744,h*.76/563);
  const scale=mix(m?Math.min(w/355,h/572):Math.min(w/644,h/420),endScale,zoom);
  const x=mix((m ? .62:.593)*w,(m ? .5:.284)*w+23*scale,zoom);
  const y=mix((m ? .71:.634)*h,(m ? .696:.505)*h-81*scale,zoom)+(1-ease(.628,.766,p))*.63*h;
  if(on>0){
    const px=x-431*scale,py=y-953*scale;
    breakfast ||= preparePlate();
    g.save();g.globalAlpha=on;
    g.translate(px,py);g.scale(scale,scale);
    const glow=g.createRadialGradient(360,992,260,360,992,575);
    glow.addColorStop(0,'#973e191e');glow.addColorStop(1,'#38160a00');
    g.fillStyle=glow;g.fillRect(-216,417,1152,1152);
    g.drawImage(breakfast,0,744);
    if(p<.912 && drawPan)drawPan(g,step(.766,.912,p));
    g.restore();
    // Les maduixes s'assenten al costat del plat mentre la càmera s'allunya.
    if(!m){
      const alpha=ease(.816,.943,p);
      fruit(g,'otra',(px+706*scale)/w,(py+1261*scale)/h,scale*161,.08+.18*zoom,0,alpha);
      fruit(g,'media',(px+627*scale)/w,(py+1313*scale)/h,scale*136,.30-.25*zoom,0,alpha);
    }
  }
  return {x,y,scale}
}
function paint(p,g=screenContext){
  if(!ready)return;
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
  const m=mobile.matches,b=Math.min(h,w*.74);
  const open=ease(0,.184,p),tip=ease(.025,.192,p),release=m?ease(.201,.285,p):ease(.163,.276,p);
  const rotate=ease(.194,.441,p),melt=ease(.328,.41,p),follow=ease(.432,.622,p);
  const mac=ease(.44,.62,p),land=ease(.766,.826,p);
  const hero=1-ease(.006,.078,p),span=ease(.092,.139,p)-(m?ease(.185,.222,p):ease(.205,.27,p));
  const side=ease(.336,.385,p)-ease(.446,.493,p),macro=ease(.523,.591,p)-ease(.659,.715,p);
  const done=m?ease(.898,.968,p):ease(.921,.971,p);
  if(g===screenContext){
    stage.classList.toggle('inici',p<.035&&!state.auto);
    if((p>.08||state.auto)&&(dx||dy))parallax();
    for(const plane of planes.values())plane.seen=false;
    setCopy(0,hero, -48*(1-hero));setCopy(1,span,(1-span)*23);setCopy(2,side,(1-side)*25);
    setCopy(3,macro,(1-macro)*28);setCopy(4,done,(1-done)*26);
    light.style.opacity=1-ease(.327,.704,p);
    // Preparem els degradats des de la portada, abans que es vegi el primer gir.
    stage.style.setProperty('--scrim',.002+.928*(ease(.156,.223,p)-ease(.836,.905,p)));
    stage.style.setProperty('--base',.002+.998*(ease(.65,.73,p)-ease(.834,.954,p)));
  }
  const table=tabletop(g,p,m);
  const fade=1-ease(.16,.33,p),disperse=ease(0,.38,p);
  const F=m?w:Math.min(w*.75,h*1.25);
  const t=disperse,drift=Math.sin(Math.PI*ease(.001,.237,p));
  // Los planos lejanos salen primero, los dos frutos en primer término los siguen.
  if(p<.47){
    floating(g,'hoja2',m ? .086-.2*t:.148-.36*ease(0,.18,p),m ? .35-.18*t:.225-.155*t-.048*drift,F*(m ? .105:.095),.08-2.7*t,1,fade,0.56);
    floating(g,'hoja',m ? .91+.16*t:.876+.16*t,m ? .726-.28*t:.775-.25*t+.047*drift,F*.113,2.1+t,1.3,fade,0.68);
    floating(g,'hoja',m?1.05:1.021,.17-.2*t,F*.244,-.7-1.6*t,12,.57*fade,-0.57);
    floating(g,'hoja2',m?-.10:-.052,.58-.44*t,F*.28,1.35+2.35*t,14,.38*fade,-0.77);
    floating(g,'media',m ? .83+.39*t:.782+.32*ease(0,.176,p),m ? .345-.25*t:.243-.096*t-.065*drift,F*(m ? .175:.145),-.28-.97*t,0,fade,0.94);
    if(!m)floating(g,'hoja2',.695+.27*t,.805+.064*t,F*.068,1.08+3.1*t,2,fade*.9,0.46);
  }
  let lip;
  if(p<.622){
    const sh=1-ease(.015,.231,p);
    const startH=m?Math.min(h*.414,w*.78):Math.min(h*.608,w*.354);
    // El canell aixeca el pes, acompanya el gir de la tapa i després bolca el pot.
    // Les corbes se superposen perquè no hi hagi aturades entre gestos.
    const grip=ease(.006,.137,p),swing=ease(.178,.418,p);
    const liftArc=Math.sin(Math.PI*swing),breath=Math.sin(Math.PI*open);
    const settle=ease(.382,.458,p),rock=Math.sin(6.4*rotate)*Math.sin(Math.PI*rotate);
    const pour=ease(.296,.436,p),weight=Math.sin(Math.PI*pour);
    // Una lleu resistència al primer gir, i un arc quan la tapa queda lliure.
    const tension=Math.sin(Math.PI*ease(.001,.062,p));
    const loosen=ease(.019,.126,p);
    const arc=Math.sin(Math.PI*ease(.068,.258,p));
    const balance=Math.sin(Math.PI*ease(.197,.339,p));
    const height=mix(mix(startH,m?Math.min(.4*h,.74*w):Math.min(.555*h,.44*w),open),m?Math.min(w*.78,h*.464):Math.min(h*.65,w*.485),rotate);
    const scale=height/890*(1+follow*1.41+.037*breath+.042*liftArc);
    const spin=-.033+.137*grip-.179*tip+.24*swing+.106*rock-.077*settle-.047*tension+.058*balance;
    const pitch=.079+.128*tip+.067*liftArc+.084*pour-.031*settle+.027*arc-.023*balance;
    const angle=-.102-.059*breath+.162*grip-.032*tip+2.139*rotate-.089*settle+.034*rock+.164*follow+.021*tension-.046*balance;
    const x0=(.5+(m ? .012:.145)*ease(.039,.185,p)+(m?-.076:-.307)*swing+.006*breath+.019*liftArc-.01*weight+.009*balance)*w;
    const y0=((m ? .536:.494)+(m ? .105:.099)*open-(m ? .315:.245)*swing-.036*breath-.06*liftArc+.028*settle-.018*balance+.008*tension)*h;
    const x=mix(x0,(m ? .665:.608)*w-scale*152,follow);
    const y=mix(y0,-h*1.55,follow);
    shadow(g,x,(m ? .768:.837)*h,startH*.407,startH*.057,.51*sh);
    shadow(g,x+startH*.05,(m ? .78:.847)*h,startH*.535,startH*.134,.19*sh);
    lip=drawJar(g,{x,y,s:scale,angle,tip,tilt:melt,pitch,spin,progress:p,
      lift:46*loosen+201*ease(.042,.19,p)+410*release+13*arc,
      twist:1.75*loosen+.96*ease(.092,.16,p)+.64*release,capFade:1-(m?ease(.169,.219,p):ease(.214,.28,p)),
      capX:(-13*breath-46*arc+33*tip+161*release)*scale,capY:-release*h*.17,arc});
  }
  if(p>.378&&p<.902&&drawJam){
    const phase=step(.378,.9,p),swell=ease(.378,.446,p);
    const cut=ease(.803,.899,p),join=ease(.62,.766,p);
    const camera=ease(.512,.605,p);
    const wave=Math.sin(phase*12.7),pull=Math.sin(phase*17.9+.43);
    const focus=(m ? .665:.642)*w;
    // La punta accelera per gravetat. El fil s'estira i es desplaça amb el doll.
    const focalX=mix(focus,table.x,join);
    const free=step(.69,.766,p);
    const falling=mix((m ? .565:.60)+.028*wave-.062*ease(.507,.637,p),
      m ? .56:.495,ease(.582,.689,p))+(m ? .15:.139)*free*free;
    const endY=p<.766?falling*h:table.y;
    let x=mix(lip?.x??focus,focus+.038*w*pull,camera);
    let y=mix(lip?.y??-h,-h*.615,camera);
    const width=mix(mix(b*.083,Math.min(w*.231,h*(m ? .121:.197)),mac),table.scale*49,join);
    const diam=width*(1+.075*pull+.026*Math.sin(phase*32))*(1-.23*land);
    const lead=ease(.409,.511,p);
    const ex=mix(x+Math.min(w,h)*.028*swell,focalX+w*.039*wave*(1-join),ease(.422,.59,p));
    const ey=Math.max(y+diam*.53*swell,mix(y+diam*1.14*swell,endY,lead));
    if(p>.674)shadow(g,ex,table.y+diam*.037,diam*1.26,diam*.34,.57*ease(.683,.774,p)*(1-cut));
    drawJam(g,{x,y,endX:ex,endY:ey,width:diam,phase,land,cut});
  }
  if(p<.47){
    floating(g,'entera',m ? .138-.31*t:.217-.352*ease(.01,.185,p),m ? .68-.213*t:.74-.16*t+.054*drift,F*(m ? .28:.207)*(1+t*.67),.39+1.79*t,0,fade,1.52);
    floating(g,'otra',m?1.055+.06*t:1.006+.23*t,m ? .563-.3*t:.503-.29*t,F*.177,.28-2.6*t,6,fade*.8,1.85);
  }
  if(g.canvas!==canvas)return;
  for(const {el,seen} of planes.values())if(!seen&&el.style.display!=='none')el.style.display='none';
  progress.style.setProperty('--avance',p);
  let index=thresholds.filter(n=>p>=n).length;
  if(state.index!==index||state.end!==(p>.973)||state.started!==(p>.018)){
    state.index=index;state.end=p>.973;state.started=p>.018;
    buttons.forEach((v,i)=>{if(index===i)v.setAttribute('aria-current','step');else v.removeAttribute('aria-current')});
    cue.hidden=index!==0;cue.style.display=index===0?'flex':'none';
    updatePlay()
  }
  cue.style.opacity=hero;cue.inert=hero<.25;
}
function resize(){
  w=stage.clientWidth;h=stage.clientHeight;travel=Math.max(1,track.offsetHeight-h);
  ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(4400000/(w*h)));
  const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
  if(canvas.width!==cw)canvas.width=cw;
  if(canvas.height!==ch)canvas.height=ch;
  screenContext.imageSmoothingQuality='high';
  readScroll();paint(state.t)
}
function updatePlay(){
  const replay=state.end&&!state.auto;
  const {t}=Llengua;
  player.querySelector('span').textContent=state.auto?t('Pausa','Pausar'):replay?t('Torna a l’inici','Volver al inicio'):state.t>.018?t('Continua','Continuar'):t('Reprodueix','Reproducir');
  player.querySelector('use').setAttribute('href',state.auto?'#pause':replay?'#restart':'#play');
  player.setAttribute('aria-label',player.textContent.trim());
}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
function readScroll(){
  if(state.auto)return;
  state.to=clamp(scrollY/travel);
  if(state.to!==state.t)request()
}
function followScroll(delta){
  // El scroll indica un instante exacto de la misma animación que reproduce Play.
  // Dos filtros en serie suavizan los pasos de la rueda sin saltar entre escenas.
  // Al invertir el sentido limitamos el valor intermedio al nuevo recorrido.
  const {t,to}=state;
  const lead=Math.max(Math.min(t,to),Math.min(Math.max(t,to),state.lead));
  const k=delta/52, decay=Math.exp(-k);
  state.lead=to+(lead-to)*decay;
  state.t=to+((t-to)+(lead-to)*k)*decay;
  if(Math.abs(to-state.t)*travel<.16)state.t=state.lead=to;
}
function frame(now){
  raf=0;
  // Evitem tornar a calcular el vidre i el doll a intervals inferiors a 8 ms.
  if(frameTime!==null&&now-frameTime<8){request();return}
  const prev=state.t;
  if(state.auto){
    if(playAt===null)playAt=now;
    // Si el navegador s'atura, reprenem el gest sense saltar la caiguda.
    else if(frameTime!==null)playAt+=Math.max(0,now-frameTime-48);
    state.t=state.lead=state.to=clamp(initial+(now-playAt)/23200);
    window.scrollTo({top:state.t*travel,behavior:'instant'});
    if(state.t>=1)stop();
  }else if(state.t!==state.to){
    // No contar el tiempo de reposo ni recuperar de golpe los fotogramas perdidos.
    const delta=frameTime===null?1000/60:Math.min(32,Math.max(1,now-frameTime));
    followScroll(delta);
  }
  if(state.t!==prev)paint(state.t);
  const moving=state.auto||state.t!==state.to;
  frameTime=moving?now:null;
  if(moving)request()
}
function stop(){
  if(!state.auto)return;
  state.auto=false;playAt=frameTime=null;state.lead=state.to=state.t;stage.classList.toggle('inici',state.t<.035);updatePlay();
}
function go(i){
  stop();
  window.scrollTo({top:cuts[i]*travel,behavior:'smooth'});
}
document.addEventListener('mvs:idioma',updatePlay);
window.pausarHistoria=stop;
window.irEscena=go;
q('.brand').onclick=e=>{e.preventDefault();go(0)};
cue.onclick=()=>go(1);
all('[data-go]:not([data-main])').forEach(v=>v.onclick=()=>go(+v.dataset.go));
player.onclick=()=>{
  if(state.auto)return stop();
  if(state.end)return go(0);
  initial=state.t;state.auto=true;playAt=frameTime=null;updatePlay();request();
};
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.target.closest?.('[role=tablist]')||q('#panel').open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key===' '&&e.target.closest?.('button'))return;
  if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','PageDown','PageUp',' ','Home','End'].includes(e.key))stop();
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();go(Math.min(4,Math.max(0,state.index+(e.key==='ArrowRight'?1:-1))))
  }
});
['wheel','touchmove'].forEach(k=>window.addEventListener(k,stop,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('scroll',readScroll,{passive:true});
window.addEventListener('resize',resize);
// Escalfem els materials en un llenç auxiliar sense canviar la posició de la pàgina.
async function warmup(){
  if(!window.createImageBitmap||document.hidden||state.auto||state.to!==state.t)return;
  const scratch=surface(canvas.width,canvas.height),ctx=scratch.getContext('2d');
  ctx.imageSmoothingQuality='high';
  // Mostres a banda i banda dels canvis de material i de la sortida
  // del pot de l'enquadrament. L'usuari pot interrompre la precàrrega.
  const samples=[
    .05,.085,.12,.1561,.157,.16,.16025,.18,.24,.35,
    .41,.4102,.411,.414,.4156,.425,.4333,.435,.438,
    .484,.495,.501,.508,.51,.5111,.512,.5132,.5141,.515,.5163,.519,.524,
    .559,.595,.605,.61,.612,.6141,.617,.622,.6225,.628,.635,.638,.6426,.645,
    .65,.722,.766,.7663,.7671,.7691,.772,.779,.865,.946
  ];
  for(const p of samples){
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(state.auto||state.to!==state.t||document.hidden||q('#panel').open)return;
    paint(p,ctx);
    const bitmap=await createImageBitmap(scratch);
    bitmap.close();
  }
  // Acabem la feina pendent de la GPU quan la portada encara és en repòs.
  if(!state.auto&&state.to===state.t)ctx.getImageData(0,0,1,1);
  scratch.width=scratch.height=1;
}
async function start(){
  noise();resize();
  await Promise.all(['c27','c5','p11'].map(async name=>{
    const i=new Image();i.src=fotos[name]||'img/'+name+'.jpg';await i.decode();assets[name]=i;
  }));
  drawJar=crearTarro(assets.c27,assets.c5);
  state.t=state.lead=state.to;ready=true;paint(state.t);stage.dataset.ready='true';
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  drawJam=crearFlujo(assets.c5,assets.c27);
  paint(state.t);
  await new Promise(resolve=>requestAnimationFrame(resolve));
  drawPan=crearPan(assets.c5);
  paint(state.t);
  try{await warmup()}catch{/* La precàrrega és opcional. */}
  stage.dataset.ready='complete';
}
start().catch(e=>{
  console.error(e);
  if(!ready){q('.fallo img').src=fotos.c27||'img/c27.jpg';q('.fallo').hidden=false;nodes.forEach(n=>n.hidden=true)}
});
})();
