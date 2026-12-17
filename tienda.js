/* Demostració local. No es tramiten ni s’envien comandes. */
(function(){
'use strict';
const q=s=>document.querySelector(s),panel=q('#panel'),inside=q('#interior');
const {t,picker}=Llengua;
let {products,formats,contact,shipping,terms,year}=Llengua.data;
const euro=v=>(v/100).toLocaleString(Llengua.code+'-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const photo=k=>window.FOTOS?.[k]||('img/'+k+(['p6','logo-mvs'].includes(k)?'.png':'.jpg'));
const icon=k=>'<svg class="icon" aria-hidden="true"><use href="#'+k+'"/></svg>';
const pic=(k,alt,cl='')=>'<img class="'+cl+'" alt="'+alt+'" src="'+photo(k)+'">';
const jamName=p=>t('Melmelada '+(p.id==='albaricoque'?'d’':'de '),'Mermelada de ')+p.name.toLowerCase();
const fmt=(i,f)=>products[i].images[f];
const full=(i,f)=>fmt(i,f===([1,4].includes(i)?'cocina':'tarro')?'hero':f);
const warning=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 4a2 2 0 0 1 3.4 0L22 18.3a1.8 1.8 0 0 1-1.6 2.7H3.6A1.8 1.8 0 0 1 2 18.3Z"/><path d="M12 9v5m0 3v.2"/></svg>`;
const disclaimer=()=>`<aside class="projecte" aria-labelledby="avis">
  ${warning}<div><h3 id="avis">${t('Avís sobre el caràcter fictici del projecte','Aviso sobre el carácter ficticio del proyecto')}</h3>
  <p>${t('Melmelades Vila-Seca és una empresa fictícia creada amb finalitats exclusivament educatives en el marc d’un projecte de cicle formatiu de grau mitjà. Els productes, els preus, les dades de contacte, les condicions comercials i les operacions que es mostren són simulats i no representen una oferta comercial real. Aquesta web és una demostració acadèmica: no s’hi formalitzen comandes ni contractes, no es fan vendes, cobraments ni enviaments. Els botons de compra i la cistella són únicament demostratius.','Melmelades Vila-Seca es una empresa ficticia creada con fines exclusivamente educativos en el marco de un proyecto de ciclo formativo de grado medio. Los productos, los precios, los datos de contacto, las condiciones comerciales y las operaciones que se muestran son simulados y no representan una oferta comercial real. Esta web es una demostración académica: no se formalizan pedidos ni contratos, ni se realizan ventas, cobros o envíos. Los botones de compra y la cesta son únicamente demostrativos.')}</p></div></aside>`;
const demo=()=>`<small class="demo">${warning}<span>${t('Projecte educatiu. L’empresa és fictícia i no existeix. No es tramitarà cap comanda ni es farà cap cobrament o enviament.','Proyecto educativo. La empresa es ficticia y no existe. No se tramitará ningún pedido ni se realizará ningún cobro o envío.')}</span></small>`;
const collectionName=()=>t('Col·lecció','Colección');
const basketName=()=>t('Cistella','Cesta');
const designName=()=>t('Personalitza l’etiqueta','Personaliza la etiqueta');
const conditionsName=()=>t('Condicions de compra','Condiciones de compra');
const tagIcon=`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"><path d="M3 3h9l9.4 9.4-9 9L3 12z"/><circle cx="8" cy="8" r="1.55"/></svg>`;

let items=[],quantity=1,current=0,chosen='tarro',delivery='envio',priorFocus=null;
let selected=0,customName='',previous='coleccion',fromLabel='coleccion';
const count=()=>items.reduce((v,r)=>v+r.n,0);
function sync(){
  q('#cuenta').textContent=count()>99?'99+':count();
  q('#cuenta').hidden=!count();
  q('.basket').title=basketName();
  q('.basket').setAttribute('aria-label',basketName()+' ('+count()+')');
}
function updateStory(){
  sync();
  q('#pvp').textContent='· '+euro(formats.tarro.price);
  const title=t('Descobreix el sabor','Descubre el sabor');
  q('#sabores').innerHTML=[0,3].map(k=>'<div>'+products.slice(k,k+3).map((p,i)=>
    `<button data-taste="${i+k}" title="${title}" aria-label="${title} · ${p.name}">${p.name}</button>`).join('<i aria-hidden="true">·</i>')+'</div>').join('');
}
updateStory();


const M=window.Moviment,main=q('#mainTabs'),top=q('.top'),nav=q('.subnav');
const story=q('#view-historia');
const vista=()=>inside.querySelector('.vista:not([hidden])');
let active='historia',pendingMain='',tabFocus=false,refreshing=false;
function section(name){
  if(name==='condiciones')return previous==='cesta'?'cesta':previous==='casa'?'casa':'coleccion';
  if(name==='etiqueta'||name==='ficha')return 'coleccion';
  return name;
}
function indicate(key,animate=true){
  if(key!=='menu')M.mark(main,q('#tab-'+key),animate);
}
function bagCount(){
  const button=q('#tab-cesta');
  button.title=basketName();
  button.setAttribute('aria-label',basketName()+' ('+count()+')');
  button.querySelector('span').hidden=!count();
  button.querySelector('span').textContent=count()>99?'99+':count();
}
function resetNav(){
  top.insertBefore(main,q('.tools'));
  story.inert=false;
  document.documentElement.classList.remove('overlay');
  active='historia';pendingMain='';tabFocus=false;
  indicate('historia',false);
  for(const v of inside.querySelectorAll('.vista')){v.replaceChildren();v.hidden=true;v.inert=false}
  M.align();
}
function exitPanel(home=false,keyboard=false){
  if(!panel.open)return;
  pendingMain='historia';indicate('historia');
  panel.classList.add('closing');
  const view=vista();
  view.inert=true;
  M.cancel('taste');M.cancel('format');
  M.swap('view',[view.firstElementChild],()=>{
    const target=keyboard?q('#tab-historia'):priorFocus;
    panel.close();panel.classList.remove('closing');
    resetNav();
    if(home)irEscena(0);
    if(target?.getClientRects().length)target.focus({preventScroll:true});
    else q('.burger').focus({preventScroll:true});
    M.play(story,[
      {opacity:.64,transform:'translateY(-10px) scale(.98)'},{opacity:1,transform:'none'}
    ],M.ms('in')+120);
  });
}
function goView(name,draw,viaTab=false){
  const next=section(name),view=vista();
  panel.classList.remove('closing');
  if(viaTab&&panel.open&&panel.dataset.view===name&&!pendingMain)return;
  tabFocus=viaTab;
  pendingMain=next;
  indicate(next);
  M.cancel('taste');M.cancel('format');
  if(!panel.open){draw();return}
  view.inert=true;
  const empty=view.querySelector('.vacia');
  M.swap('view',[empty||view.firstElementChild],()=>draw());
}
function open(name,html,options={}){
  window.pausarHistoria?.();
  const back=options.back,oldScroll=panel.scrollTop,first=!panel.open;
  const animate=!!pendingMain||first;
  const left=back?`<button class="back" data-panel="${back.id}">${icon('back')}<span>${back.name}</span></button>`:`<button class="miniMarca" data-dismiss aria-label="${t('Torna a la història','Volver a la historia')}">MVS</button>`;
  if(first){
    priorFocus=document.activeElement;
    nav.insertBefore(main,q('.panelTools'));
    story.inert=true;
  }
  active=section(name);
  q('.panelLead').innerHTML=left;
  const tools=q('.panelTools');
  if(!tools.childElementCount)tools.innerHTML=`${picker()}<button class="circle" data-dismiss>${icon('close')}</button>`;
  tools.querySelector('.circle').setAttribute('aria-label',t('Tanca','Cerrar'));
  bagCount();
  const view=q('#view-'+active);
  const old=vista();
  if(old&&old!==view){old.hidden=true;old.replaceChildren();old.inert=false}
  view.hidden=false;view.inert=false;
  view.innerHTML=html;
  panel.dataset.view=name;
  if(first){
    panel.showModal();document.documentElement.classList.add('overlay');
    M.play(story,[
      {opacity:1,transform:'none'},{opacity:.64,transform:'translateY(-10px) scale(.98)'}
    ],M.ms('out'),0,M.css('leave'));
  }
  panel.scrollTop=options.keep?oldScroll:0;
  if(first)indicate(active,false);
  const focus=tabFocus&&main.offsetWidth?q('#tab-'+active):options.focus&&q(options.focus)||q('#panelTitulo');
  focus?.focus({preventScroll:true});
  if(animate&&first&&active!=='menu'&&active!=='historia'){
    M.mark(main,q('#tab-historia'),false,false);
    indicate(active,true);
  }else if(active!=='menu'&&(q('#tab-'+active).getAttribute('aria-selected')!=='true'||main.querySelector('.rail').style.visibility!=='visible'))indicate(active,false);
  pendingMain='';tabFocus=false;
  queueMicrotask(()=>{
    if(!view.isConnected||view.hidden||!panel.open)return;
    for(const list of view.querySelectorAll('[role=tablist]')){
      M.mark(list,list.querySelector('[aria-selected=true]'),false);
    }
    if(animate)M.enter(view,first);
    else if(refreshing)M.show(view.firstElementChild);
    else if(name==='cesta'){
      M.show(view.querySelector('.resumen dl'),0,'row');
      if(focus?.name==='entrega')M.show(view.querySelector('.resumen p'));
    }
    if(!animate&&name==='ficha')M.show(view.querySelector('.accion .cantidad span'),0,'row');
    if(!animate&&name==='cesta'&&focus?.closest('.linea'))M.show(focus.closest('.linea').querySelector('.cantidad span'),0,'row');
    M.watch();
  });
}
M.align();

// To de la fruita, detall de la foto i posició de l'etiqueta per a cada pot.
const fruits=[
  {shade:'#641723',tint:'#ffae94',x:16,y:78,label:[31.5,34.4,41.6,48.4]},
  {shade:'#793821',tint:'#ffc185',x:11,y:56,label:[28,33.8,45.8,53]},
  {shade:'#753006',tint:'#ffb04e',x:12,y:73,label:[31.6,34.8,41.3,48]},
  {shade:'#64411a',tint:'#ffd58b',x:14,y:73,label:[30,33.2,41.1,49.5]},
  {shade:'#414927',tint:'#dbdc95',x:86,y:74,label:[30,32.4,41.9,51.3]},
  {shade:'#4e1b40',tint:'#efb1d6',x:13,y:72,label:[29.8,33.4,41.2,49.2]}
];
function flavorButtons(){
  return `<div class="flavors" role="tablist" aria-label="${t('Tria un sabor','Elige un sabor')}">${products.map((p,i)=>{
    const {x,y}=fruits[i];
    return `<button type="button" id="flavor-${i}" role="tab" class="flavor" data-flavor="${i}" aria-controls="tasteView" aria-selected="${selected===i}" tabindex="${selected===i?0:-1}">
      <span class="fruitCrop" style="--fx:${x}%;--fy:${y}%">${pic(p.images.hero,'')}</span>
      <span>${p.name}</span></button>`
  }).join('')}<i class="rail" aria-hidden="true"></i></div>`;
}
function slides(){
  return products.map((p,i)=>`<img class="slide${selected===i?' active':''}" src="${photo(p.images.hero)}" alt="${jamName(p)}" aria-hidden="${selected!==i}" draggable="false">`).join('')
}
function changeFlavor(idx){
  selected=(idx+products.length)%products.length;
  const product=products[selected],theme=fruits[selected];
  panel.style.setProperty('--tono',theme.shade);
  panel.style.setProperty('--tinta',theme.tint);
  inside.querySelectorAll('.slide').forEach((el,i)=>{
    el.classList.toggle('active',i===selected);
    el.setAttribute('aria-hidden',String(i!==selected));
  });
  q('#tasteView').setAttribute('aria-labelledby','flavor-'+selected);
  if(panel.dataset.view==='etiqueta'){
    const [left,top,width,height]=theme.label;
    const label=q('.paperLabel');
    Object.assign(label.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
    q('.labelFruit').textContent=product.name;
    q('.labelWeight').textContent=formats[[1,4].includes(selected)?'cocina':'tarro'].weight;
    return;
  }
  q('.ordinal').textContent='0'+(selected+1)+' / 06';
  q('.tasteName').textContent=product.name;
  q('.tasteName').classList.toggle('long',selected===5);
  q('.tasteNote').textContent=product.note;
  q('.tasteDesc').textContent=product.description;
  q('.tasteActions [data-product]').dataset.product=selected;
}

function chooseFlavor(idx){
  const next=(idx+products.length)%products.length;
  if(next===selected||pendingMain)return;
  selected=next;
  const list=q('.flavors'),maker=panel.dataset.view==='etiqueta';
  const picture=q('.labelPhoto')||q('.tastePhoto');
  const target=q('[data-flavor="'+selected+'"]');
  M.mark(list,target);
  const old=maker?[picture]:[picture.querySelector('.slide.active'),q('.tasteText'),q('.tasteActions')];
  if(!maker)q('.tasteActions [data-product]').dataset.product=selected;
  M.swap('taste',old,()=>{
    if(!list.isConnected)return;
    changeFlavor(next);
    M.veil(picture);
    if(maker){
      M.show(picture,0,'panel');
      M.show(q('.labelLogo'),M.ms('step'),'photo');
    }else{
      M.show(picture.querySelector('.slide.active'),0,'photo',M.ms('in')+135);
      M.veil(q('.tasteText'));M.show(q('.tasteText'),0,'panel');
      M.show(q('.tasteActions'),3*M.ms('step'));
      M.cascade(q('.tasteText'),['.tasteName','.tasteNote','.tasteDesc']);
    }
  });
}
function chooseFormat(f){
  if(chosen===f||pendingMain)return;
  const p=products[current],opt=formats[f];
  const button=q('[data-formato="'+f+'"]');
  const img=q('.fotoFicha img'),hint=q('.selection small'),actions=q('.accion');
  chosen=f;quantity=1;
  M.mark(q('.opciones'),button);
  actions.inert=true;
  M.swap('format',[img,hint,actions],()=>{
    if(!button.isConnected)return;
    q('#formatView').setAttribute('aria-labelledby','format-'+f);
    img.src=photo(full(current,f));img.alt=p.name+' · '+opt.label;
    hint.textContent=formatHint(opt);
    actions.querySelector('.cantidad').outerHTML=quantityBox(1,-1,p.name);
    actions.querySelector('[data-add] span').textContent=euro(opt.price);
    actions.inert=false;
    M.veil(img.parentElement);M.show(img,0,'photo',M.ms('in')+120);
    M.show(hint,M.ms('step'));M.show(actions,2*M.ms('step'));
  });
}
function formatHint(opt){
  return opt.units>1?`${euro(opt.unitPrice)} ${t('per unitat · Es ven en','por unidad · Se vende en')} ${opt.plural} de ${opt.units}.`:t('Preu per pot · IVA inclòs.','Precio por tarro · IVA incluido.');
}

function catalog(){
  open('coleccion',`<section class="shop tasting">
    <div class="tasteMain">
      ${flavorButtons()}
      <figure class="tastePhoto">${slides()}
        <button class="stepTaste prev" data-step="-1" aria-label="Sabor anterior">${icon('back')}</button>
        <button class="stepTaste next" data-step="1" aria-label="${t('Sabor següent','Sabor siguiente')}">${icon('next')}</button>
      </figure>
      <div class="tasteIntro" role="tabpanel" tabindex="0" id="tasteView">
        <h2 tabindex="-1" class="micro detalle" id="panelTitulo">${collectionName()} ${year}<span class="ordinal"></span></h2>
        <div class="tasteText" aria-live="polite" aria-atomic="true">
          <h3 class="tasteName"></h3><span class="tasteNote"></span>
          <p class="tasteDesc"></p>
        </div>
        <div class="tasteActions">
          <button class="primary" data-product="${selected}">${t('Formats i preus','Formatos y precios')} ${icon('next')}</button>
          <button class="under" data-panel="etiqueta">${tagIcon}${designName()}</button>
        </div>
      </div>
    </div>
    <div class="enlaces"><button data-panel="casa" class="under">${t('Comandes per a empreses','Pedidos para empresas')} ${icon('next')}</button><button data-panel="condiciones" class="under">${conditionsName()} ${icon('next')}</button></div>
  </section>`);
  changeFlavor(selected);
}

const measure=document.createElement('canvas').getContext('2d');

// Els colors i el logotip només viuen en aquesta pestanya.
const palette=[
  ['#f2dbaf','Pergamí','Pergamino'],['#ede8d9','Ivori','Marfil'],
  ['#173d30','Bosc','Bosque'],['#651d31','Garnatxa','Granate'],
  ['#20334d','Nit','Noche'],['#bd7651','Terracota','Terracota']
];
const fonts=[
  ['italic 400 100px "Times New Roman",serif','Cursiva','Cursiva'],
  ['400 100px Georgia,serif','Clàssica','Clásica'],
  ['600 100px Arial,sans-serif','Moderna','Moderna']
];
const defaultLabel={color:palette[0][0],font:0,frame:'double',size:100,logo:'',round:false};
const styleLabel={...defaultLabel};
let logoVersion=0,logoError='';
function colorLabel(){
  const {color}=styleLabel,label=q('.paperLabel');
  const [r,g,b]=color.match(/\w\w/g).map(hex=>{
    const v=parseInt(hex,16)/255;
    return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
  });
  const light=.2126*r+.7152*g+.0722*b>.18;
  label.style.setProperty('--stock',color);
  label.dataset.ink=color===defaultLabel.color?'classic':light?'dark':'ivory';
  inside.querySelectorAll('[data-stock]').forEach(btn=>btn.setAttribute('aria-pressed',String(color===btn.dataset.stock)));
  q('#paperColor').value=color;
  if(document.activeElement!==q('#paperHex'))q('#paperHex').value=color.slice(1).toUpperCase();
}
function renderLogo(){
  const img=q('.labelLogo');
  if(!img)return;
  const {logo,size}=styleLabel;
  const src=logo||photo('logo-mvs');
  if(img.getAttribute('src')!==src)img.src=src;
  img.alt=logo?t('El teu logotip','Tu logotipo'):'MVS';
  img.style.height=size*.295+'%';
  img.classList.toggle('original',!logo);
  img.classList.toggle('round',!!logo&&styleLabel.round);
  img.style.width=logo&&!styleLabel.round?Math.min(80,size*.75)+'%':'auto';
  q('.logoShape').hidden=!logo;
  q('#roundLogo').checked=styleLabel.round;
  img.hidden=!size;
  q('.logoPicker span').textContent=logo?t('Canvia el logo','Cambiar logo'):t('Puja el logo','Subir logo');
  q('[data-remove-logo]').hidden=!logo;
  q('#sizeLogo').value=size;
  q('#logoScale').textContent=size+' %';
  q('#logoError').textContent=logoError==='format'?t('Tria un PNG, JPG o WebP de fins a 5 MB.','Elige un PNG, JPG o WebP de hasta 5 MB.'):
    logoError==='invalid'?t('No s’ha pogut obrir la imatge. Prova’n una altra.','No se ha podido abrir la imagen. Prueba con otra.'):'';
}
function replaceLogo(src=''){
  ++logoVersion;
  if(styleLabel.logo)URL.revokeObjectURL(styleLabel.logo);
  styleLabel.logo=src;
  if(!src)styleLabel.round=false;
  logoError='';
  if(src&&!styleLabel.size)styleLabel.size=100;
  if(q('.paperLabel')){renderLogo();renderName()}
}
async function loadLogo(file){
  if(!file)return;
  const version=++logoVersion;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){
    logoError='format';renderLogo();return;
  }
  // Descarta el resultat si s'ha triat un altre fitxer mentre es llegia.
  const src=URL.createObjectURL(file);
  try{
    const img=new Image();
    img.src=src;
    await img.decode();
    if(version===logoVersion){replaceLogo(src);return}
  }catch{
    if(version===logoVersion){logoError='invalid';renderLogo()}
  }
  URL.revokeObjectURL(src);
}
function refreshDesign(){
  q('#nom').value=customName;
  q('#typeLabel').value=styleLabel.font;
  q('.paperLabel').dataset.frame=q('#borderLabel').value=styleLabel.frame;
  colorLabel();renderLogo();renderName();
}

function renderName(){
  const logoOnly=styleLabel.logo&&styleLabel.size&&!customName.trim();
  const name=customName.trim()||'MVS';
  const display=q('#labelName');
  display.hidden=!!logoOnly;
  measure.font=fonts[styleLabel.font][0];
  display.style.font=measure.font;
  display.style.lineHeight='1.06';
  const fit=measure.measureText(name).width/100;
  let lines=[name];
  if(fit>7){
    const words=name.split(/\s+/);
    const chars=Array.from(name);
    if(words.length>1){
      let best=Infinity;
      for(let j=1;j<words.length;j++){
        const pair=[words.slice(0,j).join(' '),words.slice(j).join(' ')];
        const width=Math.max(...pair.map(v=>measure.measureText(v).width));
        if(width<best){best=width;lines=pair}
      }
    }else{
      const k=Math.ceil(chars.length/2);
      lines=[chars.slice(0,k).join(''),chars.slice(k).join('')];
    }
  }
  display.textContent=logoOnly?'':lines.join('\n');
  const maxWidth=Math.max(...lines.map(v=>measure.measureText(v).width/100));
  display.style.fontSize=Math.min(lines.length===1?17:10,81/Math.max(1,maxWidth))+'cqw';
  q('[data-clearname]').disabled=!customName;
}

function designer(){
  const swatches=palette.map(([hex,ca,es])=>`<button type="button" class="swatch" style="--swatch:${hex}" data-stock="${hex}" aria-label="${t(ca,es)}" title="${t(ca,es)}"></button>`).join('');
  open('etiqueta',`<section class="shop maker">
    ${flavorButtons()}
    <div class="labelPhoto" role="tabpanel" tabindex="0" id="tasteView">
      ${slides()}
      <div class="paperLabel">
        <img class="labelLogo" alt="">
        <output for="nom" id="labelName" dir="auto"></output>
        <span class="labelFruit"></span>
        <small class="labelWeight"></small>
      </div>
    </div>
    <div class="makerText">
      <div class="makerTitle">
        <h2 tabindex="-1" id="panelTitulo">${t('La teva <em>etiqueta.</em>','Tu <em>etiqueta.</em>')}</h2>
        <button data-reset-label>${icon('restart')}${t('Restableix','Restablecer')}</button>
      </div>
      <label for="nom">${t('Nom de l’etiqueta','Nombre de la etiqueta')}</label>
      <div class="nameField"><input id="nom" maxlength="30" placeholder="${t('Ex. Mas de la Vila','Ej. Mas de la Vila')}" autocomplete="off" spellcheck="false" aria-describedby="labelHint">
      <button type="button" data-clearname aria-label="${t('Esborra el nom','Borrar el nombre')}">${icon('close')}</button></div>
      <div class="labelPair logoRow">
        <div class="logoUpload">
          <label class="logoPicker">
            <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 16V3M7 8l5-5 5 5M3 15v5h18v-5"/></svg>
            <span></span><input id="logoFile" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="logoHint logoError">
          </label>
          <button data-remove-logo hidden aria-label="${t('Treu el logotip','Quitar el logotipo')}" title="${t('Treu el logotip','Quitar el logotipo')}">${icon('close')}</button>
        </div>
        <div class="scaleField"><label for="sizeLogo">${t('Mida del logo','Tamaño del logo')} <output id="logoScale" for="sizeLogo"></output></label>
          <input id="sizeLogo" type="range" min="0" max="130" step="5">
        </div>
      </div>
      <div class="logoOptions"><small id="logoHint">PNG, JPG, WebP · ${t('Fins a 5 MB','Hasta 5 MB')}</small>
        <label class="logoShape" hidden><input type="checkbox" id="roundLogo"> ${t('Logo rodó','Logo circular')}</label>
      </div>
      <small id="logoError" role="alert"></small>
      <div class="colors" role="group" aria-labelledby="colorTitle">
        <span id="colorTitle">${t('Color de fons','Color de fondo')}</span>
        <div class="colorLine">${swatches}
          <div class="customInk">
            <input id="paperColor" type="color" aria-label="${t('Tria un color personalitzat','Elige un color personalizado')}" title="${t('Més colors','Más colores')}">
            <span>#</span><input id="paperHex" maxlength="7" autocomplete="off" spellcheck="false" aria-label="Color hexadecimal" placeholder="F2DBAF">
          </div>
        </div>
      </div>
      <div class="labelPair">
        <div><label for="typeLabel">${t('Tipografia','Tipografía')}</label>
          <select id="typeLabel">${fonts.map(([,ca,es],i)=>`<option value="${i}">${t(ca,es)}</option>`).join('')}</select>
        </div>
        <div><label for="borderLabel">${t('Marc','Marco')}</label>
          <select id="borderLabel"><option value="double">Doble</option><option value="single">Simple</option><option value="none">${t('Sense marc','Sin marco')}</option></select>
        </div>
      </div>
      <small id="labelHint">${t('Vista prèvia fictícia. El disseny només es conserva aquí fins que recarreguis la pàgina. No s’envia cap comanda.','Vista previa ficticia. El diseño solo se conserva aquí hasta que recargues la página. No se envía ningún pedido.')}</small>
    </div>
  </section>`,{back:{id:fromLabel,name:t('Torna','Volver')}});
  changeFlavor(selected);
  refreshDesign();
}
function quantityBox(n,pos,label){
  return `<div class="cantidad"><button aria-label="${t('Treu una unitat','Quitar una unidad')} · ${label}" data-delta="-1" data-pos="${pos}" ${n<=1?'disabled':''}>−</button><span aria-live="polite">${n}</span><button aria-label="${t('Afegeix una unitat','Añadir una unidad')} · ${label}" data-delta="1" data-pos="${pos}" ${n>=999?'disabled':''}>+</button></div>`
}
function product(i,f='tarro',n=1,keep=false,focus){
  current=selected=i;chosen=f;quantity=n;
  const p=products[i],opt=formats[f];
  const options=p.formats.map(k=>`<button class="formato" data-formato="${k}" id="format-${k}" role="tab" aria-controls="formatView" aria-selected="${k===f}" tabindex="${k===f?0:-1}">
    ${pic(fmt(i,k),'')}<span>${formats[k].label}</span><b>${euro(formats[k].price)}</b></button>`).join('');
  const hint=formatHint(opt);
  const expanded=keep&&q('.ingredientes')?.open;
  panel.style.setProperty('--tono',fruits[i].shade);
  panel.style.setProperty('--tinta',fruits[i].tint);
  open('ficha',`<article class="product">
    <div class="fotoFicha" id="formatView" role="tabpanel" aria-labelledby="format-${f}">${pic(full(i,f),p.name+' · '+opt.label)}<button class="under" data-panel="etiqueta">${tagIcon}${designName()}</button></div>
    <div class="selection">
      <span class="micro detalle">${p.note}</span>
      <h2 id="panelTitulo" tabindex="-1">${p.name}</h2><p>${p.description}</p>
      <details class="ingredientes" ${expanded?'open':''}><summary>${t('Ingredients','Ingredientes')}</summary>
        <p>${t('Fruita','Fruta')} · ${p.fruit}. ${Llengua.data.ingredientsNote}</p>
      </details>
      <h3 class="micro">${t('Format','Formato')}</h3><div class="opciones" role="tablist" aria-label="${t('Format','Formato')}" aria-orientation="vertical">${options}<i class="rail" aria-hidden="true"></i></div>
      <small>${hint}</small>
      <div class="accion">${quantityBox(n,-1,p.name)}
        <button class="primary" data-add>${t('Afegeix a la cistella','Añadir a la cesta')} <span>${euro(opt.price*n)}</span></button></div>
    </div>
    </article>`,{back:{id:'coleccion',name:t('Els 6 sabors','Los 6 sabores')},keep,focus})
}
function add(){
  const prev=items.find(r=>r.i===current&&r.f===chosen);
  if(prev&&prev.n+quantity>999){
    q('.selection small').textContent=t('Fins a 999 unitats per referència.','Máximo de 999 unidades por referencia.');return
  }
  if(prev)prev.n+=quantity;
  else items.push({i:current,f:chosen,n:quantity});
  sync();bagCount();goView('cesta',()=>basket())
}
const subtotal=()=>items.reduce((v,r)=>v+r.n*formats[r.f].price,0);
const transport=()=>delivery==='recogida'||subtotal()>=shipping.freeFrom?0:shipping.cost;
const total=()=>subtotal()+transport();

function emptyCart(){
  return `<div class="vacia">
    <div class="emptyArt" aria-hidden="true">
      <svg class="emptyBag" viewBox="0 0 120 112" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
        <g class="bagDrawing">
          <path pathLength="1" d="M25 38Q25 35 28 35H92Q95 35 95 38L100 92Q100.4 97 95 97H25Q19.6 97 20 92Z"/>
          <path pathLength="1" d="M42 43V30a18 18 0 0 1 36 0v13"/>
          <path pathLength="1" stroke-opacity=".62" d="M39 43h6m30 0h6M26 92l6-8-4-40m66 48-6-8 4-40"/>
          <g class="bagBerry">
            <path pathLength="1" d="M59 60C49 56 46 63 50 71c3 6 8 11 11 11 4 0 13-13 12-19-1-5-7-6-12-3M60 60Q55 61 53 53q6 0 7 6m1 1q2-9 10-10-2 8-10 10M55 66l.4 1m10-1-.4 1M60 72l.4 1"/>
          </g>
        </g>
      </svg>
    </div>
    <div role="status" aria-live="polite" aria-atomic="true">
      <h2 tabindex="-1" id="panelTitulo">${t('La cistella és <em>buida.</em>','Tu cesta está <em>vacía.</em>')}</h2>
      <p>${t('Descobreix els sis sabors i tria el primer pot.','Descubre los seis sabores y elige tu primer tarro.')}</p>
    </div>
    <button class="primary" data-panel="coleccion">${t('Continua explorant','Seguir explorando')} ${icon('next')}</button>
    ${demo()}
  </div>`;
}

function basket(keep=false,focus){
  const pickup=delivery==='recogida';
  const rows=items.map(({i,f,n},j)=>{
    let p=products[i],opt=formats[f];
    return `<li class="linea">
      ${pic(fmt(i,f),p.name)}
      <div><h3>${p.name}</h3><p>${opt.label}</p>
      <div class="lineActions">${quantityBox(n,j,p.name)}<button class="quita" data-remove="${j}" aria-label="${t('Treu','Quitar')} ${p.name} · ${opt.label}">${t('Treu','Quitar')}</button></div></div>
      <b>${euro(opt.price*n)}</b></li>`
  }).join('');
  const description=pickup?contact.address+' · '+contact.hours:shipping.area+'. '+shipping.delivery;
  open('cesta',`<section class="shop cartContent">
    ${rows?`<div class="cartTitle"><div class="micro detalle">${t('Simulació','Simulación')}</div>
    <h2 id="panelTitulo" tabindex="-1">${t('La teva <em>cistella.</em>','Tu <em>cesta.</em>')}</h2>
    ${demo()}</div>
    <div class="pedido">
      <div><ul class="lineas">${rows}</ul>
        <button data-panel="coleccion" class="under">${t('Afegeix un altre sabor','Añadir otro sabor')} ${icon('next')}</button>
      </div>
      <section class="resumen">
        <h3>${t('Lliurament','Entrega')}</h3>
        <label><input type="radio" name="entrega" value="envio" ${!pickup?'checked':''}> ${t('Enviament a domicili','Envío a domicilio')}</label>
        <label><input type="radio" name="entrega" value="recogida" ${pickup?'checked':''}> ${contact.pickup}</label>
        <p>${description}</p>
        <dl><div><dt>${t('Productes','Productos')}</dt><dd>${euro(subtotal())}</dd></div>
          <div><dt>${pickup?t('Recollida','Recogida'):t('Enviament','Envío')}</dt><dd>${transport()?euro(transport()):t('Gratuït','Gratis')}</dd></div>
          <div><dt>Total <small>${t('IVA inclòs','IVA incluido')}</small></dt><dd>${euro(total())}</dd></div></dl>
        ${transport()?`<p>${t('Enviament gratuït a partir de','Envío gratis a partir de')} ${euro(shipping.freeFrom)} ${t('en productes.','en productos.')}</p>`:''}
        <button type="button" class="primary" data-checkout aria-haspopup="dialog" aria-controls="albara">${t('Tramitar comanda','Tramitar pedido')} ${icon('next')}</button>
        <button type="button" class="quita" data-panel="condiciones">${conditionsName()}</button>
      </section></div>`:emptyCart()}
    </section>`,{keep,focus})
}
function checkout(trigger){
  if(!items.length||pendingMain||panel.dataset.view!=='cesta')return;
  if(q('.lineas[inert]')){
    M.cancel('remove');
    basket(true,'[data-checkout]');
    trigger=q('[data-checkout]');
  }
  const units=t({tarro:'Pot',cocina:'Pot',terrina:'Caixa',medida:'Lot'},
                {tarro:'Tarro',cocina:'Tarro',terrina:'Caja',medida:'Lote'});
  Albara.open({
    trigger,logo:photo('logo-mvs'),icon,warning,euro,
    lines:items.map(({i,f,n})=>({
      name:jamName(products[i]),format:formats[f].label,unit:units[f],quantity:n,price:formats[f].price
    })),
    cost:transport(),pickup:delivery==='recogida',amount:total(),
    complete(){
      items=[];delivery='envio';sync();bagCount();
      basket();
      q('.vacia').classList.add('afterOrder');
    },
    leave(toCatalog,reduced){
      if(toCatalog){
        if(!reduced)return goView('coleccion',catalog);
        catalog();
      }else q('.vacia .primary')?.focus({preventScroll:true});
      if(reduced)M.play(vista(),[{opacity:0},{opacity:1}],M.ms('fade'));
      else M.enter(vista(),false);
    }
  });
}

function house(){
  open('casa',`<section class="shop casa">
    <div class="origen"><div><span class="micro detalle">Melmelades Vila-Seca</span>
      <h2 id="panelTitulo" tabindex="-1">${t('Qui <em>som.</em>','Quiénes <em>somos.</em>')}</h2>
      <p>${Llengua.data.about}</p>
      <p>${t('A casa ens agrada la maduixa amb pa calent, la figa amb formatge curat i l’albercoc amb una bona cullerada de mató.','En casa nos gusta la fresa con pan caliente, el higo con queso curado y el albaricoque con una buena cucharada de requesón.')}</p>
      <button class="under" data-panel="coleccion">${t('Descobreix els sis sabors','Descubre los seis sabores')} ${icon('next')}</button>
    </div>${pic('p11',t('Pot de melmelada de fruites del bosc de MVS','Tarro de mermelada de frutos del bosque de MVS'))}</div>
    ${disclaimer()}
    <div class="origen empresas">${pic('c69',t('Terrina individual de melmelada d’albercoc','Tarrina individual de mermelada de albaricoque'))}
      <div><span class="micro detalle">${t('Botigues i hostaleria','Tiendas y hostelería')}</span>
        <h3>${t('La teva pròpia etiqueta.','Tu propia etiqueta.')}</h3>
        <p>${t('Del bufet d’esmorzar a la cuina d’un restaurant, cada ús té el seu format. Tenim terrines individuals de 20 g, pots de vidre de 250 g i pots d’un quilo. També podem adaptar la recepta i preparar les etiquetes amb la teva marca.','Del bufé de desayuno a la cocina de un restaurante, cada uso tiene su formato. Tenemos tarrinas individuales de 20 g, tarros de vidrio de 250 g y tarros de un kilo. También podemos adaptar la receta y preparar las etiquetas con tu marca.')}</p>
        <p>${t('Tria una fruita i escriu un nom per veure com quedaria al pot.','Elige una fruta y escribe un nombre para ver cómo quedaría en el tarro.')}</p>
        <button data-panel="etiqueta" class="under">${tagIcon}${designName()}</button>
      </div>
    </div>
    <details class="process"><summary>${t('De l’obrador a la taula','Del obrador a la mesa')}</summary>
      <ol class="passos">
        <li><h4>${t('Selecció','Selección')}</h4>${t('Comprem les melmelades a petits productors de Catalunya. Quan les rebem, en comprovem la qualitat i les condicions de conservació.','Compramos las mermeladas a pequeños productores de Cataluña. Cuando las recibimos, comprobamos su calidad y las condiciones de conservación.')}</li>
        <li><h4>${t('Envasament','Envasado')}</h4>${t('Ajustem la recepta quan cal, triem el format i hi posem l’etiqueta de MVS o la del client. Revisem cada lot abans de preparar la comanda.','Ajustamos la receta cuando es necesario, elegimos el formato y colocamos la etiqueta de MVS o la del cliente. Revisamos cada lote antes de preparar el pedido.')}</li>
        <li><h4>${t('Distribució','Distribución')}</h4>${t('Preparem les caixes per a particulars, botigues, escoles, hotels i restaurants. Les repartim a domicili o les pots recollir a Vila-seca.','Preparamos cajas para particulares, tiendas, colegios, hoteles y restaurantes. Las repartimos a domicilio o puedes recogerlas en Vila-seca.')}</li>
      </ol>
    </details>
    <div class="origen contacto">
    <div><span class="micro detalle">Vila-seca · El Tarragonès</span><h3>${t('Contacte','Contacto')}</h3>
      <p>${contact.email}<br>${contact.phone}</p>
      <p>${contact.pickup}<br>${contact.hours}<br>${contact.address}</p>
      <button class="under" data-panel="condiciones">${conditionsName()} ${icon('next')}</button>
    </div>${pic('logo-mvs',t('Logotip de Melmelades Vila-Seca','Logotipo de Melmelades Vila-Seca'),'segell')}</div></section>`)
}
function conditions(){
  const sections=[
    [t('Tarifa i formats','Tarifa y formatos'),terms.tariff+' '+terms.minimum],
    [t('Comandes','Pedidos'),terms.order],[t('Pressupostos','Presupuestos'),terms.quote],
    [t('Pagament','Pago'),terms.payment],
    [t('Lliurament','Entrega'),shipping.area+'. '+shipping.delivery+t(' Enviament per ',' Envío por ')+euro(shipping.cost)+t(', gratuït a partir de ',', gratuito a partir de ')+euro(shipping.freeFrom)+t(' en productes. ',' en productos. ')+contact.pickup+t(' a ',' en ')+contact.address+'.'],
    [t('Incidències','Incidencias'),terms.incidents],[t('Devolucions','Devoluciones'),terms.returns],
    [t('Privacitat','Privacidad'),terms.privacy]];
  open('condiciones',`<section class="shop terms"><h2 tabindex="-1" id="panelTitulo">${t('Condicions','Condiciones')} <em>de compra.</em></h2>
    ${demo()}${sections.map(([title,text])=>'<h3>'+title+'</h3><p>'+text+'</p>').join('')}</section>`,{back:{id:previous,name:t('Torna','Volver')}})
}
function menu(){
  open('menu',`<nav class="shop mobileNav" aria-label="${t('Navegació','Navegación')}">
    <h2 tabindex="-1" id="panelTitulo" class="micro">Melmelades Vila-Seca</h2>
    <button data-home>${t('Història','Historia')}</button><button data-panel="coleccion">${collectionName()}</button><button data-panel="casa">${t('Qui som','Quiénes somos')}</button><button data-panel="etiqueta">${designName()}</button><button data-panel="cesta">${basketName()} (${count()})</button>
    </nav>`)
}
// Decodificació local de les fotos quan el navegador no està ocupat.
function prepareCatalog(){
  if(document.hidden||panel.open||scrollY||navigator.connection?.saveData)return;
  for(const item of products){
    const img=new Image();
    img.decoding='async';img.src=photo(item.images.hero);
    img.decode().catch(()=>{});
  }
}
if('requestIdleCallback' in window)requestIdleCallback(prepareCatalog,{timeout:1600});
else setTimeout(prepareCatalog,800);
const views={menu,casa:house,coleccion:catalog,cesta:basket,condiciones:conditions,etiqueta:designer,ficha:()=>product(current,chosen,quantity,true)};
document.addEventListener('mvs:idioma',()=>{
  ({products,formats,contact,shipping,terms}=Llengua.data);
  updateStory();bagCount();
  if(!panel.open){
    M.align();M.play(story,[{opacity:.68},{opacity:1}],M.ms('in'));return
  }
  M.cancel('taste');M.cancel('format');
  if(pendingMain){M.align();return}
  refreshing=true;
  const scroll=panel.scrollTop,expanded=q('.process')?.open;
  views[panel.dataset.view]?.();
  queueMicrotask(()=>{refreshing=false;M.align()});
  if(expanded&&q('.process'))q('.process').open=true;
  panel.scrollTop=scroll;
  q('dialog [data-lang="'+Llengua.code+'"]')?.focus({preventScroll:true});
});
document.addEventListener('click',e=>{
  if(e.target.closest('#albara'))return;
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if(d.main){
    if(d.main==='historia'){
      if(panel.open)return exitPanel(true,true);
      window.irEscena(0);return;
    }
    return goView(d.main,views[d.main],true);
  }
  if(d.lang)return Llengua.change(d.lang);
  if(d.panel){
    if(d.panel==='condiciones')previous=panel.dataset.view;
    if(d.panel==='etiqueta')fromLabel=panel.dataset.view;
    return goView(d.panel,views[d.panel]);
  }
  if(d.dismiss!==undefined)return exitPanel();
  if(d.home!==undefined)return exitPanel(true);
  if(d.flavor!==undefined)return chooseFlavor(+d.flavor);
  if(d.step)return chooseFlavor(selected+Number(d.step));

  if(d.stock){styleLabel.color=d.stock;colorLabel();return}
  if(d.removeLogo!==undefined){replaceLogo();q('#logoFile').focus({preventScroll:true});return}
  if(d.resetLabel!==undefined){
    customName='';replaceLogo();
    Object.assign(styleLabel,defaultLabel);
    refreshDesign();return
  }
  if(d.clearname!==undefined){customName=q('#nom').value='';renderName();q('#nom').focus();return}
  if(d.product!==undefined)return goView('ficha',()=>product(+d.product));
  if(d.taste!==undefined){selected=+d.taste;return goView('coleccion',catalog)}
  if(d.formato)return chooseFormat(d.formato);
  if(d.add!==undefined)return add();
  if(d.delta){
    const sel='[data-pos="'+d.pos+'"][data-delta="'+d.delta+'"]:enabled';
    if(+d.pos===-1)product(current,chosen,Math.min(999,Math.max(1,quantity+Number(d.delta))),true,sel);
    else{
      let row=items[+d.pos];row.n=Math.min(999,Math.max(1,row.n+Number(d.delta)));
      sync();basket(true,sel);
    }
  }
  if(d.remove!==undefined){
    const row=btn.closest('.linea');
    items.splice(+d.remove,1);sync();bagCount();
    if(!items.length)return goView('cesta',()=>basket());
    row.parentElement.inert=true;
    M.swap('remove',[row],()=>{if(panel.open&&panel.dataset.view==='cesta'&&!pendingMain)basket(true,'[data-remove="'+Math.min(+d.remove,items.length-1)+'"]')});
    return;
  }
  if(d.checkout!==undefined)return checkout(btn);
});
panel.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')||!q('.flavors')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();chooseFlavor(selected+(e.key==='ArrowRight'?1:-1));
    if(e.target.closest('.flavors'))q('[data-flavor="'+selected+'"]').focus({preventScroll:true})
  }
});
let startTouch=null;
panel.addEventListener('touchstart',e=>{
  startTouch=e.target.closest('.tastePhoto,.labelPhoto')&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
panel.addEventListener('touchend',e=>{
  if(!startTouch)return;
  const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)chooseFlavor(selected+(dx<0?1:-1));
  startTouch=null;
},{passive:true});
panel.addEventListener('input',e=>{

  const target=e.target;
  if(target.id==='sizeLogo'){styleLabel.size=Number(target.value);renderLogo();renderName()}
  if(target.id==='paperColor'){styleLabel.color=target.value;colorLabel()}
  if(target.id==='paperHex'){
    const hex=target.value.trim().replace(/^#/,'');
    if(/^[0-9a-f]{6}$/i.test(hex)){styleLabel.color='#'+hex.toLowerCase();colorLabel()}
  }
  if(e.target.id==='nom'){customName=e.target.value;renderName()}
});
panel.addEventListener('change',e=>{

  const target=e.target;
  if(target.id==='logoFile'){const file=target.files[0];target.value='';loadLogo(file)}
  if(target.id==='roundLogo'){styleLabel.round=target.checked;renderLogo()}
  if(target.id==='borderLabel')q('.paperLabel').dataset.frame=styleLabel.frame=target.value;
  if(target.id==='typeLabel'){styleLabel.font=Number(target.value);renderName()}
  if(target.id==='paperHex')target.value=styleLabel.color.slice(1).toUpperCase();
  if(e.target.name==='entrega'){delivery=e.target.value;basket(true,'input[name=entrega]:checked')}
});
panel.addEventListener('click',e=>{if(e.target===panel)exitPanel()});
panel.addEventListener('cancel',e=>{e.preventDefault();exitPanel()});
panel.addEventListener('close',()=>{if(!panel.open&&active!=='historia'){M.cancel('view');resetNav()}});
})();
