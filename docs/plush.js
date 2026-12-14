/* Super ZaiZai. An original interactive interpretation of the product diagram.
   Local mesh data only. Nothing is recorded or transmitted. */
(() => {
'use strict';
const inWorker=typeof document==='undefined';
const card=!inWorker && document.querySelector('[data-zai]');
if(!inWorker && (!card || !card.querySelector('.zz-head') || !window.WebGL2RenderingContext ||
   !window.IntersectionObserver || !window.ResizeObserver || matchMedia('(forced-colors:active)').matches)) return;
const {sin,cos,PI,sqrt,pow,abs}=Math,TAU=2*PI;
const V=(x,y,z)=>[x,y,z];
const plus=(a,b)=>V(a[0]+b[0],a[1]+b[1],a[2]+b[2]);
const minus=(a,b)=>V(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const mul=(a,s)=>V(a[0]*s,a[1]*s,a[2]*s);
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>V(a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]);
const mix=(a,b,t)=>plus(mul(a,1-t),mul(b,t));
const Y=(a,t)=>V(cos(t)*a[0]+sin(t)*a[2],a[1],-sin(t)*a[0]+cos(t)*a[2]);
const Z=(a,t)=>V(cos(t)*a[0]-sin(t)*a[1],sin(t)*a[0]+cos(t)*a[1],a[2]);

function sew() {
  let seed=4754;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const points=[],indices=[],fibers=[],stride=11;
  const coat=[.215,.196,.263],ink=[.135,.128,.19],rose=[1,.688,.802],
    pink=[.965,.486,.64],velvet=[.92,.372,.555],cream=[1,.904,.933];
  const BODY=0,HEAD=1,EAR=2,WING=4,ARM=6;
  const FABRIC=0,PLASTIC=1,IRIS=2,SPARKLE=3,THREAD=4,FUR=5,RIM=6;

  // Sample an oriented patch. Each tuft is fixed to a triangle rather than
  // screen coordinates so the fabric rotates with the character.
  function patch(f,nu,nv,color,group=BODY,material=FABRIC,side=1,hairs=0) {
    const start=points.length/stride;
    for(let j=0;j<=nv;j++) {
      const v=j/nv;
      for(let i=0;i<=nu;i++) {
        const u=i/nu;
        const p=f(u,v);
        const a=f(Math.max(0,u-.00015),v),b=f(Math.min(1,u+.00015),v);
        const c=f(u,Math.max(0,v-.00015)),d=f(u,Math.min(1,v+.00015));
        let n=mul(unit(cross(minus(b,a),minus(d,c))),side);
        const shade=typeof color==='function'?color(u,v,p):color;
        points.push(...p,...n,...shade,group,material);
        if(i&&j) {
          const k=start+j*(nu+1)+i,l=k-nu-1;
          indices.push(l-1,l,k,l-1,k,k-1);
        }
      }
    }
    for(let i=0;i<hairs;i++) {
      const u=random()*nu,v=random()*nv;
      const k=start+Math.floor(v)*(nu+1)+Math.floor(u),s=u%1,t=v%1;
      if ((group===EAR||group===EAR+1) && color===ink) {
        const height=(v/nv-.195)/.667;
        if(height>0 && height<1 && Math.min(u/nu,1-u/nu)*TAU<1.13*pow(sin(PI*height),.367))continue;
      }
      const at=d=>{
        const o=k*stride+d,j=o+(nu+1)*stride;
        return (points[o]*(1-s)+points[o+stride]*s)*(1-t)+(points[j]*(1-s)+points[j+stride]*s)*t;
      };
      const p=V(at(0),at(1),at(2)),n=V(at(3),at(4),at(5));
      const col=mul(V(at(6),at(7),at(8)),.7+random()*.44);
      const length=col[0]>.52?.48:1;
      const tip=plus(p,mul(plus(mul(n,.012+.022*random()),V((random()-.5)*.032,-random()*.03,(random()-.5)*.025)),length));
      fibers.push(...minus(p,mul(n,.004)),...n,...col,group,FUR,...tip,...n,...mul(col,1.25),group,FUR);
    }
  }

  function round(p,r,power=2) {
    let k=power===2?1:pow(pow(abs(p[0]),power)+pow(abs(p[1]),power)+pow(abs(p[2]),power),-1/power);
    return V(r[0]*p[0]*k,r[1]*p[1]*k,r[2]*p[2]*k);
  }
  function ball(center,r,color,group=BODY,options={}) {
    const {bend,material,exponent=2,n=36,hairs=0}=options;
    patch((u,v)=>{
      const a=u*TAU,b=(v-.5)*(PI-.0001);
      let p=round(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),r,exponent);
      return plus(center,bend?bend(p):p);
    },n,Math.ceil(n*.62),color,group,material,1,hairs);
  }
  function tube(path,r,color,group,count=25,sides=7) {
    patch((u,v)=>{
      const center=path(v);
      const t=unit(minus(path(Math.min(1,v+.002)),path(Math.max(0,v-.002))));
      const a=unit(cross(t,Math.abs(t[2])>.98?[0,1,0]:[0,0,1])),b=cross(t,a);
      const radius=typeof r==='function'?r(v):r;
      return plus(center,mul(plus(mul(a,cos(TAU*u)),mul(b,sin(TAU*u))),radius));
    },sides,count,color,group,THREAD);
  }
  function stitches(path,count,r,col,group) {
    for(let i=0;i<count;i++)tube(t=>path((i+t*.56)/count),t=>r*(.6+.4*sin(PI*t)),col,group,3,5);
  }
  function front(x,y,center,r,n) {
    const dx=abs((x-center[0])/r[0]),dy=abs((y-center[1])/r[1]);
    return center[2]+r[2]*pow(Math.max(.0001,1-pow(dx,n)-pow(dy,n)),1/n);
  }

  const hc=[0,.47,.03],hr=[1.115,.819,.843],bc=[0,-.642,-.071],br=[.759,.748,.653];
  const face=(x,y,d=0)=>V(x,y,front(x,y,hc,hr,2.45)+d);
  const body=(x,y,d=0)=>V(x,y,front(x,y,bc,br,2.2)+d);
  ball(hc,hr,(u,v,p)=>{
    const eye=((abs(p[0])-.504)/.364)**2+((p[1]-.5)/.428)**2;
    const shade=p[2]>.37?Math.min(1,.41+.47*eye):1;
    return mul(coat,shade*(.87+.13*v));
  },HEAD,{n:88,exponent:2.45,hairs:30900});
  ball(bc,br,(u,v,p)=>mul(coat,.42+.58*Math.min(1,abs(p[1]+.14)*1.93)),BODY,{exponent:2.2,n:60,hairs:13400});

  // A rose inset, with an embroidered edge following the belly's curvature.
  const bib=(u,v)=>body(.482*cos(u*TAU)*v,-.744+.448*sin(u*TAU)*v,.016+.038*(1-v*v));
  patch(bib,66,15,(u,v,p)=>mul(rose,.94+.06*sin(v*PI)-.11*Math.max(0,1+p[1]*2)),BODY,FABRIC,-1,3800);
  stitches(t=>plus(bib(t,.897),[0,0,.012]),36,.0085,velvet,BODY);

  // The center seam and stitched Super ZaiZai emblem are visible when turned around.
  const seam=t=>V(0,.47+.814*cos(t*PI),.03-hr[2]*pow(Math.max(0,1-pow(abs(cos(t*PI)),2.45)),1/2.45)-.004);
  tube(seam,.013,ink,HEAD,45);
  for(const s of [-1,1]) stitches(t=>plus(seam(t),[s*.02,0,-.007]),48,.0063,[.321,.288,.366],HEAD);

  const back=(x,y)=>V(x,y,-.142-front(x,y,bc,br,2.2)-.03);
  const stitch=[.83,.72,1];
  tube(t=>back(.215*cos(PI*t),-.683+.22*sin(PI*t)),.021,stitch,BODY,38);
  for(const s of [-1,1])tube(t=>back(s*.215,-.683-.197*t),.021,stitch,BODY);
  tube(t=>back(.215*(2*t-1),-.88-.036*abs(sin(5*PI*t))),.021,stitch,BODY,62);
  ball(back(0,-.627),[.062,.062,.027],stitch,BODY,{n:22});
  tube(t=>back(.174*t-.087,-.707-.035*sin(t*PI)),.017,stitch,BODY);
  for(let i=0;i<2;i++){
    const s=i===0?-1:1;
    // Tapered ears, with a second curved panel let into each ear.
    function ear(angle,t,depth=0) {
      const r=pow(Math.max(.00005,1-t),.604)*(.49+.049*sin(t*PI));
      const a=sin(angle)*(r+depth);
      return V(s*(.646+.606*t+.074*sin(t*PI)+.84*a),.758+.816*t-.544*a,
        .024+.08*t+cos(angle)*(.636*r+depth));
    }
    patch((u,v)=>ear(TAU*u,v),44,29,ink,EAR+i,FABRIC,s,4100);
    const inset=(u,v)=>ear((u-.5)*2.23*pow(Math.max(.0001,sin(v*PI)),.367),.195+.667*v,.014);
    patch(inset,21,24,(u,v)=>mix(velvet,rose,pow(sin(PI*u)*sin(PI*v),.6)),EAR+i,FABRIC,s,900);
    for(const t of [.08,.92]) stitches(v=>plus(inset(t,.17+.74*v),[0,0,.009]),11,.007,pink,EAR+i);
    // Sitting paws. Each pad and toe has its own raised surface.
    const foot=[s*.619,-1.039,.363], tilt=p=>Z(Y(p,s*.36),-s*.345);
    ball(foot,[.316,.357,.348],coat,BODY,{bend:tilt,n:45,hairs:3900});
    const pad=(x,y,z,r,col)=>ball(plus(foot,tilt([x,y,z])),r,col,BODY,{bend:tilt,n:29});
    pad(0,0,.271,[.238,.268,.101],rose);
    pad(0,-.066,.364,[.111,.088,.031],pink);
    for(let k=-1;k<=1;k++) pad(.105*k,.115-.036*abs(k),.352,[.044,.052,.026],cream);
    ball([s*.71,-.529,.123],[.206,.38,.229],ink,ARM+i,
      {bend:p=>Z(p,s*.33),hairs:3000,n:38});

    // Glossy safety eyes with an inset rose pupil and two catchlights.
    const eye=[s*.511,.493,.76];
    const tiltEye=p=>Y(p,s*.309);
    function bead(x,y,z,r,col,material,n) {
      ball(plus(eye,tiltEye([x,y,z])),r,col,HEAD,{material,bend:tiltEye,n});
    }
    bead(0,0,0,[.338,.385,.154],[.08,.068,.106],RIM,54);
    bead(0,0,.028,[.306,.35,.192],[.058,.047,.099],PLASTIC,55);
    bead(-s*.012,-.009,.215,[.074,.092,.011],pink,IRIS,31);
    bead(-s*.012-.019,.023,.226,[.025,.031,.007],cream,SPARKLE,18);
    bead(-.098,.157,.191,[.039,.044,.018],cream,SPARKLE,24);
    // A stitched smile.
    tube(t=>face(s*.113*t,.171-.165*t+.108*t*t,.027),t=>.014*(1-.17*t),[.041,.03,.066],HEAD);
    // Lightly padded bat wings with a scalloped silhouette and piped edges.
    const frame=[
      [[.54,-.27],[.93,.104],[1.47,.01],[1.65,-.531]],
      [[1.65,-.531],[1.428,-.47],[1.32,-.652],[1.359,-.842]],
      [[1.359,-.842],[1.088,-.64],[.91,-.863],[.816,-1.015]],
      [[.816,-1.015],[.606,-.834],[.47,-.591],[.54,-.27]]
    ];
    const wingPoint=(x,y,bump)=>V(s*x,y,-.262-.22*(x-.61)+.12*(y+.4)+bump);
    const outline=t=>{
      let j=Math.min(3,Math.floor(t*4)),k=t*4-j;
      const [a,b,c,d]=frame[j],l=1-k;
      const val=m=>l*l*l*a[m]+3*l*l*k*b[m]+3*l*k*k*c[m]+k*k*k*d[m];
      return wingPoint(val(0),val(1),0);
    };
    const center=wingPoint(.967,-.451,0);
    for(const side of [-1,1]) patch((u,v)=>plus(mix(center,outline(u),v),[0,0,.081*side*sqrt(1-v*v)]),76,14,
      (u,v)=>mix(rose,pink,v*v),WING+i,FABRIC,side*s,680);
    tube(outline,.026,velvet,WING+i,94);
    for(const n of [1,2,3])tube(t=>{
      const p=mix(wingPoint(.667,-.303,.068),outline(n*.25),t);
      return plus(p,[0,.115*4*t*(1-t),.069*sin(t*PI)]);
    },t=>.025-.015*t,velvet,WING+i,28);
  }
  // Heart-shaped velvet nose, fitted to the curved face.
  const heart=(u,v)=>{
    const t=TAU*u;
    const y=13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t);
    return face(.13*pow(abs(sin(t)),3)*Math.sign(sin(t))*v,.279+.0068*y*v,.027+.043*sqrt(1-v*v));
  };
  patch(heart,64,12,pink,HEAD,FABRIC);
  return {points:new Float32Array(points),indices:new Uint32Array(indices),fibers:new Float32Array(fibers)};
}


