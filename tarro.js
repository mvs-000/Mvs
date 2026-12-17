/* El cuerpo y la cofia se registran en coordenadas de la fotografía c27.
   Cuello de vidrio: perfil de revolución. La cofia gira sobre su eje vertical.
   Las coordenadas de pantalla de la boca se calculan con la misma transformación. */
(function(){
'use strict';
const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
function lienzo(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function degradado(g,x,y,w,h,colors){
  const grad=g.createLinearGradient(x,y,x+w,y+h);
  colors.forEach((v,i)=>Array.isArray(v)?grad.addColorStop(v[0],v[1]):grad.addColorStop(i/(colors.length-1),v));
  return grad
}
function el(g,x,y,rx,ry,fill,stroke,width=1) {
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
const capPath=new Path2D(
'M 478 169 Q 455 110 477 76 Q 489 44 546 36 Q 613 25 743 24 Q 921 24 995 46 Q 1035 53 1044 90 Q 1056 136 1028 171 L 1035 184 L 1064 180 L 1099 155 L 1085 180 L 1109 168 L 1087 188 L 1046 195 L 1105 211 L 1094 213 L 1136 216 L 1130 221 L 1151 231 L 1128 228 L 1143 238 L 1108 232 L 1142 248 L 1130 247 L 1137 258 L 1124 257 L 1131 268 L 1095 251 L 1124 277 L 1113 274 L 1123 291 L 1094 272 L 1112 295 L 1102 290 L 1098 305 L 1081 299 L 1073 308 L 1054 284 L 1061 311 L 1036 292 L 1044 312 L 1027 300 L 1013 314 L 991 285 L 993 296 L 975 276 L 966 290 L 961 276 L 945 296 L 941 281 L 931 292 L 924 273 L 912 283 L 899 265 L 884 278 L 875 257 L 863 270 L 856 258 L 842 265 L 828 244 L 818 259 L 811 248 L 800 254 L 792 241 L 786 254 L 769 247 L 762 258 L 755 244 L 744 254 L 727 245 L 721 256 L 707 250 L 698 260 L 691 246 L 683 258 L 673 252 L 662 263 L 646 256 L 642 270 L 632 249 L 625 269 L 616 270 L 612 257 L 603 278 L 595 265 L 582 284 L 574 275 L 566 283 L 555 277 L 549 295 L 538 285 L 524 304 L 520 293 L 508 310 L 499 301 L 483 312 L 479 298 L 471 310 L 460 304 L 448 316 L 441 308 L 427 318 L 431 302 L 413 314 L 417 300 L 401 306 L 398 293 L 412 277 L 394 286 L 409 270 L 398 269 L 406 257 L 386 260 L 394 250 L 424 245 L 402 237 L 440 216 L 410 213 L 392 217 L 398 206 L 380 205 L 418 190 L 382 188 L 398 182 L 386 166 L 424 178 L 397 150 L 427 164 L 456 169 L 443 150 Z');
const sidePath=new Path2D('M 510 183 L 1012 183 L 1013 236 Q 1014 251 1036 268 Q 1061 286 1061 322 L 1060 338 L 1062 339 L 1060 751 L 1058 759 Q 1073 817 1034 861 C 984 933 550 933 500 861 Q 461 825 472 755 L 470 748 L 463 337 L 464 336 L 464 314 Q 463 287 488 268 Q 509 252 510 236 Z');
const glass=['#280804','#6e170c','#49150a','#320306','#630208','#480005','#2d0004','#5c110b','#140004'];
const glints=[[0,'#ffb77824'],[.01,'#fcedbbaf'],[.023,'#ffb77948'],[.045,'#38031133'],[.1,'#fff0d455'],[.135,'#fff8ed77'],[.18,'#ffefd000'],[.31,'#eef5ff11'],[.33,'#f4fcff00'],[.62,'#ac161600'],[.78,'#f1ffff0c'],[.845,'#f7ecff33'],[.89,'#ffedd511'],[.93,'#15000055'],[.978,'#eee0d622'],[.995,'#ffb47288'],[1,'#4e170855']];
function prepareBody(photo){
  let body=lienzo(630,770),g=body.getContext('2d');
  g.translate(-450,-160);g.clip(sidePath);
  g.fillStyle=degradado(g,464,0,598,0,glass);g.fillRect(450,165,640,760);
  // Aprovechamos la pulpa que se ve entre la etiqueta y la base del cristal.
  g.drawImage(photo,523,823,491,34,472,190,576,129);
  g.fillStyle=degradado(g,0,225,0,90,['#2500035c','#32000147','#15000088']);g.fillRect(450,197,640,130);
  g.save();
  g.clip(new Path2D('M 460 326 Q 510 314 549 310 Q 564 302 600 295 L 647 282 L 677 270 L 842 267 L 898 286 L 955 305 L 1001 316 L 1076 321 L 1080 933 L450 929 Z'));
  g.drawImage(photo,0,0);g.restore();
  g.save();g.clip(new Path2D('M 450 175 L 1070 175 L 1070 329 Q 754 312 450 320 Z'));
  g.fillStyle=degradado(g,464,0,598,0,glints);g.fillRect(458,214,613,126);
  g.fillStyle=degradado(g,0,242,0,79,['#14010088','#340000bc','#70161300']);g.fillRect(453,242,629,79);
  g.restore();
  return body;
}
function makeCap(photo){
  let c=lienzo(790,314),g=c.getContext('2d',{willReadFrequently:true});
  g.save();g.translate(-370,-12);g.clip(capPath);g.drawImage(photo,0,0);g.restore();
  // El tejido corresponde a la cara delantera de un cilindro. Proyección inversa
  // por filas de diferente radio, conservando el modelado de luz de la foto.
  const source=g.getImageData(0,0,790,314),tex=source.data;
  let dest=g.createImageData(790,314),pixels=dest.data,cache=-1;
  let lookup=Array.from({length:314},(_,j)=>{
    let y=j+12;
    const r=y<92?295*Math.sqrt(Math.max(.02,1-Math.pow((92-y)*.012,2))):y<187?294-(y-92)*.26:Math.min(382,279+(y-187)*1.22);
    const start=Math.floor(390-r),stop=Math.ceil(390+r),sin=[],cos=[];
    for(let x=start;x<stop;x++){
      const v=Math.max(-1,Math.min((x-390)/r,1));
      sin.push(v);cos.push(Math.sqrt(1-v*v));
    }return{r,start,stop,sin,cos};
  });
  return function(turn){
    turn=Math.round(turn*1400)/1400;
    if(turn===cache)return c;
    cache=turn;
    if(!turn){g.putImageData(source,0,0);return c}
    // Girem un únic arc visible de la trama, sense repetir la vora de la foto.
    const arc=.58*Math.sin(.591*turn),sn=Math.sin(arc),cs=Math.cos(arc);
    pixels.set(tex);
    for(let j=13;j<290;j++){
      const {r,start,stop,sin,cos}=lookup[j],base=j*790;
      const weight=clamp((j-23)/27)*clamp((264-j)/57)*clamp(turn*2.7);
      if(!weight) continue;
      const width=r*.91;
      for(let x=start,k=0;x<stop;x++,k++){
        const d=(base+x)*4;
        if(!tex[d+3])continue;
        const sx=390+width*(sin[k]*cs-cos[k]*sn),i=(base+Math.floor(sx))*4;
        if(!tex[i+3]||!tex[i+7])continue;
        const a=weight*clamp((cos[k]-.22)*1.58),frac=sx-Math.floor(sx);
        const shade=.755+.249*cos[k]-.15*sin[k];
        for(let l=0;l<3;l++)pixels[d+l]=tex[d+l]*(1-a)+shade*a*(tex[i+l]*(1-frac)+tex[i+4+l]*frac);
      }
    }
    g.putImageData(dest,0,0);return c;
  };
}
// Superfície vista per la boca del pot. La polpa corre cap a la vora més baixa.
// La posició del recorregut és l'únic rellotge, també en retrocedir.
function surfaceJam(g,toast,dy,h,roll,level,progress){
  const u=clamp((progress-.225)/.317);
  const gravity=clamp((Math.sin(roll)-.06)*1.12);
  const amount=gravity*(1-.18*level),travel=u*u*(3-2*u);
  const phase=travel*12.6, surge=Math.sin(phase+.4);
  const shift=amount*(71+12*surge)+level*12;
  const edge=shift-236;
  g.save();g.translate(760,dy);g.scale(1,(h-4)/236);
  el(g,0,0,236,236);g.clip();
  // Vidre interior que queda a la vista i vernís de fruita a les parets.
  g.fillStyle=degradado(g,-236,-50,406,90,['#220405','#5c1110','#330308','#210306']);
  g.fillRect(-240,-240,480,480);
  for(let n=0;n<3;n++){
    g.beginPath();g.ellipse(6+n*6,0,232-13*n,233-9*n,0,2.4,4.24);
    g.strokeStyle=['#ffffff42','#ffd5ab43','#bd392d42'][n];g.lineWidth=n===1?6:2;g.stroke();
  }
  g.save();
  const swell=14*amount*Math.sin(phase*.89);
  const surface=new Path2D();
  surface.moveTo(255,-252);surface.lineTo(shift,-252);
  surface.bezierCurveTo(edge+36,-245,edge-12+swell,-119,edge+swell*.26,-29);
  surface.bezierCurveTo(edge-swell*.49,108,edge+21-swell,226,shift,250);
  surface.lineTo(255,251);surface.closePath();g.clip(surface);
  // El centre avança més ràpid que la capa que frega el vidre.
  const bands=48;
  for(let j=0;j<bands;j++){
    const a=j/bands,y=a*480-240,v=2*a-1;
    const flow=travel*(90-45*v*v)+amount*7*Math.sin(phase*.94+v*5.8);
    const sx=369-flow,sy=904+102*a+amount*3.1*Math.sin(phase*.76+v*4.2);
    g.drawImage(toast,sx,sy,187,102/bands+.18,-241,y,482,480/bands+.7);
  }
  const shade=g.createRadialGradient(113,-48,32,28,0,257);
  shade.addColorStop(0,'#e7351609');shade.addColorStop(.64,'#3a000430');shade.addColorStop(1,'#0e0104bb');
  g.fillStyle=shade;g.fillRect(-245,-245,490,490);
  g.lineCap='round';
  // Fragments més densos i reflexos que segueixen el corrent cap a la sortida.
  for(let j=0;j<11;j++){
    const t=(j*.618+travel*(.73+.05*(j%3)))%1;
    const px=-226+481*t;
    const py=(1-t*.58)*Math.sin(j*12.96+2.6*t)*212-t*68+12*Math.sin(phase+j);
    const r=(16+(j*19)%28)*(1+.12*Math.sin(j+phase));
    const a=amount*Math.sin(Math.PI*t);
    const relief=g.createRadialGradient(px-r*.34,py-r*.3,1,px,py,r);
    relief.addColorStop(0,'#dd231c99');relief.addColorStop(.64,'#ae071160');relief.addColorStop(1,'#48000300');
    g.globalAlpha=a;el(g,px,py,r,r*.91,relief);
    g.beginPath();g.ellipse(px,py,r*.73,r*.65,-.25,3.54,4.61);
    g.lineWidth=2.2+1.6*Math.sin(phase*.87+j);g.strokeStyle='#ffe0bcb2';g.stroke();
    el(g,px-r*.78,py-r*.1,3.1,4.9,'#ffb96a97');
  }
  g.globalAlpha=amount*.82;
  g.strokeStyle='#ffae798e';g.lineWidth=4;g.stroke(surface);
  g.restore();
  // El llavi s'omple abans que caigui el primer fil.
  g.globalAlpha=level;
  const pool=g.createRadialGradient(181,-59,6,181,-59,79);
  pool.addColorStop(0,'#ff491d68');pool.addColorStop(.72,'#af07132d');pool.addColorStop(1,'#94030800');
  el(g,181,-59,85,91,pool);
  for(let i=0;i<2;i++){
    const a=phase+i*2.35;
    g.beginPath();g.ellipse(156+11*Math.sin(a),-45,52+i*22,64+i*19,.1,-1.7+.3*surge,-.49+.29*Math.cos(a));
    g.strokeStyle=i?'#fbad8267':'#fff0d6a1';g.lineWidth=3.1;g.stroke();
  }
  g.restore();
}
function drawNeck(g,toast,pitch,roll,level,progress){
  const r=253,dy=184,h=r*Math.sin(pitch);
  const gleam=degradado(g,507,0,506,0,glints);
  const rim=degradado(g,507,0,506,0,['#f5cb92','#5c2418','#fbe5c2','#954a28','#fff8e4','#965749','#502520','#ecd3b4','#623b2a','#ffdfab']);
  // Perfil de la rosca en vidrio, con brillos de distinta longitud.
  for (let n=2;n>=0;n--){
    let y=dy+12+n*18;
    g.save();g.translate(760,y);g.rotate(n===0?0:-.027);
    g.beginPath();g.ellipse(0,0,r,h,0,0,Math.PI);g.lineCap='round';
    g.lineWidth=15;g.strokeStyle='#230005bf';g.stroke();
    g.lineWidth=11;g.strokeStyle='#9f594c8f';g.stroke();
    g.lineWidth=3.1;g.strokeStyle=rim;g.stroke();
    g.translate(0,-4);g.beginPath();g.ellipse(0,0,r,h,0,.2+roll*.06,2.88);
    g.lineWidth=1.65;g.strokeStyle='#ffe9cb9e';g.stroke();
    g.restore()
  }
  g.fillStyle=gleam;g.beginPath();g.moveTo(506,dy);g.ellipse(760,dy+55,r,h,0,Math.PI,0,true);g.lineTo(1014,dy);g.closePath();g.fill();
  el(g,760,dy,r+3,h+4,rim,'#542014',1.8);
  el(g,760,dy,r-2,h+2,'#400c08','#ffefd39c',3);
  el(g,760,dy,r-9,h-.5,'#8e4835',rim,4.7);
  el(g,760,dy,r-16,h-3,'#2d0406','#f3d9b7',1.1);
  surfaceJam(g,toast,dy,h,roll,level,progress);
  g.lineCap='round';
  for(let [a,b,w,opacity] of [[.22,1.1,2.1,.8],[1.3,1.67,1,.6],[2,2.84,4,.85],[3.3,4,2,.75],[4.4,5.75,2,.42]]){
    g.beginPath();g.ellipse(760,dy,r+1,h,0,a,b);g.strokeStyle='rgba(255,244,227,'+opacity+')';g.lineWidth=w;g.stroke()
  }
}
// Superfície de revolució del pot. La foto conserva la tipografia de l'etiqueta.
// La projecció, les vores, les ombres i els reflexos canvien amb el canell.
function volum(body){
  const c=lienzo(744,896);
  const gl=c.getContext('webgl2',{alpha:true,antialias:true,depth:true});
  if(!gl)return null;
  const program=gl.createProgram();
  const vertex=`#version 300 es
    layout(location=0) in vec3 point;
    uniform vec3 pose;
    out vec3 local;
    out vec2 uv;
    void main(){
      float a=point.x, y=point.y, r=point.z;
      float z=cos(a)*r;
      float side=sin(a)*r;
      float depth=(y-474.)*cos(pose.y)+z*(sin(pose.y)+.000185*(y-184.));
      gl_Position=vec4(side/372.,-depth/448.,-z/490.,1.);
      float phi=a-pose.x;
      // Fotografia frontal de referència. Compensació de la curvatura original.
      float sy=y+r*cos(phi)*(.055+.00026*(y-340.));
      float sx=762.+(smoothstep(325.,746.,y)*3.)+sin(phi)*(r-2.4);
      uv=(vec2(sx,min(sy,909.))-vec2(450.,160.))/vec2(630.,770.);
      local=vec3(sin(a),cos(a),y);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D label;
    uniform float flow;
    uniform vec3 pose;
    in vec3 local;
    in vec2 uv;
    out vec4 color;
    float gauss(float x,float s){return exp(-x*x/(s*s));}
    void main(){
      vec4 texel=texture(label,uv);
      vec3 ink=texel.rgb;
      float x=local.x, z=local.y, y=local.z;
      // Dues finestres de vidre, separades per l'etiqueta fixa.
      float neck=smoothstep(220.,259.,y)*(1.-smoothstep(292.,326.,y));
      float baseStrip=smoothstep(770.,796.,y)*(1.-smoothstep(825.,850.,y));
      float wet=(neck+baseStrip)*smoothstep(.0,.27,flow)*smoothstep(.20,.68,z);
      float wave=sin(x*7.-flow*17.+y*.023);
      float residue=sin(10.*x-flow*24.+wave*.61);
      vec2 localUV=uv+vec2(-.107*flow*(.42+.58*z),-.006*wave+.004*residue);
      vec3 pulp=texture(label,localUV).rgb;
      float meniscus=smoothstep(-.86,-.22,x+.18*wave+.05*residue);
      ink=mix(ink,pulp*(.71+.38*meniscus)+vec3(.043,.001,0.)*(residue+1.),wet*.82);
      ink+=wet*(.031+.12*gauss(residue-.91,.08))*vec3(1.,.51,.35)*gauss(wave,.59);
      float paper=smoothstep(328.,343.,y)*(1.-smoothstep(742.,757.,y));
      // Reflexos a les dues vores del vidre. La finestra es desplaça
      // sobre les espatlles corbes del pot a mesura que canvia la inclinació.
      float source=sin(pose.z-.64+.56*pose.x);
      float shoulder=gauss(y-282.,40.)-gauss(y-818.,40.);
      float offset=.76*sin(pose.z*1.17+pose.x*2.35-.98);
      float stripe=x-offset-.17*shoulder-.19*(y/880.-.6)*sin(pose.z);
      float gleam=gauss(stripe,.077)*.12+gauss(stripe-.063,.013)*.22;
      gleam*=smoothstep(.16,.53,z)*(.32+.68*abs(shoulder));
      float rim=pow(clamp(1.-z,0.,1.),2.);
      float light=dot(vec2(x,z),vec2(source,.72));
      vec3 base=ink*(.968+.089*light-.21*rim);
      float band=gauss(x-.68*source,.12)+.36*gauss(x-.73*source,.031);
      float reflected=gauss(x+.83-.08*source,.022)+.56*gauss(x-.82-.06*source,.045);
      float fresnel=(.2+.65*abs(source))*rim;
      float sheen=(band*.16+reflected*.24+fresnel*.12)*mix(1.,.165,paper);
      sheen+=gauss(x-source*.55,.39)*.032;
      base+=vec3(1.,.945,.84)*(sheen+gleam*(1.-paper));
      base+=vec3(.11,.014,.002)*wet*gauss(x+source*.68,.31);
      base=mix(vec3(.18,.014,.009),base,texel.a);
      color=vec4(base,1.);
    }`;
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const profile=[[184,250],[235,250],[245,252],[255,258],[264,269],[274,283],
    [287,292],[302,297],[321,298],[335,299],[340,299],[455,299],[570,298],
    [690,297],[750,296],[758,293],[770,296],[807,296],[825,293],[840,287],
    [854,278],[865,265],[873,243],[878,219],[883,173],[886,80],[887,0]];
  const mesh=[],n=112;
  for(let j=0;j<profile.length-1;j++){
    for(let i=0;i<n;i++){
      const a=Math.PI*(i/n-.5),b=Math.PI*((i+1)/n-.5);
      const top=profile[j],bottom=profile[j+1];
      mesh.push(a,...top,a,...bottom,b,...bottom,a,...top,b,...bottom,b,...top);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,body);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.DEPTH_TEST);
  const pose=gl.getUniformLocation(program,'pose'),flow=gl.getUniformLocation(program,'flow'),count=mesh.length/3;
  return function project(g,spin,pitch,roll,progress){
    if(gl.isContextLost())return false;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(pose,spin,pitch,roll);
    const t=clamp((progress-.21)/.332);
    gl.uniform1f(flow,t*t*(3-2*t));
    gl.drawArrays(gl.TRIANGLES,0,count);
    g.drawImage(c,-372,-448);
    return true;
  }
}
window.crearTarro=function(photo,toast){
  const body=prepareBody(photo),cap=makeCap(photo);
  let project=null;
  try{project=volum(body)}catch(e){console.warn('Pot en mode 2D',e.message)}
  return function draw(g,{x,y,s,angle,lift,twist,tip,tilt,capX=0,capY=0,arc=0,capFade=1,pitch=.08,spin=0,progress=0}){
    const curve=Math.cos(pitch);
    g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
    const solid=project?.(g,spin,pitch,angle,progress);
    g.scale(1,curve);g.translate(-762,-474);
    if(!solid){
      g.drawImage(body,450,160);
      g.save();g.clip(sidePath);
      const at=674+164*Math.sin(angle+spin*2-.58);
      g.fillStyle=degradado(g,at-86,0,180,0,['#fffef500','#fff7da23','#fffdf608','#fffad600']);
      g.fillRect(455,194,625,731);
      g.restore();
    }
    drawNeck(g,toast,pitch,angle,tilt,progress);
    if(lift<123){
      g.save();g.clip(sidePath);
      g.globalAlpha=clamp(1-lift/123);
      g.fillStyle=degradado(g,0,169,0,165,['#130000cc','#24010055','#17010100']);g.fillRect(450,160,650,180);
      g.restore();
    }
    g.restore();
    if(capFade>0){
      g.save();g.globalAlpha*=capFade;g.translate(x+capX,y+capY);g.rotate(angle);g.scale(s,s);
      g.translate(0,-311-lift);g.rotate(-.08*tip-.115*arc-.38*(1-capFade));
      g.scale(1,1-.085*tip-.039*arc);
      g.drawImage(cap(twist),-392,-151);
      if(tip>.12){
        g.globalAlpha*=clamp((tip-.12)*3);
        const h=12+26*tip;
        el(g,0,98,258,h,'#4e2515','#e7a767',4);
        el(g,0,98,249,h-4,degradado(g,-249,70,500,40,['#261009','#c69352','#743f18','#ecc487','#43200c']),'#46270f',3);
        el(g,0,98,230,h-8,degradado(g,0,98-h,0,h*2,['#35190e','#69371c','#9c6238']),'#edbe7c',2)
      }
      g.restore();
    }
    const a=227*tilt-2,b=-290*curve-(6+73*tilt)*Math.sin(pitch);
    return {x:x+s*(a*Math.cos(angle)-b*Math.sin(angle)),y:y+s*(a*Math.sin(angle)+b*Math.cos(angle))};
  }
};
})();
