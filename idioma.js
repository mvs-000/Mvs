// El catàleg comparteix fotografies, imports i identificadors en els dos idiomes.
window.Llengua=(()=>{
  let code='ca';
  const t=(ca,es)=>code==='es'?es:ca;
  const esProducts=[
    ['Fresa','Semillas a la vista','Úntala sobre pan recién tostado o acompáñala con un trozo de queso fresco.'],
    ['Melocotón','Pulpa dorada','Pinta las tartaletas de fruta con una capa fina de mermelada para darles brillo.'],
    ['Naranja','Toque cítrico','Pruébala con pan de centeno y unas virutas de chocolate negro. El toque cítrico le va de maravilla.'],
    ['Albaricoque','Trocitos de fruta','Añade una cucharada al yogur natural o sírvela con requesón.'],
    ['Higo','Textura granulosa','El dulzor del higo contrasta con el punto salado de los quesos curados.'],
    ['Frutos del bosque','Color granate','Termina cada porción de tarta de queso con una cucharada de mermelada de frutos del bosque.']
  ];
  const esFormats={
    tarro:['Tarro de vidrio · 250 g','tarros'],cocina:['Tarro de cocina · 1 kg','tarros'],
    terrina:['Caja de 48 tarrinas de 20 g','cajas'],medida:['Receta a medida · 24 × 250 g','lotes']
  };
  const spanish={...MVS,
    about:'Somos Melmelades Vila-Seca. Desde Vila-seca, en el Tarragonès, seleccionamos y distribuimos mermeladas artesanas de pequeños elaboradores de Cataluña. Queremos que la fruta de proximidad llegue tanto a la mesa de casa como a los desayunos de hoteles, colegios y restaurantes.',
    ingredientsNote:'Las fichas son ilustrativas. El proyecto no dispone de una lista completa de ingredientes y alérgenos.',
    contact:{...MVS.contact,hours:'De lunes a viernes, de 9 a 17 h',pickup:'Recogida con cita previa'},
    shipping:{...MVS.shipping,area:'España peninsular',delivery:'De 3 a 5 días laborables, según disponibilidad.'},
    terms:{
      tariff:'Tarifa vigente del 1 de enero al 31 de diciembre de 2027. IVA del 10 % incluido.',
      minimum:'El pedido mínimo es de un tarro, una caja o un lote según el formato. La personalización se presupuesta aparte.',
      order:'Indica el sabor, el formato, la cantidad y el código postal. Revisa el importe total y la fecha de entrega antes de confirmar el pedido.',
      quote:'Indica las cantidades, el lugar y la fecha de entrega. Para etiquetas personalizadas, adjunta tu logotipo. Primera respuesta en dos días laborables. Presupuesto válido durante 15 días naturales.',
      payment:'Tarjeta o transferencia. Pago a 30 días para empresas con crédito aprobado.',
      incidents:'Indícanos el número de pedido y el lote. En caso de defecto, ofrecemos una sustitución o un reembolso según corresponda.',
      returns:'En las compras a distancia, los particulares disponen de 14 días naturales para desistir, con las excepciones legales. Los gastos de devolución corren a cargo del cliente.',
      privacy:'La simulación funciona solo en memoria. No se envía ni se guarda ningún dato. Al salir del albarán se borran los campos. Al recargar la página se reinician la cesta, el idioma y la etiqueta.'
    },
    products:MVS.products.map((p,i)=>{
      const [name,note,description]=esProducts[i];
      return {...p,name,fruit:name,note,description};
    }),
    formats:Object.fromEntries(Object.entries(MVS.formats).map(([id,f])=>[id,{...f,label:esFormats[id][0],plural:esFormats[id][1]}]))
  };
  function picker(){
    return '<div class="language" role="group" aria-label="Idioma">'+['ca','es'].map(id=>
      '<button type="button" lang="'+id+'" data-lang="'+id+'" aria-label="'+(id==='ca'?'Català':'Castellano')+'" aria-pressed="'+(code===id)+'">'+id.toUpperCase()+'</button>'
    ).join('<i aria-hidden="true"></i>')+'</div>';
  }
  const q=s=>document.querySelector(s);
  function refresh(){
    document.documentElement.lang=code;
    document.title='Melmelades Vila-Seca · '+t('Pura maduixa','Pura fresa');
    q('meta[name=description]').content='Melmelades Vila-Seca. '+t('Sis sabors de melmelada artesana. Projecte educatiu fictici.','Seis sabores de mermelada artesana. Proyecto educativo ficticio.');
    q('#cine').setAttribute('aria-label',t('El pot de melmelada de maduixa s’obre, s’inclina i deixa caure la melmelada sobre una torrada.','El tarro de mermelada de fresa se abre, se inclina y vierte la mermelada sobre una tostada.'));
    q('#mainTabs').setAttribute('aria-label',t('Seccions','Secciones'));
    q('.brand').setAttribute('aria-label','Melmelades Vila-Seca · '+t('Torna a l’inici','Volver al inicio'));
    q('.desktop [data-go] span').textContent=t('Història','Historia');
    q('.desktop [data-panel=coleccion] span').textContent=t('Col·lecció','Colección');
    q('.desktop [data-panel=casa] span').textContent=t('Qui som','Quiénes somos');
    q('.uno .detalle').textContent=t('Melmelada artesana','Mermelada artesana');
    q('.dos em').textContent=t('maduixa.','fresa.');
    q('#open h2').innerHTML=t('Fruita<br><em>de prop.</em>','Fruta<br><em>de cerca.</em>');
    q('#open p').textContent=t('Triem les melmelades de petits elaboradors de la zona.','Seleccionamos mermeladas de pequeños elaboradores de la zona.');
    q('#tilt .detalle').textContent=t('Melmelada de maduixa','Mermelada de fresa');
    q('#tilt h2').innerHTML=t('A poc<br><em>a poc.</em>','Poco<br><em>a poco.</em>');
    q('#macro h2').innerHTML=t('Polpa <em>i<br>llavors.</em>','Pulpa <em>y<br>semillas.</em>');
    q('#final .detalle').textContent=t('Col·lecció ','Colección ')+MVS.year;
    q('#final h2').innerHTML=t('La fruita,<br><em>a cullerades.</em>','La fruta,<br><em>a cucharadas.</em>');
    q('#sabores').setAttribute('aria-label',t('Explora els sis sabors','Explora los seis sabores'));
    q('#final .primary').firstChild.nodeValue=t('Vull un pot ','Quiero un tarro ');
    q('#final .under').firstChild.nodeValue=t('Tots els sabors ','Todos los sabores ');
    q('.chapters').setAttribute('aria-label',t('Escenes de la història','Escenas de la historia'));
    const titles=t(['El pot','Obrim el pot','Inclinem el pot','La caiguda','L’esmorzar'],['El tarro','Abrimos el tarro','Inclinamos el tarro','La caída','El desayuno']);
    document.querySelectorAll('.barras button').forEach((el,i)=>{el.title=titles[i];el.setAttribute('aria-label',titles[i])});
    q('#sigue span').textContent=t('Llisca per obrir','Desliza para abrir');
    q('.fallo img').alt=t('Melmelada de maduixa MVS','Mermelada de fresa MVS');
    q('.fallo button').textContent=t('Veure la col·lecció','Ver la colección');
    document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===code)));
  }
  function change(next){
    if(!['ca','es'].includes(next)||next===code)return;
    code=next;
    refresh();document.dispatchEvent(new Event('mvs:idioma'));
  }
  q('.tools').insertAdjacentHTML('afterbegin',picker());
  refresh();
  return {t,picker,change,get data(){return t(MVS,spanish)},get code(){return code}};
})();