// Build vertices away from the scroll and pointer event loop, then transfer
// the three typed arrays once. File previews can also run without workers.
if(inWorker){
  const data=sew();
  self.postMessage(data,[data.points.buffer,data.indices.buffer,data.fibers.buffer]);
  return;
}
const source=document.currentScript?.src;
async function geometry(){
  if(!source || !window.Worker || location.protocol==='file:')return sew();
  let worker;
  try{
    worker=new Worker(source,{name:'Super ZaiZai geometry'});
    return await new Promise((resolve,reject)=>{
      worker.onmessage=e=>resolve(e.data);
      worker.onmessageerror=reject;
      worker.onerror=e=>{e.preventDefault();reject(e)};
    });
  }catch{
    return sew();
  }finally{
    worker?.terminate();
  }
}

const vertex=`#version 300 es
layout(location=0)in vec3 position;
layout(location=1)in vec3 norm;
layout(location=2)in vec3 dye;
layout(location=3)in vec2 attributeIds;
uniform vec4 scene;
uniform vec4 action;
out vec3 point, color, normal, local;
flat out int material;
mat2 turn(float a) {
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
void main(){
  int part=int(attributeIds.x);
  material=int(attributeIds.y);
  vec3 p=position,n=norm;
  local=position;
  float mirror=part%2==0?-1.:1.;
  if(part==2||part==3) {
    vec2 joint=vec2(mirror*.747,.877);
    mat2 twitch=turn(mirror*action.y);
    p.xy=twitch*(p.xy-joint)+joint;
    n.xy=twitch*n.xy;
  }
  if(part>=1 && part<=3) {
    mat2 tilt=turn(.064+action.x);
    p.xy=tilt*(p.xy-vec2(0.,.24))+vec2(0.,.24);
    n.xy=tilt*n.xy;
    p.y+=.028*action.w;
  }
  if(part==4||part==5) {
    mat2 flap=turn(mirror*action.z);
    vec2 joint=vec2(mirror*.56,-.245);
    p.xz=flap*(p.xz-joint)+joint;
    n.xz=flap*n.xz;
  }
  if(part==7) {
    vec2 shoulder=vec2(.668,-.337);
    p.z+=.29*action.w;
    mat2 wave=turn(action.w*1.13);
    p.xy=wave*(p.xy-shoulder)+shoulder;
    n.xy=wave*n.xy;
  }
  mat2 yaw=turn(-scene.x),pitch=turn(scene.y);
  p.xz=yaw*p.xz;n.xz=yaw*n.xz;
  p.yz=pitch*p.yz;n.yz=pitch*n.yz;
  normal=n;point=p;color=dye;
  gl_Position=vec4(p.x*scene.z,(p.y-.077)*scene.w,-p.z*.22,1.-p.z/9.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 point,color,normal,local;
flat in int material;
out vec4 pixel;
float noise(vec3 p) {
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float nearSpot(vec3 r,vec3 direction,float sharpness){
  return pow(max(0.,dot(r,normalize(direction))),sharpness);
}
void main(){
  vec3 n=normalize(normal),v=normalize(vec3(0.,0.,9.)-point);
  vec3 light=normalize(vec3(-.56,.913,.66));
  vec3 lilac=vec3(.63,.62,1.),rose=vec3(1.,.595,.787);
  vec3 r=reflect(-v,n);
  float dotNV=clamp(dot(n,v),0.,1.);
  float rim=pow(1.-dotNV,2.8);
  float key=clamp((dot(n,light)+.37)*.74,0.,1.);
  float bounce=max(0.,-n.y);
  vec3 c;
  if(material==1 || material==6) {
    // Glossy resin has a broad window reflection and smaller catchlights.
    float band=smoothstep(.57,1.,r.y);
    float sheen=nearSpot(r,vec3(-.68,1.,.3),16.);
    float softbox=nearSpot(r,vec3(.86,.54,.55),24.);
    c=color*(.56+.53*key)+vec3(.161,.157,.205)*band;
    c+=vec3(.87,.90,1.)*(.22*sheen+.84*nearSpot(r,vec3(-.59,.83,.73),160.));
    c+=lilac*.17*softbox+.26*rim*rose+.11*pow(max(0.,-r.y),3.)*lilac;
    if(material==6)c=mix(c,color*.61,.59);
  } else if(material==3) {
    c=vec3(1.,.985,1.);
  } else if(material==2) {
    c=color*vec3(1.,1.06,1.09)+.26*bounce;
  } else {
    float fiber=noise(floor(local*430.));
    float tuft=noise(floor(local*125.));
    float textureWeight=material==4?.28:1.;
    float cloth=((fiber-.5)*.153+(tuft-.5)*.058)*textureWeight;
    vec3 irradiance=vec3(.53,.48,.56)+key*vec3(.59,.592,.6);
    irradiance+=vec3(.16,.113,.19)*bounce;
    c=color*(irradiance+cloth)+.021*key;
    float soft=pow(1.-dotNV,1.72);
    float fill=nearSpot(n,vec3(1.,.46,-.12),4.);
    float edge=nearSpot(n,vec3(-.76,.5,-.36),4.);
    c+=(.126*fill+.15*edge)*mix(rose,lilac,step(.0,-n.x));
    c+=soft*mix(lilac,rose,n.x*.5+.5)*(.10+.09*key);
    c+=key*key*vec3(.044,.041,.051);
    c*=.78+.22*smoothstep(-1.42,-.902,local.y);
    if(material==5)c+=.019;
  }
  pixel=vec4(c,1.);
}`;
function renderer(gl,{points,indices,fibers}) {
  const prog=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const scene=gl.getUniformLocation(prog,'scene'),action=gl.getUniformLocation(prog,'action');
  function buffer(type,data){
    gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
  }
  function array(vertices) {
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffer(gl.ARRAY_BUFFER,vertices);
    [3,3,3,2].forEach((count,i)=>{
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,count,gl.FLOAT,false,44,i*12);
    });
    return vao;
  }
  const surface=array(points);
  buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  const fur=array(fibers);
  const count=indices.length,strands=fibers.length/11;
  gl.enable(gl.DEPTH_TEST);
  return (x,y,pose)=>{
    const w=gl.canvas.width,h=gl.canvas.height,k=2*Math.min(w/3.78,h/3.82);
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(scene,x,y,k/w,k/h);
    gl.uniform4fv(action,pose);
    gl.bindVertexArray(surface);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
    gl.bindVertexArray(fur);gl.drawArrays(gl.LINES,0,strands);
  };
}

