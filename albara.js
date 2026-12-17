window.Albara=(()=>{
  'use strict';
  const {t}=Llengua, motion=window.Moviment;
  const dialog=document.getElementById('albara');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let sequence=0;
  const invalid={
    albClient:()=>t('Escriu el nom d’una empresa o d’un client fictici.','Escribe el nombre de una empresa o un cliente ficticio.'),
    albId:()=>t('Utilitza un codi inventat com SIM-1234.','Usa un código inventado como SIM-1234.'),
    albAddress:()=>t('Indica el carrer i un codi postal de cinc xifres.','Indica la calle y un código postal de cinco cifras.'),
    albReceiver:()=>t('Escriu el nom de qui rep la comanda.','Escribe el nombre de quien recibe el pedido.'),
    albTel:()=>t('Escriu 9 xifres. Pots afegir el prefix +34.','Escribe 9 cifras. Puedes añadir el prefijo +34.')
  };
  function errorFor(input){
    const value=input.value.trim(),id=input.id;
    if(!value)return invalid[id]();
    if(id==='albId'&&!/^SIM-\d{4,6}$/i.test(value))return invalid[id]();
    if(id==='albAddress'){
      const cp=value.match(/\b(\d{5})\b/);
      if(!cp||!/\p{L}/u.test(value))return invalid[id]();
      const province=Number(cp[1].slice(0,2));
      if(province<1||province>50||[7,35,38].includes(province))
        return t('Fes servir un codi postal de l’Espanya peninsular.','Usa un código postal de España peninsular.');
    }
    if(id==='albTel'&&!/^(?:(?:\+|00)34)?[6789]\d{8}$/.test(value.replace(/[\s.-]/g,'')))return invalid[id]();
    if(id==='albReceiver'||id==='albClient'){
      // El full no té cap camp de correu. Si se n'inclou un al costat del nom, en comprovem el format.
      const words=value.split(/\s+/);
      const email=words.filter(w=>w.includes('@'));
      if(email.some(w=>!/^<?[^\s<>@]+@[^\s<>@.]+(?:\.[^\s<>@.]+)+>?$/.test(w)))
        return t('Revisa el correu o escriu només el nom.','Revisa el correo o escribe solo el nombre.');
      if(!words.some(w=>!w.includes('@')&&/\p{L}/u.test(w)))return invalid[id]();
    }
    return '';
  }
  function field(id,title,example,opts={}){
    const hint=opts.hint?`<small id="${id}Hint">${opts.hint}</small>`:'';
    const extra=opts.hint?` ${id}Hint`:'';
    return `<div class="albField ${opts.wide?'albWide':''}">
      <label for="${id}">${title}</label>
      <input id="${id}" type="${id==='albTel'?'tel':'text'}" maxlength="${opts.limit||90}"
        placeholder="${example}" autocomplete="off" ${opts.fixed?'readonly':opts.optional?'':'required'}
        aria-invalid="false" aria-describedby="albHelp${extra} ${id}Error">
      ${hint}<small id="${id}Error" class="albError" aria-live="polite"></small>
    </div>`;
  }
  function products({lines,euro,amount,cost,pickup}){
    const headers=['Núm.',t('Producte / descripció','Producto / descripción'),t('Unitat','Unidad'),
      t('Quantitat demanada','Cantidad pedida'),t('Quantitat lliurada','Cantidad entregada'),
      t('Diferència','Diferencia'),t('Observacions','Observaciones')];
    const rows=lines.map((line,i)=>{
      const {name,format,unit,quantity,price}=line;
      const cells=[i+1,`<strong>${name}</strong><span>${format}</span>
        <div class="albPrice"><span>${t('Preu unitari','Precio unitario')} <b>${euro(price)}</b></span>
        <span>Subtotal <b>${euro(price*quantity)}</b></span></div>`,unit,quantity,quantity,0,
        `<input type="text" maxlength="120" autocomplete="off" placeholder="Opcional"
          aria-label="${headers[6]} · ${name} · ${format}">`];
      return `<tr role="row">${cells.map((cell,j)=>`<td role="cell"><span class="albKey" aria-hidden="true">${headers[j]}</span>${cell}</td>`).join('')}</tr>`;
    }).join('');
    return `<table role="table" aria-label="${t('Productes de la comanda','Productos del pedido')}">
      <thead role="rowgroup"><tr role="row">${headers.map(h=>`<th scope="col" role="columnheader">${h}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${rows}</tbody>
    </table>
    <div class="albSum">
      <span>${pickup?t('Recollida','Recogida'):t('Enviament','Envío')} <b>${cost?euro(cost):t('Gratuït','Gratis')}</b></span>
      <span>Total <small>${t('IVA inclòs','IVA incluido')}</small> <strong>${euro(amount)}</strong></span>
    </div>`;
  }

  function documentView(order,serial,number){
    const {logo,icon,pickup}=order;
    const date=new Intl.DateTimeFormat(Llengua.code+'-ES',{
      timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric'
    }).format(new Date());
    return `<form id="albForm" method="dialog" novalidate autocomplete="off" spellcheck="false" autocorrect="off">
      <header class="albHead">
        <div class="albBrand">
          <div class="albSeal"><img alt="" src="${logo}"></div>
          <div><b>MVS – MELMELADES-VILA-SECA</b>
          <span>${t('Document de lliurament de mercaderies','Documento de entrega de mercancías')}</span></div>
        </div>
        <h2 tabindex="-1" autofocus id="albTitle">${t('Albarà','Albarán')}</h2>
      </header>
      <section>
        <h3>${t("Dades de l'albarà",'Datos del albarán')}</h3>
        <dl class="albMeta">
          <div><dt>Número</dt><dd>${serial}</dd></div>
          <div><dt>${t('Data','Fecha')}</dt><dd>${date}</dd></div>
          <div><dt>${t('Comanda núm.','Pedido núm.')}</dt><dd id="albNumber">${number}</dd></div>
        </dl>
      </section>
      <section>
        <h3>${t('Dades del client','Datos del cliente')}</h3>
        <p id="albHelp">${t('Pots fer servir dades inventades','Puedes usar datos inventados')}</p>
        <div class="albGrid">
          ${field('albClient',t('Client / Empresa','Cliente / Empresa'),t('Botiga del Bosc','Tienda del Bosque'))}
          ${field('albId','NIF/CIF','SIM-1234',{limit:10,hint:t('Només codis ficticis de tipus SIM-1234.','Solo códigos ficticios del tipo SIM-1234.')})}
          ${field('albAddress',t('Adreça de lliurament','Dirección de entrega'),t('Carrer del Bosc, 8, 43480 Vila-seca','Calle del Bosque, 8, 43480 Vila-seca'),{
            wide:true,limit:160,fixed:pickup,hint:pickup?t('Recollida amb cita prèvia.','Recogida con cita previa.'):
              t('Inclou el codi postal de cinc xifres.','Incluye el código postal de cinco cifras.')
          })}
          ${field('albReceiver',t('Persona que rep','Persona que recibe'),'Àlex Bosc')}
          ${field('albTel',t('Telèfon','Teléfono'),'600 000 000',{limit:20})}
        </div>
      </section>
      ${products(order)}
      <section class="albSign">
        <h3>${t('Confirmació de lliurament','Confirmación de entrega')}</h3>
        <div class="albGrid">
          <div class="albField albWide">
            <label for="albNotes">${t('Incidències / observacions','Incidencias / observaciones')}</label>
            <textarea id="albNotes" maxlength="480" rows="2" placeholder="Opcional"></textarea>
          </div>
          <div class="albField">
            <span>${t('Signatura de qui lliura','Firma de quien entrega')}</span>
            <div class="albAutograph">MVS <small>${t('Signatura simulada','Firma simulada')}</small></div>
          </div>
          ${field('albAlias',t('Signatura de qui rep','Firma de quien recibe'),t('Àlies fictici (opcional)','Alias ficticio (opcional)'),{limit:50,optional:true})}
        </div>
      </section>
      <footer>
        <p>${t("L'albarà acredita el lliurament dels productes; no és un document de cobrament.",'El albarán acredita la entrega de los productos. No es un documento de cobro.')}</p>
        <button type="submit" class="primary" id="albSubmit"><span>${t('Envia (simulació)','Enviar (simulación)')}</span>${icon('next')}</button>
      </footer>
    </form>`;
  }

  function confirmation(number,icon){
    return `<section class="albDone">
      <div class="albCheck" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="32" cy="32" r="30" stroke-width="1" opacity=".55"/>
          <path d="m18 33 9 9 19-21" pathLength="1" stroke-width="2.6"/>
        </svg>
      </div>
      <div role="status" aria-atomic="true">
        <h2 tabindex="-1" id="albTitle">${t('Comanda simulada completada.','Pedido simulado completado.')}</h2>
        <p>${t('No s’ha enviat res. Això és només una demostració','No se ha enviado nada. Esto es solo una demostración')}</p>
        <b>${number}</b>
      </div>
      <button type="button" class="primary" id="albReturn">${t('Torna a la botiga','Volver a la tienda')}${icon('next')}</button>
    </section>`;
  }
  function open(order){
    if(dialog.open||!order.lines.length)return;
    const serial='A-'+String(++sequence).padStart(4,'0');
    const number='SIM-'+String(sequence).padStart(6,'0');
    const find=selector=>dialog.querySelector(selector);
    const events=new AbortController(), options={signal:events.signal};
    let timer,closing=false,done=false,busy=false;
    dialog.innerHTML=`<div class="albBanner">
      ${order.warning}
      <span id="albNotice">${t('Simulació fictícia: aquesta comanda no és real. No s’envia ni es desa cap dada.','Simulación ficticia: este pedido no es real. Ningún dato se envía ni se guarda.')}</span>
      <button type="button" id="albClose" aria-label="${t('Tanca','Cerrar')}">${order.icon('close')}</button>
      </div>
      <div class="albScroll">${documentView(order,serial,number)}</div>
      <div class="albMark" aria-hidden="true"><span>${t('SIMULACIÓ','SIMULACIÓN')}</span></div>`;
    const form=find('form'),submit=find('#albSubmit'),scroll=find('.albScroll');
    if(order.pickup)find('#albAddress').value=Llengua.data.contact.address;
    // Les línies sota el primer plec també entren en cascada quan es fan visibles.
    if(!reduced.matches&&'IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        let i=0;
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          const el=entry.target;
          observer.unobserve(el);
          if(el.matches(':focus-within')||busy||el.querySelector('[aria-invalid=true]'))continue;
          el.style.setProperty('--pos',Math.min(i++,5));
          el.classList.add('albReveal');
          el.addEventListener('animationend',()=>el.classList.remove('albReveal'),{once:true});
        }
      },{root:scroll});
      form.querySelectorAll('.albField,tbody tr').forEach(el=>observer.observe(el));
      form.addEventListener('focusin',e=>e.target.closest('.albReveal')?.classList.remove('albReveal'),options);
      events.signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
      form.addEventListener('reset',()=>observer.disconnect(),{once:true});
    }
    function dispose(toCatalog=false){
      if(events.signal.aborted)return;
      clearTimeout(timer);
      events.abort();
      form.reset();
      if(dialog.open)dialog.close();
      dialog.replaceChildren();
      if(done)order.leave(toCatalog,reduced.matches);
      else order.trigger.focus({preventScroll:true});
    }
    function close(toCatalog=false){
      if(closing)return;
      closing=true;clearTimeout(timer);
      const exit=motion.play(dialog,[{opacity:1},{opacity:0}],motion.ms('fade'),0,motion.css('leave'));
      if(exit)exit.finished.then(()=>dispose(toCatalog),()=>dispose(toCatalog));
      else dispose(toCatalog);
    }
    // El diàleg natiu aïlla la resta del web. Tab i Maj+Tab mantenen el recorregut circular.
    dialog.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const controls=dialog.querySelectorAll('button:enabled,input:enabled,textarea:enabled');
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
    },options);
    find('#albClose').addEventListener('click',()=>close(),options);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()},options);
    dialog.addEventListener('close',()=>{if(!dialog.open)dispose()},options);
    window.addEventListener('pagehide',()=>dispose(),options);

    function validate(input){
      const error=errorFor(input);
      input.setAttribute('aria-invalid',String(!!error));
      const label=find('#'+input.id+'Error');
      if(label.textContent!==error)label.textContent=error;
      return !error;
    }
    form.addEventListener('input',e=>{
      if(e.target.matches('[required][aria-invalid="true"]'))validate(e.target);
    },options);
    let shakeTimer;
    events.signal.addEventListener('abort',()=>clearTimeout(shakeTimer),{once:true});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(busy||closing)return;
      clearTimeout(shakeTimer);
      form.querySelectorAll('.albReveal').forEach(el=>el.classList.remove('albReveal'));
      const errors=[...form.querySelectorAll('[required]')].filter(el=>!validate(el));
      if(errors.length){
        const first=errors[0],distance=first.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
        const far=distance<0||distance>scroll.clientHeight-70;
        first.focus({preventScroll:true});
        first.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
        shakeTimer=setTimeout(()=>{
          const frames=reduced.matches?[{opacity:.6},{opacity:1}]:
            [0,-4,3,-2,1,0].map(x=>({transform:'translateX('+x+'px)'}));
          for(const el of errors)if(el.matches('[aria-invalid=true]'))
            motion.play(el,frames,motion.ms('in'),0,'ease-in-out','invalid');
        },far&&!reduced.matches?360:0);
        return;
      }
      // Només un temporitzador local. Els valors mai no surten dels controls.
      busy=true;
      for(const field of form.querySelectorAll('input,textarea'))field.readOnly=true;
      submit.setAttribute('aria-disabled','true');
      submit.setAttribute('aria-busy','true');
      submit.querySelector('span').textContent=t('Simulant…','Simulando…');
      timer=setTimeout(()=>{
        if(closing||!dialog.open)return;
        done=true;
        form.reset();
        scroll.innerHTML=confirmation(number,order.icon);
        scroll.scrollTop=0;
        order.complete();
        find('#albTitle').focus({preventScroll:true});
        find('#albReturn').addEventListener('click',()=>close(true),options);
      },960);
    },options);
    dialog.showModal();
    scroll.scrollTop=0;
    find('#albTitle').focus({preventScroll:true});
  }
  return {open};
})();
