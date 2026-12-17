
// Movimiento compartido por la navegación, el catálogo y la cesta.
window.Moviment=(()=>{
  'use strict';
  const pointer=matchMedia('(hover:hover) and (pointer:fine)');
  const root=getComputedStyle(document.documentElement);
  const css=k=>root.getPropertyValue('--mvs-'+k).trim();
  const ms=k=>parseFloat(css(k))*(css(k).endsWith('ms')?1:1000);
  const pending=new Map(),layers=new WeakMap();
  const all=(host,selector)=>[...host.querySelectorAll(selector)];
  const listTabs=list=>all(list,':scope > [role=tab]').filter(tab=>tab.getClientRects().length);
  function play(el,frames,duration,delay=0,easing=css('ease'),group='content'){
    if(!el||!el.animate)return null;
    let parts=layers.get(el);
    if(!parts)layers.set(el,parts=new Map());
    parts.get(group)?.cancel();
    const a=el.animate(frames,{duration,delay,easing,fill:'backwards'});
    parts.set(group,a);
    const clear=()=>{if(parts.get(group)===a)parts.delete(group)};
    a.finished.then(clear,clear);
    return a;
  }

  // Un único velo por superficie. Se funde su opacidad sin cambiar el radio.
  const veils=new WeakMap();
  function veil(host,leaving=false){
    if(!host)return;
    let layer=veils.get(host);
    if(!layer){
      layer=document.createElement('i');
      layer.className='focusVeil';
      layer.setAttribute('aria-hidden','true');
      veils.set(host,layer);host.append(layer);
    }
    const a=play(layer,leaving?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],
      ms(leaving?'out':'in'),0,css(leaving?'leave':'ease'));
    const clear=()=>{veils.delete(host);layer.remove()};
    if(a)a.finished.then(clear,()=>{if(!host.isConnected)clear()});
    else clear();
  }
  function show(el,delay=0,kind='part',duration=ms('in')){
    if(!el)return;
    const styles={
      part:{transform:'translateY(9px)'},
      panel:{transform:'translateY(12px) scale(.988)'},
      photo:{transform:'scale(1.045)'},
      bag:{transform:'scale(.9)'},
      row:{transform:'translateY(6px) scale(.99)'}
    };
    const from=styles[kind];
    return play(el,[{opacity:0,...from},{opacity:1,transform:'none'}],duration,delay);
  }
  // Una única salida por zona. Los clics intermedios solo sustituyen el destino.
  function swap(key,nodes,commit){
    const job=pending.get(key);
    if(job){job.commit=commit;return}
    const current={commit,animations:[]};
    pending.set(key,current);
    if(key==='view')veil(nodes[0]?.closest('.vista'),true);
    if(key==='taste'||key==='format'){
      veil(nodes[0]?.closest('.tastePhoto,.labelPhoto,.fotoFicha'),true);
      if(key==='taste')veil(nodes[1],true);
    }
    for(const node of nodes.filter(Boolean)){
      const style=getComputedStyle(node);
      const from={opacity:style.opacity},to={opacity:0};
      from.transform=style.transform;
      to.transform='translateY(-11px) scale(.98)';
      const a=play(node,[from,to],ms('out'),0,css('leave'));
      if(a)current.animations.push(a);
    }
    Promise.allSettled(current.animations.map(a=>a.finished)).then(()=>{
      if(pending.get(key)!==current)return;
      const backdrop=key==='view'||key==='taste'?document.getElementById('interior'):null;
      const before=backdrop&&getComputedStyle(backdrop).backgroundImage;
      pending.delete(key);current.commit();
      if(backdrop&&backdrop.closest('dialog[open]')&&before!==getComputedStyle(backdrop).backgroundImage){
        backdrop.querySelector('.oldTone')?.remove();
        const bg=document.createElement('i');
        bg.className='oldTone';bg.style.backgroundImage=before;bg.setAttribute('aria-hidden','true');
        backdrop.append(bg);
        const a=play(bg,[{opacity:1},{opacity:0}],ms('in'));
        if(a)a.finished.then(()=>bg.remove(),()=>bg.remove());else bg.remove();
      }
    });
  }
  function cancel(key){
    const job=pending.get(key);
    if(job){pending.delete(key);job.animations.forEach(a=>a.cancel())}
  }
  function cascade(host,groups,delay=0,step=ms('step')){
    groups.forEach((selectors,i)=>{
      for(const el of all(host,selectors)){
        const photo=el.matches('img,.labelPhoto,.tastePhoto,.fotoFicha,.photoWrap');
        show(el,delay+i*step,photo?'photo':'part');
      }
    });
  }
  function enter(view,first){
    const body=view.firstElementChild;
    const lead=first?70:0;
    show(body,lead,'panel');
    veil(view);
    if(body.querySelector('.vacia')){
      const step=ms('bag-step');
      show(body.querySelector('.emptyArt'),lead,'bag',ms('in')+70);
      cascade(body,['.vacia h2','.vacia p','.vacia button,.demo'],lead+step,step);
      return;
    }
    cascade(body,[
      '#panelTitulo,.selection>.detalle,.tasteName,.makerTitle button,.casa .detalle,.cartTitle .detalle',
      '.tastePhoto,.labelPhoto,.fotoFicha,.linea img,.origen>img,.selection>p,.cartTitle .demo,.tasteNote,.makerText>label,.nameField,.mobileNav button:nth-of-type(1),.terms .demo',
      '.tasteDesc,.origen>div>p,.selection details,.selection>h3,.opciones,.lineas,.resumen,.makerText>.labelPair,.logoOptions,.colors,.terms h3,.mobileNav button:nth-of-type(2),.mobileNav button:nth-of-type(3)',
      '.tasteActions,.enlaces,.flavors,.origen button,.accion,.selection>small,.pedido .under,.mobileNav button:nth-of-type(n+4),.terms p,#labelHint,.projecte'
    ],lead);
  }
  // El indicador parte de su posición visible, incluso a mitad de otro cambio.
  function mark(list,tab,animate=true,scroll=true){
    if(!list||!tab)return;
    const rail=list.querySelector(':scope > .rail');
    for(const btn of list.querySelectorAll(':scope > [role=tab]')){
      const on=btn===tab;
      btn.setAttribute('aria-selected',on?'true':'false');btn.tabIndex=on?0:-1;
      const label=btn.querySelector(':scope > span:not(.fruitCrop,.bagCount)');
      if(label)label.dataset.ink=label.textContent;
    }
    if(!rail||!tab.getClientRects().length)return;
    const vertical=list.getAttribute('aria-orientation')==='vertical';
    const pad=list.classList.contains('flavors')?9:0;
    const x=tab.offsetLeft+pad,y=tab.offsetTop;
    const wid=tab.offsetWidth-2*pad,h=tab.offsetHeight;
    const dest=vertical?`translate3d(${x}px,${y+4}px,0) scaleY(${(h-8)/100})`
      :`translate3d(${x}px,${y+h-3}px,0) scaleX(${wid/100})`;
    const from=rail.style.transform&&getComputedStyle(rail).transform;
    rail.style.transform=dest;
    rail.style.visibility='visible';
    if(animate&&from&&from!=='none'){
      play(rail,[{transform:from},{transform:dest}],ms('slide'),0,css('spring'),'line');
      play(rail,[{opacity:.68},{opacity:1}],ms('in'),0,css('ease'),'light');
    }else{
      layers.get(rail)?.get('line')?.cancel();
      if(animate)play(rail,[{opacity:0},{opacity:1}],ms('fade'),0,css('ease'),'light');
    }
    if(scroll&&!vertical&&list.scrollWidth>list.clientWidth+1){
      const left=tab.offsetLeft,visible=list.scrollLeft;
      if(left<visible+4||left+tab.offsetWidth>visible+list.clientWidth-4||list.matches(':focus-within')){
        list.scrollTo({left:left+(tab.offsetWidth-list.clientWidth)/2,behavior:!animate?'instant':'smooth'});
      }
    }
  }
  const realign=list=>mark(list,list.querySelector('[aria-selected=true]'),false,true);
  const observer=window.ResizeObserver?new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.isConnected&&target.clientWidth){
      const rail=target.querySelector('.rail');
      if(!rail||!layers.get(rail)?.has('line'))realign(target);
    }
  }):null;
  const watched=new Set();
  function watch(){
    const lists=all(document,'[role=tablist]');
    for(const list of watched)if(!list.isConnected){observer?.unobserve(list);watched.delete(list)}
    for(const list of lists){
      if(!watched.has(list)){watched.add(list);observer?.observe(list)}
    }
  }
  function align(){watch();for(const list of watched)realign(list)}
  document.addEventListener('keydown',e=>{
    const tab=e.target.closest?.('[role=tab]');
    if(!tab||e.altKey||e.ctrlKey||e.metaKey)return;
    const list=tab.closest('[role=tablist]'),tabs=listTabs(list);
    const vertical=list.getAttribute('aria-orientation')==='vertical';
    const keys=vertical&&['ArrowUp','ArrowDown'].includes(e.key)?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
    if(![...keys,'Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const i=e.key==='Home'?0:e.key==='End'?tabs.length-1:
      (tabs.indexOf(tab)+(e.key===keys[0]?-1:1)+tabs.length)%tabs.length;
    const next=tabs[i];
    next.focus({preventScroll:true});next.click();
    if(vertical)next.scrollIntoView({block:'nearest',behavior:'smooth'});
  },true);
  let hover=null,raf=0,dx=0,dy=0;
  function reset(){
    if(hover)hover.style.removeProperty('transform');
    hover=null;
  }
  document.addEventListener('pointermove',e=>{
    if(!pointer.matches||e.pointerType!=='mouse')return;
    const tab=e.target.closest('[role=tab]');
    const face=tab?.querySelector(':scope > span:not(.fruitCrop,.bagCount)');
    if(hover!==face)reset();
    if(!face)return;
    hover=face;
    const rect=tab.getBoundingClientRect();
    dx=((e.clientX-rect.left)/rect.width-.5)*5;
    dy=((e.clientY-rect.top)/rect.height-.5)*3;
    if(!raf)raf=requestAnimationFrame(()=>{
      if(hover)hover.style.transform=`translate3d(${dx}px,${dy}px,0)`;
      raf=0;
    });
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(hover&&(!(e.relatedTarget instanceof Node)||!hover.parentNode?.contains(e.relatedTarget)))reset()});
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest('button:not(:disabled),summary');
    if(!el||e.button!==0)return;
    if(el.closest('#albara')&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    play(el,[{transform:'scale(1)',composite:'add'},{transform:'scale(.97)',offset:.38,composite:'add'},{transform:'scale(1)',composite:'add'}],ms('touch')+75,0,css('ease'),'press');
  },{passive:true});
  window.addEventListener('resize',align);
  document.addEventListener('click',e=>{
    const summary=e.target.closest('summary');
    if(!summary)return;
    e.preventDefault();
    const details=summary.parentNode,part=summary.nextElementSibling;
    if(!details.open){
      details.open=true;
      show(part,0,'panel',ms('in')+140);
      cascade(part,['li:nth-child(1)','li:nth-child(2)','li:nth-child(3)']);
    }else{
      swap(details,[part],()=>{details.open=false});
    }
  });
  return {watch,veil,enter,show,swap,mark,align,cancel,cascade,play,ms,css};
})();