const head=card.querySelector('.zz-head');
const brand=head.querySelector('.zz-brand span'), brandText=brand.textContent;
const originalLabel=card.getAttribute('aria-label');
const views=document.createElement('div');
views.className='zz-views';
views.innerHTML=`
  <div class="zz-story" id="zai-story"></div>
  <div class="zz-scene" id="zai-model" hidden>
    <div class="zz-stage">
      <canvas tabindex="0" role="group" aria-label="3D concept of the Super ZaiZai plush character" aria-describedby="toy-controls"></canvas>
      <span hidden id="toy-controls">Drag or use the arrow keys to turn the toy. Press Home to reset the view or Enter to wave.</span>
    </div>
    <div class="zz-controls">
      <span class="zz-drag"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 36 36"><path d="M9 23C4.6 21.9 2 19.9 2 17.5c0-3.2 5.1-5.8 12-6.5m8 0c7 .7 12 3.3 12 6.5 0 3.7-7.2 6.7-16 6.7h-5"/><path d="m18 19.7-5 4.5 5 4.5M29 7l-6.8 4 4.4 5.5"/><path d="M18 6v10" stroke-dasharray="1.5 3"/></svg>Drag to rotate</span>
      <button type="button" class="zz-pose zz-wave"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.8 13.8 4.3 9.2A1.5 1.5 0 0 1 7.1 8l1.7 3.9-2.7-7a1.45 1.45 0 0 1 2.7-1.1l2.8 7L9.1 4a1.45 1.45 0 1 1 2.7-1l2.7 6.7-1.6-4.3a1.46 1.46 0 0 1 2.7-1l2.8 7.4 1-2.1c.9-1.7 3.4-.7 2.8 1.1L20 17a7.2 7.2 0 0 1-13.2.1Z"/><path d="M2 16a10 10 0 0 0 3.4 5M18.7 1.9a7.3 7.3 0 0 1 2.1 3.9"/></svg>Wave</button>
      <button type="button" class="zz-pose zz-reset" title="Reset view" aria-label="Reset toy view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4v6h6M4.25 10a8 8 0 1 1 .7 6"/></svg></button>
    </div>
  </div>`;
