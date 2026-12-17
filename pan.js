// La capa representa la miga oculta bajo la confitura en la fotografía del desayuno.
// Se calcula una sola vez. El centro de impacto está en coordenadas de la fotografía.
window.crearPan = function crearPan(fotoC5) {
  const X = 206, Y = 804, W = 490, H = 320;
  const superficie = (lectura = true) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    return c.getContext('2d', { willReadFrequently: lectura });
  };
  const textura = superficie(), pan = superficie();
  const clamp = x => Math.min(1, Math.max(0, x));
  const mezcla = (a,b,t) => a + (b-a)*t;
  // Semilla fija. El relieve no cambia al invertir el sentido del scroll.
  let semilla = 1479;
  function azar(){
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    return semilla / 4294967296;
  }
  const tabla = Float32Array.from({ length: 65536 }, () => azar()-.5);
  function ruido(x,y) {
    const a = Math.floor(x), b = Math.floor(y), i = a & 255, j = (a+1) & 255,
          k = (b & 255) << 8, l = ((b+1) & 255) << 8;
    x -= a; y -= b;
    x *= x*(3-2*x); y *= y*(3-2*y);
    return mezcla(mezcla(tabla[k+i],tabla[k+j],x),mezcla(tabla[l+i],tabla[l+j],x),y);
  }

  // Colores tomados de las zonas de miga que permanecen a la vista en la foto.
  textura.drawImage(fotoC5,-X,-Y);
  const pixels = textura.getImageData(0,0,W,H), rgba = pixels.data;
  const foto = rgba.slice();
  function muestra(x, y, r) {
    const color = [0,0,0];
    for (let j=y-r; j<=y+r; j++) for(let i=x-r; i<=x+r; i++){
      const p = ((j-Y)*W + i-X)*4;
      for (let k=0;k<3;k++) color[k] += rgba[p+k] / ((r*2+1)**2);
    }
    return color;
  }
  const sombra = muestra(225,873,4), dorado = muestra(650,1096,5),
        claro = muestra(642,1108,4);

  // Las burbujas de fermentación se agrupan en cavidades de varias escalas.
  const alveolos = new Float32Array(W*H);
  function alveolo(cx,cy,radio) {
    const rx = radio*(.84+azar()*.45), ry = radio*(.57+azar()*.56),
          sesgo = azar()*.86-.36, profundidad = (.55+.52*azar())*Math.min(1,radio*.2+.18);
    const limite = Math.ceil(2*radio);
    for(let j=Math.max(0,cy-limite); j<=Math.min(H-1,cy+limite); j++){
      for(let i=Math.max(0,cx-limite); i<=Math.min(W-1,cx+limite); i++){
        const a = (i-cx+sesgo*(j-cy))/rx, b = (j-cy)/ry;
        const d = 1-a*a-b*b;
        if (d>0) {
          const v = profundidad*Math.sqrt(d);
          const p = j*W+i;
          if (v>alveolos[p]) alveolos[p] = v;
        }
      }
    }
  }
  for (const [radio,n] of [[11,72],[7,230],[4,900],[2,3500],[1,4600]]){
    for(let i=0;i<n;i++){
      const x = Math.floor(azar()*W), y = Math.floor(azar()*H);
      if (alveolos[y*W+x] < .16) alveolo(x,y,radio*(.76+azar()*.60));
    }
  }
  const alturas = new Float32Array(W*H);
  for (let y=0,p=0;y<H;y++) for(let x=0;x<W;x++,p++){
    const u = x+5.6*ruido(x*.073,y*.073)+2*ruido(x*.28,y*.28),
          v = y+4.4*ruido(y*.073+41,x*.073)+1.4*ruido(y*.28-37,x*.28);
    const a = Math.max(0,Math.min(W-2,Math.floor(u))), b = Math.max(0,Math.min(H-2,Math.floor(v)));
    const i = b*W+a, f = u-a, g = v-b;
    const hueco = mezcla(mezcla(alveolos[i],alveolos[i+1],f),
                        mezcla(alveolos[i+W],alveolos[i+W+1],f),g);
    alturas[p] = .086*ruido(x*.42,y*.42)+.074*(azar()-.5)-hueco;
  }
  for (let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){
    const p = y*W+x, h = alturas[p];
    const normal = (alturas[p-1]-alturas[p+1])*.86 + (alturas[p+W]-alturas[p-W])*.52;
    const frente = y-.34*x-169;
    const tono = .59+h*.73+normal*1.18 + .10*ruido(x*.028,y*.028)
               + .23*ruido(x*.011,y*.011)+.12*ruido(x*.165,y*.165)
               + (azar()-.5)*.135 + .26*(x/W-.5) - .38*clamp((frente+19)/34);
    for(let k=0;k<3;k++){
      const bajo = mezcla(sombra[k],dorado[k],tono*2);
      const alto = mezcla(dorado[k],claro[k],(tono-.5)*2);
      rgba[p*4+k] = tono<.5 ? bajo : alto + 98*Math.max(0,tono-.8);
    }
    rgba[p*4+3]=255;
  }
  textura.putImageData(pixels,0,0);

  // Máscara de la porción de miga oculta. La suave penumbra del borde conserva la corteza.
  const borde = new Path2D(`M 179 221
    C 190 190 205 186 220 165 Q 234 138 263 136 Q 295 130 315 112
    C 344 91 386 94 405 100 Q 443 104 466 113 L 546 138
    C 583 151 594 154 621 156 Q 667 165 696 181 L 720 208
    C 738 226 765 229 786 241 Q 810 285 851 273
    Q 885 263 924 284 Q 944 295 968 319 Q 979 339 1013 350
    Q 1059 371 1060 407 Q 1058 426 1035 445 Q 1016 468 1020 490
    Q 1017 518 998 529 Q 993 573 972 584
    Q 943 608 905 611 L 858 622 Q 826 638 760 612
    C 713 592 702 579 645 562 Q 586 554 514 522 Q 433 517 388 486
    Q 321 457 284 449 Q 242 441 219 425 Q 179 409 178 336
    Q 169 257 179 221 Z`);
  pan.setTransform(.5,0,0,.5,150-X,790-Y);
  pan.filter = 'blur(3px)';
  pan.fill(borde);
  pan.resetTransform();
  pan.filter = 'none';
  pan.globalCompositeOperation = 'source-in';
  pan.drawImage(textura.canvas,0,0);

  // Distancia sobre el plano de la tostada y normal de la película de confitura.
  // Los tiempos de llegada y las pequeñas rugosidades se calculan una sola vez.
  const frontera = new Float32Array(W*H), luz = new Float32Array(W*H);
  // La petita ona de l'impacte recorre la superfície, no la molla.
  const relleu = new Float32Array(W*H), radi = new Float32Array(W*H);
  const origen = pan.getImageData(0,0,W,H).data;
  const indice = new Int32Array(W*H);
  let total = 0;
  for (let y=0,p=0;y<H;y++) for (let x=0;x<W;x++,p++) {
    const dx = x+X-431, dy = y+Y-953;
    const u = dx*.936+dy*.35, v = dy*.936-dx*.35;
    const alargado = u*u + v*v*(v>0?4.6:6.25);
    const dist = Math.sqrt(alargado - 1.65*u*u*v*v/(alargado+1));
    const onditas = 26*ruido(x*.022,y*.022)+8*ruido(x*.063,y*.063)+2.8*ruido(x*.151,y*.151);
    radi[p]=dist+onditas*.24;
    const o=p*4;
    relleu[p]=clamp((foto[o+1]-foto[o+5]+25)*.017)*clamp((foto[o]-63)*.008);
    frontera[p] = dist+clamp(dist*.038)*onditas;
    if (origen[p*4+3]) indice[total++]=p;
  }
  for (let j=0;j<total;j++) {
    const p = indice[j];
    const nx = frontera[p+2]-frontera[p-2], ny = frontera[p+W*2]-frontera[p-W*2];
    luz[p] = (.72*nx-.69*ny)/Math.sqrt(nx*nx+ny*ny+.0001);
  }
  const animada = superficie(false), fotograma = animada.createImageData(W,H), salida = fotograma.data;
  const base32 = new Uint32Array(origen.buffer), out32 = new Uint32Array(salida.buffer);
  let ultimo = -1;
  function pulpa(i,a,b){
    return mezcla(mezcla(foto[i],foto[i+4],a),
                  mezcla(foto[i+W*4],foto[i+W*4+4],a),b);
  }
  function avanzar(spread) {
    // Avance rápido tras el impacto. La viscosidad frena la expansión al final.
    const avance = 262*Math.pow(spread,.63);
    const llenado = clamp((1-spread)*6);
    const fuerza = clamp((1-spread)*3.2)*clamp(avance*.05);
    const estiramiento = .20*Math.pow(clamp(1-spread/.82),2);
    const frente=avance*.79-5, segundo=(spread-.72)*425;
    const impulso=clamp(spread*12)*clamp((1-spread)*1.58);
    for(let j=0;j<total;j++){
      const p=indice[j], i=p*4;
      const d = avance-frontera[p];
      if (d < -26) {
        out32[p]=base32[p];
        if(llenado<1) salida[i+3]*=llenado;
        continue;
      }
      const distancia=radi[p];
      const ola=clamp(1-Math.abs(frente-distancia)*.075);
      const eco=clamp(1-Math.abs(segundo-distancia)*.105);
      const cresta=impulso*(ola*ola+.68*eco*eco)*clamp((d-9)*.08);
      if (d>22 && !estiramiento && !cresta) {out32[p]=0;continue;}
      // La pulpa se desplaza hacia fuera y pierde velocidad hasta su posición de reposo.
      const y = Math.floor(p/W), x = p-y*W;
      const amplitud=estiramiento-2.6*cresta/(distancia+28);
      const u = x+(x+X-431)*amplitud, v = y+(y+Y-953)*amplitud;
      const ix = Math.floor(u), iy = Math.floor(v), fx=u-ix, fy=v-iy, q=(iy*W+ix)*4;
      const rojo = pulpa(q,fx,fy), verde = pulpa(q+1,fx,fy), azul = pulpa(q+2,fx,fy);
      if (d>22) {
        const reflex=cresta*relleu[p]*(44+42*luz[p]);
        salida[i]=rojo+reflex+cresta*14;
        salida[i+1]=verde+reflex*.87;
        salida[i+2]=azul+reflex*.78;
        salida[i+3]=origen[i+3]*clamp(estiramiento*125+cresta*4);
        continue;
      }
      // Una fina sombra de contacto oscurece la miga justo delante de la gota.
      const l=luz[p], sombra=clamp(1+d/(15-9*l));
      const penumbra = sombra*sombra*fuerza;
      const liquido = clamp(.55+d*.38);
      const opacidad = Math.max(clamp(estiramiento*125),1-clamp((d-10)*.084));
      const borde = clamp(1-d*.07);
      const glint = clamp(1-Math.abs(d-4.1)*.52);
      const reflejo = fuerza*glint*glint*clamp((l-.34)*1.79)*(116+tabla[p&65535]*212);
      const trasluz = fuerza*borde*borde*clamp(1-Math.abs(d-1.6)*.21);
      const humedo = 1-fuerza*borde*(.36-.4*l);
      const r = origen[i]*(1-penumbra*.30);
      const g = origen[i+1]*(1-penumbra*.65);
      const b = origen[i+2]*(1-penumbra*.77);
      salida[i]=mezcla(r,rojo*humedo + trasluz*95 + reflejo,liquido);
      salida[i+1]=mezcla(g,verde*humedo + trasluz*26 + reflejo,liquido);
      salida[i+2]=mezcla(b,azul*humedo + trasluz*7 + reflejo,liquido);
      salida[i+3]=origen[i+3]*opacidad*llenado;
    }
    animada.putImageData(fotograma,0,0);
    ultimo = spread;
  }
  return function dibujarMiga(ctx, spread) {
    if (spread>=1) return;
    if (spread<=.00001) {ctx.drawImage(pan.canvas,X,Y); return;}
    if (spread!==ultimo) avanzar(spread);
    ctx.drawImage(animada.canvas,X,Y);
  };
};
