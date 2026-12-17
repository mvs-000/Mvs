// MVS · Simulación del vertido de fresa. Las unidades espaciales son diámetros.
// La geometría y el movimiento del material dependen del scroll, nunca del reloj.
(function () {
  'use strict';

  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => (t = clamp(t), t*t*(3-2*t));
  const canvas = (w,h) => Object.assign(document.createElement('canvas'), {width:w, height:h});

  // Muestreo de la pulpa de la tostada y del cristal bajo la etiqueta.
  function samples(toast, jar) {
    const body = canvas(120,320), detail = canvas(62,360);
    const a=body.getContext('2d'), b=detail.getContext('2d');
    a.translate(60,0);
    a.rotate(Math.atan2(289,102));
    a.translate(-306,-917);
    a.drawImage(toast,0,0,1024,1536);
    b.translate(62,0);
    b.rotate(Math.PI/2);
    b.translate(-578,-815);
    b.drawImage(jar,0,0,1460,973);
    return [body,detail];
  }

  // Mapa de relieve periódico. Las protuberancias elípticas representan
  // fragmentos de fruta, burbujas pequeñas y semillas bajo la superficie.
  function pulp() {
    const w=320, h=960, count=w*h, data=new Uint8Array(count*4);
    const depth=new Float32Array(count), tone=new Float32Array(count);
    const slope=new Uint8Array(count*2);
    let seed=34127;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function bump(cx,cy,rx,ry,angle,amp,light,kernel=0) {
      const cs=Math.cos(angle), sn=Math.sin(angle);
      const ex=Math.ceil(Math.abs(rx*cs)+Math.abs(ry*sn)),ey=Math.ceil(Math.abs(rx*sn)+Math.abs(ry*cs));
      for (let y=-ey;y<=ey;y++) {
        const row=((cy+y+h)%h)*w;
        for(let x=-ex;x<=ex;x++) {
          const u=(x*cs-y*sn)/rx,v=(x*sn+y*cs)/ry;
          const f=1-u*u-v*v;
          if(f<=0)continue;
          const i=row+((cx+x+w)%w);
          const t=f*f;
          depth[i]+=t*amp;
          tone[i]+=t*light;
          if(kernel) data[4*i+kernel]=Math.max(data[4*i+kernel],Math.min(255,450*f));
        }
      }
    }
    function layer(n,size,stretch,tilt,amp,tint) {
      for(let i=0;i<n;i++) {
        const r=size*(.35+.65*rnd()), amount=rnd()-.43;
        bump(~~(rnd()*w),~~(rnd()*h),r,r*(1+rnd()*stretch),tilt*(rnd()-.5),amp*amount,(rnd()-.42)*tint);
      }
    }
    layer(56,74,.86,1.3,26,176);
    layer(220,28,1.8,1.1,7.8,81);
    layer(1100,12,1.7,1.5,1.3,46);
    layer(4800,4,.85,2,.22,31);
    for(let i=0;i<104;i++){
      const x=~~(rnd()*w), y=~~(rnd()*h), size=.5+.62*rnd(), angle=(rnd()-.5)*2.6;
      bump(x,y,size*6,size*9,angle,1.4,-61);
      bump(x,y,size*2.75,size*4.8,angle,.64,13,2);
    }
    for(let i=0;i<340;i++){
      const x=~~(rnd()*w), y=~~(rnd()*h), r=.65+2.6*Math.pow(rnd(),2);
      bump(x,y,r,r*1.24,0,.39,-22,3);
    }
    for(let i=0;i<count;i++){
      const prev=(i%w===0)?i+w-1:i-1, next=(i%w===w-1)?i-w+1:i+1;
      slope[2*i]=Math.round(255*clamp(.5+.34*(depth[prev]-depth[next])));
      slope[2*i+1]=Math.round(255*clamp(.5+.34*(depth[(i+count-w)%count]-depth[(i+w)%count])));
      data[4*i]=Math.round(255*clamp(.5+depth[i]/56));
      data[4*i+1]=Math.round(255*clamp(.5+tone[i]/255));
    }
    return {w,h,data,slope};
  }

  const vertex=`#version 300 es
    uniform vec4 region;
    out vec2 p;
    void main() {
      vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      p=region.xy+region.zw*vec2(uv.x,1.-uv.y);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    uniform sampler2D toast, jar, pulpMap, slopeMap;
    uniform vec2 end;
    uniform vec3 drop;
    uniform float phase, land, cut, pixel;
    in vec2 p;
    out vec4 color;

    float sat(float x){return clamp(x,0.,1.);}
    float strip(vec2 q,vec2 size){vec2 s=q/size;return exp(-dot(s,s));}

    void main(){
      float L=max(end.y,.001), h=L-p.y;
      float neck=cut*cut*(L+.36)-.20;
      float d=p.y-neck, t=sat(p.y/L);
      if(h<-.02||d<-.28)discard;

      // El material es mou respecte de la càmera. Les bosses de polpa
      // eixamplen el doll i deixen una zona estreta al darrere.
      float contact=smoothstep(0.,.26,land);
      float mass=smoothstep(.0,.79,L+.09)*(1.-smoothstep(.89,1.,cut));
      float feed=8.6*phase+.21*sin(phase*11.)+1.32*land+.69*cut;
      float v=-h*(.78+.22*(1.-t))-feed;
      float travel=1.-pow(max(0.,1.-t),1.68);
      float sway=.095*sin(v*1.94+.5)+.05*sin(v*3.35+1.4);
      float center=end.x*travel+sway*sin(t*3.141593);
      center+=.112*(1.-contact)*sin(h*3.4+phase*18.)*exp(-h)*mass;
      center+=.195*contact*exp(-h*1.4)*sin(h*3.1+land*6.28);
      float sp=.5*(p.y+sqrt(p.y*p.y+.009));
      float joint=smoothstep(.03,.78,L)*(1.-smoothstep(.0,.16,cut));
      center-=.158*joint*exp(-sp*3.);
      center=mix(center,end.x+.072*sin(3.2*h+phase*18.)*(1.-contact),drop.x*(1.-smoothstep(.82,2.38,h)));
      float q=p.x-center;
      float root=d-joint*.46*(q+.18)*exp(-sp*1.6);
      if(root<0.)discard;
      float pulse=.5+.5*sin(v*2.35+.53*sin(v*4.1));
      float lump=pow(pulse,2.4);
      float rad=(.47+.235*lump)*pow(1.+1.8*sp,-.349);
      rad+=.19*exp(-sp*3.2)*(1.-smoothstep(0.,.4,cut));
      rad*=1.+.059*sin(6.43*v-.41)+.034*sin(11.9*v+1.);
      float bulb=mix(.545+.059*sin(feed*2.23),.716,contact);
      float cap=mix(.58,.235,contact);
      float head=1.-smoothstep(cap*.68,cap+1.18-.64*contact,h);
      float narrow=exp(-pow(abs(h-1.42-.2*sin(feed*2.)),2.)*3.);
      rad=mix(rad,bulb,head*head);
      rad*=1.-narrow*(.26+.2*sin(feed*2.))*(1.-contact);
      rad*=1.-.19*joint*exp(-sp*2.);
      float tail=smoothstep(.0,.63,cut);
      rad*=mix(1.,.16+.84*smoothstep(.0,1.52,d),tail);
      rad+=tail*.18*exp(-pow(abs(d-.21)*4.7,2.));
      rad*=mass;
      float bottom=sqrt(max(.0,1.-pow(max(0.,1.-h/(cap*1.18)),2.22)));
      float top=sqrt(max(.0,1.-pow(max(0.,1.-root/(.22+joint*.34)),2.62)));
      float radius=rad*top*bottom;
      // La tensió superficial arrodoneix els dos extrems quan el coll es trenca.
      if(drop.x>0. && h<3.6){
        float offset=h-drop.y-drop.z;
        float headR=mix(.498,.714,contact);
        float axis=sat(h/drop.y);
        float bead=headR*sqrt(4.*axis*(1.-axis))*(1.14-.42*axis+.026*sin(h*7.));
        float endCap=sqrt(max(0.,1.-pow(max(0.,1.-offset/.355),2.)));
        float thread=mix(.276,radius,smoothstep(.16,1.34,offset))*endCap;
        radius=mix(radius,max(bead,thread),drop.x);
      }
      if(radius<.001)discard;
      if(abs(q)>radius+.09)discard;

      // Las coordenadas de la fotografía siguen el material en movimiento.
      float a=q/max(radius,.035);
      float u=q+.098*a*abs(a)+.056*sin(v*1.5);
      vec2 uv=vec2(u,v);
      vec2 reliefUV=uv/vec2(1.34,4.02)+vec2(.31,.43);
      vec4 tex=texture(pulpMap,reliefUV);
      vec2 slopes=texture(slopeMap,reliefUV).rg-.5;
      float bump=(tex.r-.50)*.192;
      vec2 sampleUV=uv+vec2(.06*sin(v*3.1),.065*sin(4.8*u+v)) + bump;
      vec3 fruit=texture(toast,sampleUV/vec2(.825,2.4)+vec2(.32,.44)).rgb;
      vec3 garnish=texture(jar,sampleUV/vec2(.49,3.8)+vec2(.36,.1)).rgb;
      float edge=radius+bump*min(1.,radius*4.)*.52-abs(q);
      float coverage=smoothstep(-pixel,pixel,edge);
      float z=sqrt(max(.00003,radius*radius-q*q));
      vec3 normal=normalize(vec3(vec2(-dFdx(z),dFdy(z))/pixel+slopes,1.));
      if(coverage<=.0)discard;

      // La pulpa es más oscura en el centro y translúcida a contraluz.
      float variation=tex.g-.5;
      vec3 base=fruit*.78+garnish*.214;
      base+=vec3(.072,.009,.006)+variation*vec3(.52,.092,.032);
      float transmission=smoothstep(.12,1.,abs(a));
      float light=max(0.,dot(normal,vec3(-.68,-.34,.65)));
      base*=.686+.419*light+.28*transmission;
      base+=vec3(.091,.019,.005)*transmission;
      base+=vec3(.046,.006,.0)*max(.0,a);
      base=mix(base,vec3(.96,.58,.23)*(.57+.57*tex.g),tex.b*.74);
      base+=tex.a*vec3(.19,.068,.04);
      base*=.56+.44*smoothstep(.0,.048,edge);
      base*=.75+.25*smoothstep(-.05,.30,p.y);

      // Reflejos de dos ventanas y una línea de luz en el borde del vidrio.
      vec2 n=normal.xy;
      float gloss=strip(n+vec2(.48,.16),vec2(.094,.27))*.35
          +strip(n+vec2(.51,.13),vec2(.03,.25))*.69
          +strip(n+vec2(.29,.25),vec2(.075,.072))*.67
          +strip(n-vec2(.78,-.16),vec2(.057,.16))*.68
          +strip(n-vec2(.21,.57),vec2(.36,.073))*.34
          +strip(n-vec2(-.88,-.14),vec2(.036,.265))*.43;
      gloss*=.27+.73*smoothstep(.0,.012,edge);
      gloss+=pow(1.-normal.z,4.)*.20;
      // Finestra allargada, vora translúcida i reflexos curts sobre la polpa.
      float streak=.36*strip(vec2(a+.43+.065*sin(v*4.),0.),vec2(.073,1.))*(.69+.31*sin(v*9.));
      float side=.32*strip(vec2(a-.79+.054*sin(v*3.1),0.),vec2(.043,1.));
      float bounce=.064*pow(sat(abs(a)),3.)+.036*(1.-sat(radius*2.));
      vec3 lit=base*vec3(1.05,.97,.935)+vec3(1.,.162,.046)*bounce
               +vec3(1.,.943,.896)*(.85*gloss+.34*(side+streak));
      lit*=1.-.22*contact*(1.-smoothstep(.02,.59,h));
      lit*=1.-.19*joint*(1.-smoothstep(.0,.68,sp));
      coverage*=1.-smoothstep(.0,.078,land)*(1.-smoothstep(.0,.49,h));
      coverage*=1.-.48*joint*(1.-smoothstep(.0,.28,root));
      color=vec4(min(lit,vec3(1.))*coverage,coverage);
    }`;

  function renderer(textures) {
    const height=128*Math.max(3,Math.min(12,Math.ceil(innerHeight*devicePixelRatio/128)));
    const surface=canvas(Math.ceil(height*.75/128)*128,height);
    const gl=surface.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u={};
    for(const name of ['region','phase','cut','end','pixel','land','drop'])u[name]=gl.getUniformLocation(program,name);
    const relief=pulp();
    ['toast','jar','pulpMap','slopeMap'].forEach((name,i)=>{
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      const wrap=i>=2?gl.REPEAT:gl.MIRRORED_REPEAT;
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      if(i===3)gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,relief.w,relief.h,0,gl.RG,gl.UNSIGNED_BYTE,relief.slope);
      else if(i===2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,relief.w,relief.h,0,gl.RGBA,gl.UNSIGNED_BYTE,relief.data);
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textures[i]);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program,name),i);
    });
    // Fuerza la compilación real antes de que el visitante alcance la caída.
    gl.viewport(0,height-128,128,128);
    gl.uniform4f(u.region,-.1,.2,.2,.2);
    gl.uniform2f(u.end,0,1.2);
    gl.uniform1f(u.pixel,.2/128);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.flush();
    canvas(128,128).getContext('2d').drawImage(surface,0,0);
    return function draw(ctx,{x,y,endX,endY,width,phase,land,cut,drop}){
      if(gl.isContextLost())return false;
      const m=ctx.getTransform(), L=(endY-y)/width, dx=(endX-x)/width;
      let left=Math.min(0,dx)-1, top=cut*cut*(L+.36)-.5;
      let right=Math.max(0,dx)+1, bottom=L+.02;
      if(!m.b&&!m.c&&m.a>0&&m.d>0){
        left=Math.max(left,(-m.e/m.a-x)/width-.02);
        right=Math.min(right,((ctx.canvas.width-m.e)/m.a-x)/width+.02);
        top=Math.max(top,(-m.f/m.d-y)/width-.02);
        bottom=Math.min(bottom,((ctx.canvas.height-m.f)/m.d-y)/width+.02);
      }
      if(right<=left||bottom<=top)return true;
      const scale=Math.min(600,width*Math.hypot(m.a,m.b),2000/(right-left),2000/(bottom-top));
      const w=Math.ceil((right-left)*scale), h=Math.ceil((bottom-top)*scale);
      if(surface.width<w)surface.width=Math.ceil(w/128)*128;
      if(surface.height<h)surface.height=Math.ceil(h/128)*128;
      gl.viewport(0,surface.height-h,w,h);
      gl.uniform4f(u.region,left,top,w/scale,h/scale);
      gl.uniform2f(u.end,dx,L);
      gl.uniform1f(u.phase,phase);
      gl.uniform1f(u.land,land);
      gl.uniform1f(u.cut,cut);
      gl.uniform3fv(u.drop,drop);
      gl.uniform1f(u.pixel,1/scale);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,3);
      ctx.drawImage(surface,0,0,w,h,x+left*width,y+top*width,w*width/scale,h*width/scale);
      return true;
    };
  }

  // Sin WebGL se calcula el mismo relieve en un cilindro de referencia una
  // sola vez. No se leen los píxeles de fotos bloqueadas por el protocolo local.
  function ribbon([fruit,jar]){
    const {w,h,data,slope}=pulp(), sheet=canvas(w,h+64), ctx=sheet.getContext('2d');
    const overlay=canvas(w,h).getContext('2d'), pixels=overlay.createImageData(w,h);
    for(let i=0;i<2;i++){
      ctx.save();
      if(i) {ctx.translate(0,h);ctx.scale(1,-1)}
      ctx.drawImage(fruit,0,0,w,h/2);
      ctx.globalAlpha=.31;
      ctx.drawImage(jar,0,0,w,h/2);
      ctx.restore();
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x, q=(2*x+1)/w-1;
      const dx=q/Math.sqrt(1-q*q)+slope[2*i]/255-.5, dy=slope[2*i+1]/255-.5;
      const norm=1/Math.sqrt(1+dx*dx+dy*dy), nx=norm*dx, ny=norm*dy;
      const light=.56*Math.exp(-((nx+.505)**2*589+ny*ny*16))+
                  .36*Math.exp(-((nx+.48)**2*96+(ny+.16)**2*12))+
                  .51*Math.exp(-((nx-.78)**2*250+(ny+.15)**2*21))+
                  .34*Math.exp(-((nx+.3)**2*213+(ny+.21)**2*151));
      const pip=data[4*i+2]/255, tone=data[4*i+1]/255;
      const back=.12+.21*q*q+.25*tone;
      pixels.data[4*i]=Math.min(255,235*light+275*back+115*pip);
      pixels.data[4*i+1]=Math.min(255,246*light+14*back+118*pip);
      pixels.data[4*i+2]=Math.min(255,240*light+12*back+55*pip);
      pixels.data[4*i+3]=255*clamp(.24+light*.77+.5*pip);
    }
    overlay.putImageData(pixels,0,0);
    ctx.drawImage(overlay.canvas,0,0);
    ctx.drawImage(sheet,0,0,w,64,0,h,w,64);
    return sheet;
  }
  function draw2D(ctx,{x,y,endX,endY,width,phase,land,cut,drop},sheet){
    const length=(endY-y)/width, dx=(endX-x)/width, neck=cut*cut*(length+.36)-.2;
    const mass=ease((length+.09)/.79)*(1-ease((cut-.89)/.11));
    if(mass<=0||neck>=length)return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(width,width);
    const count=Math.max(32,Math.min(700,Math.ceil((length-neck)*width/2)));
    const contact=ease(land/.26), cap=.58-.345*contact;
    const curve=[];
    for(let j=0;j<=count;j++) {
      const py=neck+j/count*(length-neck), h=length-py, d=py-neck, t=clamp(py/length);
      const feed=8.6*phase+.21*Math.sin(phase*11)+1.32*land+.69*cut;
      const v=-h*(1-.22*t)-feed;
      const sway=.095*Math.sin(v*1.94+.5)+.05*Math.sin(v*3.35+1.4);
      let cx=dx*(1-Math.pow(1-t,1.68))+sway*Math.sin(t*Math.PI)+.112*(1-contact)*Math.sin(h*3.4+phase*18)*Math.exp(-h)*mass+.195*contact*Math.exp(-h*1.4)*Math.sin(3.1*h+land*6.28);
      const lump=(.5+.5*Math.sin(v*2.35+.53*Math.sin(4.1*v)))**2.4;
      const core=(.47+.235*lump)*Math.pow(1+1.8*Math.max(0,py),-.349)+.19*Math.exp(-Math.max(0,py)*3.2)*(1-ease(cut/.4));
      const bulb=(1-ease((h-.68*cap)/(.32*cap+1.18-.64*contact)))**2;
      const necking=Math.exp(-((h-1.42-.2*Math.sin(feed*2))**2)*3);
      const round=s=>Math.sqrt(1-clamp(1-s)**2.32);
      const squash=1-necking*(.26+.2*Math.sin(feed*2))*(1-contact);
      const R=(1-bulb)*core*(1+.059*Math.sin(6.43*v-.41)+.034*Math.sin(11.9*v+1))+bulb*((.545+.059*Math.sin(feed*2.23))*(1-contact)+.716*contact);
      const tail=ease(cut/.63);
      let r=(R*squash*(1-.84*(1-ease(d/1.52))*tail)+tail*.18*Math.exp(-(((d-.21)*4.7)**2)))*mass*round(h/(cap*1.18))*round(d/.22);
      if(drop[0]>0 && h<3.6){
        const offset=h-drop[1]-drop[2];
        const axis=clamp(h/drop[1]);
        const bead=(.498+.216*contact)*Math.sqrt(4*axis*(1-axis))*(1.14-.42*axis+.026*Math.sin(h*7));
        const endCap=Math.sqrt(1-clamp(1-offset/.355)**2);
        const thread=(.276+(r-.276)*ease((offset-.16)/1.18))*endCap;
        r+=drop[0]*(Math.max(bead,thread)-r);
        cx+=drop[0]*(1-ease((h-.82)/1.56))*(dx+.072*Math.sin(3.2*h+phase*18)*(1-contact)-cx);
      }
      curve.push([cx,py,r,v]);
    }
    ctx.beginPath();
    for(const [cx,py,r] of curve)ctx.lineTo(cx-r,py);
    for(let i=count;i>=0;i--){const [cx,py,r]=curve[i];ctx.lineTo(cx+r,py)}
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle='#8c0407';
    ctx.fill();
    const pad=1.4/width;
    for(let i=0;i<count;i++){
      const [cx,py,r,v]=curve[i], dh=curve[i+1][1]-py;
      if(r<=.001)continue;
      const sy=((v*200+407)%960+960)%960;
      ctx.drawImage(sheet,0,sy,320,Math.min(64,(dh+pad)*200),cx-r-pad,py,2*r+2*pad,dh+pad);
    }
    ctx.restore();
  }

  window.crearFlujo=function(fotoTostada,fotoTarro){
    const textures=samples(fotoTostada,fotoTarro);
    let render=null;
    try {render=renderer(textures)} catch { /* Algunos navegadores aíslan las imágenes locales. */ }
    let sheet=render?null:ribbon(textures);
    return (ctx,params)=>{
      const options={phase:0,land:0,cut:0,...params};
      if(options.width<=0||options.endY<=options.y||options.cut>=1)return;
      // Tant en WebGL com en Canvas, la primera gota s'allibera, toca el pa
      // i s'aplana abans que la resta del doll s'hi torni a unir.
      const {phase,land}=options;
      const pinch=ease((phase-.498)/.125)*(1-ease((phase-.785)/.055));
      // Al tocar el pa, la gota es comprimeix de pressa i recupera una mica
      // d'altura abans d'unir-se al flux continu.
      const compress=ease(land/.095),settle=ease((land-.095)/.15);
      const height=1.52-.278*ease((phase-.64)/.1)-1.025*compress+.093*settle;
      const gap=.88*ease((phase-.623)/.117)*(1-ease(land/.29))+.54*compress*(1-settle);
      options.drop=[pinch,height,gap];
      if(render&&render(ctx,options))return;
      render=null;
      sheet ||= ribbon(textures);
      draw2D(ctx,options,sheet);
    };
  };
})();