const story=views.querySelector('.zz-story'),scene=views.querySelector('.zz-scene');
story.append(card.querySelector('.zz-map'),card.querySelector('.zz-caption'));
card.append(views);
const button=document.createElement('button');
button.type='button';button.className='zz-switch';button.hidden=true;
button.setAttribute('aria-controls','zai-story zai-model');
button.innerHTML='<span></span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 10h15M10 3l7 7-7 7"/></svg>';
head.append(button);
const canvas=scene.querySelector('canvas'),stage=scene.querySelector('.zz-stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const home=card.closest('.project')!==null;
let gl,draw,drag,motion,frame=0,seen=false,visible=false,requested=home;
const frontYaw=-.19,frontPitch=.092;
let yaw=frontYaw,pitch=frontPitch;
const clamp=a=>Math.max(-.55,Math.min(.55,a));
function queue(){
  if(!frame && !scene.hidden && visible && draw && !document.hidden)frame=requestAnimationFrame(render);
}
function resize(){
  if(scene.hidden || !draw)return;
  const {width:w,height:h}=stage.getBoundingClientRect();
  if(!w || !h)return;
  const ratio=Math.min(Math.max(devicePixelRatio,1.5),2.5,Math.sqrt(1070000/(w*h)));
  const W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(canvas.width!==W)canvas.width=W;
  if(canvas.height!==H)canvas.height=H;
  queue();
}
function faceForward(wave=false){
  const delta=yaw-frontYaw;
  const from=frontYaw+Math.atan2(sin(delta),cos(delta));
  if(reduced.matches){
    yaw=frontYaw;pitch=frontPitch;
  }
  motion={from,tilt:pitch,start:performance.now(),wave};
  queue();
}
function render(now){
  frame=0;
  if(scene.hidden||!visible||!draw||document.hidden)return;
  let tilt=0,ear=0,wing=0,paw=0;
  if(motion){
    const t=Math.max(0,now-motion.start);
    const progress=reduced.matches?1:Math.min(1,t/495);
    const eased=progress*progress*(3-2*progress);
    yaw=motion.from+(frontYaw-motion.from)*eased;
    pitch=motion.tilt+(frontPitch-motion.tilt)*eased;
    if(motion.wave){
      const b=Math.min(1,t/(reduced.matches?850:1720));
      const s=sin(b*PI),raise=Math.min(1,b*3.6,(1-b)*3.3);
      if(reduced.matches)paw=b===1?0:1.13;
      else {
        paw=(1.11+.255*sin(b*PI*6))*raise*raise*(3-2*raise);
        tilt=.095*s;
        ear=.137*sin(b*PI*5)*s;
        wing=.34*sin(b*PI*4)*s;
      }
      if(b===1)motion=null;
    }else if(progress===1)motion=null;
  }
  draw(yaw,pitch,[tilt,ear,wing,paw]);
  if(motion)queue();
}
function setMode(model){
  button.hidden=!draw;
  button.dataset.mode=model?'model':'walkthrough';
  button.querySelector('span').textContent=model?'How it works':'View in 3D';
  brand.textContent=model?'3D concept model':brandText;
  story.toggleAttribute('inert',model);
  story.setAttribute('aria-hidden',String(model));
  scene.hidden=!model;
  card.setAttribute('aria-label',model?'Super ZaiZai · 3D concept model':originalLabel);
  if(model){
    resize();
    if(visible && !seen){
      seen=true;
      if(!reduced.matches)faceForward(true);
    }
  } else {
    drag=motion=null;
  }
}
button.addEventListener('click',()=>{requested=scene.hidden;setMode(requested)});
scene.querySelector('.zz-wave').addEventListener('click',()=>faceForward(true));
scene.querySelector('.zz-reset').addEventListener('click',()=>faceForward());


// Keep vertical scroll available on touchscreens. Only a deliberate drag turns the model.
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
});
canvas.addEventListener('pointermove',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved && (Math.hypot(dx,dy)<5 || (e.pointerType==='touch' && abs(dy)>abs(dx))))return;
  drag.moved=true;
  motion=null;
  const speed=5.4/Math.max(250,Math.min(stage.clientHeight,stage.clientWidth));
  yaw=drag.yaw+dx*speed;
  pitch=clamp(drag.pitch+dy*speed);
  queue();
});
canvas.addEventListener('pointerup',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)faceForward(true);
  drag=null;
});
for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
  if(drag && drag.id===e.pointerId)drag=null;
});
canvas.addEventListener('keydown',e=>{
  if(e.metaKey || e.ctrlKey || e.altKey)return;
  switch(e.key){
    case 'ArrowLeft':yaw-=PI/12;break;
    case 'ArrowRight':yaw+=PI/12;break;
    case 'ArrowUp':pitch=clamp(pitch-.11);break;
    case 'ArrowDown':pitch=clamp(pitch+.11);break;
    case 'Home':case 'Enter':case ' ':
      e.preventDefault();if(!e.repeat)faceForward(e.key!=='Home');return;
    default:return;
  }
  e.preventDefault();motion=null;queue();
});

new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible && !scene.hidden) {
    if(!seen && !reduced.matches)faceForward(true);
    seen=true;
    resize();
  }
}).observe(card);
document.addEventListener('visibilitychange',queue);
reduced.addEventListener?.('change',()=>{motion=null;queue()});

let generation=0;
function fallback(){
  generation++;
  draw=null;
  const focused=scene.contains(document.activeElement)||button===document.activeElement;
  setMode(false);
  if(focused)story.querySelector('.zz-node[aria-pressed="true"]').focus({preventScroll:true});
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',setup);
async function setup(){
  const id=++generation;
  try{
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl || gl.isContextLost())return;
    const data=await geometry();
    if(id!==generation || gl.isContextLost())return;
    draw=renderer(gl,data);
    if(gl.getError()!==gl.NO_ERROR)throw Error('3D renderer unavailable');
    // Never interrupt a reader who already started exploring the walkthrough.
    if(story.contains(document.activeElement) || card.dataset.stage!=='0')requested=false;
    setMode(requested);
  }catch{
    if(id===generation)fallback();
  }
}
const nearby=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  nearby.disconnect();
  if('requestIdleCallback' in window)requestIdleCallback(setup,{timeout:550});
  else requestAnimationFrame(setup);
},{rootMargin:'500px 0px'});
nearby.observe(card);
})();
