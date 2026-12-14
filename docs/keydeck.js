/* Six sculpted keycaps. Real links and their labels share the 3D camera. */
(() => {
'use strict';
const deck=document.querySelector('.keydeck');
if (!deck || !window.WebGL2RenderingContext || !window.IntersectionObserver ||
    !window.ResizeObserver || matchMedia('(forced-colors:active)').matches) return;
const canvas=deck.querySelector('canvas'), screen=deck.querySelector('.deck-screen'),
      status=screen.querySelector('span'), logo=deck.querySelector('.deck-badge');
const keys=[...deck.querySelectorAll('a')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const centers=keys.map((_,i)=>[(i%3-1)*2.17, i<3?.546:-1.38]);
const {sin,cos,PI}=Math;
function geometry() {
  const vertices=[],indices=[];
  // Extrude a profile along a rounded rectangle. The third field of each
  // ring is the angle of its normal above the local horizontal.
  function shell(x,y,w,h,r,profile,material,key=-1,steps=10) {
    const count=4*(steps+1);
    let last=0;
    profile.forEach(([inset,z,angle],j)=>{
      const first=vertices.length/8, ca=cos(angle*PI/180), sa=sin(angle*PI/180);
      const radius=Math.max(.002,r-inset);
      for (let c=0;c<4;c++) {
        const cx=x+((c===0||c===3)?1:-1)*(w*.5-inset-radius);
        const cy=y+(c<2?1:-1)*(h*.5-inset-radius);
        for (let i=0;i<=steps;i++) {
          const t=(c+i/steps)*PI/2;
          vertices.push(cx+radius*cos(t),cy+radius*sin(t),z,ca*cos(t),ca*sin(t),sa,material,key);
        }
      }
      if(j) for(let i=0;i<count;i++){
        const n=(i+1)%count;
        indices.push(last+i,last+n,first+i,first+i,last+n,first+n);
      }
      last=first;
    });
    for(let i=1;i<count-1;i++)indices.push(last,last+i,last+i+1);
  }
  function box(x,y,w,h,r,z,d,b,m,key=-1,steps=9) {
    shell(x,y,w,h,r,[[b,z-d,-65],[0,z-d+b,0],[0,z-b,0],
      [.14*b,z-b*.5,30],[.5*b,z-b*.14,62],[b,z,90]],m,key,steps);
  }
  // Underside, translucent strip, polished edge, bead-blasted case.
  box(0,0,7.22,5.23,.47,-.386,.458,.083,2);
  box(0,0,7.258,5.268,.47,-.295,.109,.023,4);
  box(0,0,7.29,5.29,.49,-.204,.109,.034,1);
  box(0,0,7.30,5.31,.5,.012,.268,.04,0);
  box(0,0,7.28,5.29,.49,.029,.06,.025,1);
  box(0,0,7.23,5.24,.47,.045,.053,.021,0);
  box(0,-.42,6.71,4.02,.29,.069,.04,.019,1);
  box(0,-.42,6.68,3.99,.28,.082,.032,.012,3);

  // A glass status window and a machined grille on the top plate.
  box(-.51,2.062,4.10,.722,.155,.082,.062,.024,1);
  box(-.51,2.062,4.04,.67,.134,.102,.061,.023,7);
  for(let i=0;i<11;i++) {
    const x=1.896+i*.111;
    box(x,2.062,.071,.51,.036,.051,.022,.01,1,-1,4);
    box(x,2.067,.066,.497,.033,.062,.019,.008,3,-1,4);
  }
  for(const x of [-3.348,3.348])for(const y of [-2.357,2.357]){
    box(x,y,.181,.181,.09,.055,.033,.014,3,-1,6);
    box(x,y,.144,.144,.072,.077,.031,.012,6,-1,8);
    box(x,y,.069,.069,.0345,.079,.005,.002,3,-1,1);
  }
  centers.forEach(([x,y],key)=>{
    box(x,y,2.134,1.898,.214,.111,.038,.017,2);
    box(x,y,2.069,1.830,.201,.137,.041,.013,8,key);
    shell(x,y,2.068,1.846,.242,[
      [.035,.124,-60],[.004,.146,-26],[0,.182,4],[.071,.437,15],
      [.084,.484,25],[.111,.525,44],[.139,.551,64],[.176,.564,80],[.196,.566,90]
    ],5,key,14);
  });
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}

const vertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 axis;
layout(location=2) in vec2 info;
uniform mat3 pose;
uniform vec3 lens;
uniform float press[6], glow[6];
out vec3 pos,normal,local;
flat out int surface,key;
out float light;
void main(){
  surface=int(info.x);
  key=int(info.y);
  local=point;
  vec3 p=point;
  light=0.;
  if(key>=0) {
    local.xy-=vec2(float(key%3-1)*2.17, key<3?.546:-1.38);
    light=glow[key];
    if(surface==5) p.z+=.04*light-.244*press[key];
  }
  pos=pose*p;
  normal=pose*axis;
  float w=1.-pos.z/lens.z;
  gl_Position=vec4(pos.xy*lens.xy,-pos.z*.15,w);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 pos,normal,local;
in float light;
flat in int surface,key;
uniform vec3 lens;
uniform mat3 pose;
out vec4 outColor;
float noise(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z)-.5;
}
float power(float x,float f) {return pow(max(0.,x),f);}
void main(){
  vec3 n=normalize(normal),v=normalize(vec3(0.,0.,lens.z)-pos);
  vec3 lime=vec3(.73,1.,.19),violet=vec3(.77,.71,1.);
  float g=noise(gl_FragCoord.xy);
  vec3 dark=vec3(.12,.116,.16);
  vec3 c;
  bool cap=surface==5;
  if(cap && local.z>.548){
    n=normalize(n+pose*vec3(-.115*local.xy,0.)*smoothstep(.548,.566,local.z));
  }
  vec3 R=reflect(-v,n);
  float fres=power(1.-clamp(dot(n,v),0.,1.),3.);
  float mainLight=dot(n,normalize(vec3(-.47,.78,.37)));
  float sky=.5+.5*n.y;
  float strip=smoothstep(.66,.95,dot(R,normalize(vec3(-.78,.92,.45))));
  float skybox=smoothstep(.74,.99,dot(R,normalize(vec3(.89,.35,-.44))));
  float edge=1.-smoothstep(.11,.21,abs(R.y+.35));
  vec3 reflection=vec3(.82,.87,1.)*strip+vec3(.86,.73,1.)*skybox+violet*.5*edge;
  if(cap) {
    c=key==0 ? vec3(.754,.996,.24) : key==2 ? violet : vec3(.199,.196,.245);
    float colored=key==2||key==0 ? 1.:0.;
    float top=smoothstep(.437,.566,local.z);
    float facing=max(0.,dot(n,pose[2]));
    float ao=.36+.64*smoothstep(.14,.53,local.z);
    c*=ao*(.38+.29*facing+.24*max(mainLight,0.)+.195*sky+.032*local.y);
    c+=vec3(.065,.072,.114)*sky*sky*(1.-colored);
    c+=reflection*(.16+.23*fres)+violet*.21*fres;
    c+=vec3(.11,.104,.14)*power(max(0.,dot(R,normalize(vec3(-.23,.83,.56)))),22.);
    c+=vec3(.025)*top*colored+light*mix(lime,vec3(1.),colored)*.11;
    c+=vec3(g)*(.028+.015*top);
  } else if(surface==3) {
    c=vec3(.027,.023,.042)+.033*sky;
  } else if(surface==7) {
    c=vec3(.027,.038,.049)+.04*smoothstep(-.25,.85,-local.x-1.9+local.y*.51);
    c+=vec3(.018,.023,.032)*smoothstep(1.91,2.37,local.y);
    c+=reflection*.17+.14*fres;
    c+=.009*step(.54,fract(local.y*53.));
  } else if(surface==4 || surface==8) {
    c=surface==4?mix(violet,lime,.5+.5*sin(local.x*.7))*.84:mix(dark*.7,lime,light);
  } else {
    float metal=(surface==1||surface==6)?1.:0.;
    vec3 steel=vec3(.59,.59,.68);
    c=mix(vec3(.243,.241,.315),steel,metal);
    if(surface==2)c=dark;
    c*=.39+.3*sky+.27*max(0.,mainLight)+.17*sin(local.x*.85+1.5*local.y);
    c+=reflection*(.27+.63*metal)+(.23+.31*metal)*fres*violet;
    c+=power(dot(n,normalize(vec3(-.3,.53,.8))),13.)*vec3(.16,.16,.19);
    if(surface==0) {
      c*=.78+.22*max(smoothstep(1.43,1.91,local.y),smoothstep(3.29,3.54,abs(local.x)));
    }
    if(surface==2 && local.z<-.39)c*=.82;
    c+=g*.041;
  }
  outColor=vec4(c,1.);
}`;

function renderer(gl) {
  const prog=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const s=gl.createShader(kind);
    gl.shaderSource(s,src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog,s);gl.deleteShader(s);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const {vertices,indices}=geometry();
  for(const [type,data] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]) {
    gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
  }
  [3,3,2].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,32,i*12);
  });
  const loc=k=>gl.getUniformLocation(prog,k);
  const uPose=loc('pose'),uLens=loc('lens'),uPress=loc('press[0]'),uGlow=loc('glow[0]');
  gl.enable(gl.DEPTH_TEST);
  return (m,lens,press,glow)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uPose,false,m);
    gl.uniform3fv(uLens,lens);
    gl.uniform1fv(uPress,press);
    gl.uniform1fv(uGlow,glow);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
}
function camera(tilt,yaw,roll) {
  const a=cos(tilt),b=sin(tilt),c=cos(yaw),s=sin(yaw),d=cos(roll),r=sin(roll);
  return [d*c,r*c,-s,-s*b*d-r*a,d*a-s*b*r,-c*b,d*s*a-b*r,r*s*a+b*d,c*a];
}
let draw, gl, frame=0,previous=0, visible=false;
let width=0,height=0,hover=-1,focus=-1,held=-1,x=0,y=0,tx=0,ty=0,releaseAt=0;
const press=new Float32Array(6),glow=new Float32Array(6);
const queue=()=>{
  if(draw && !frame && visible && !document.hidden)frame=requestAnimationFrame(render);
};
let start=0;
function render(now) {
  frame=0;
  if(!draw || document.hidden || !visible || !width || !height) return;
  const dt=previous?Math.min(now-previous,64):16;
  previous=now;
  let changed=now<releaseAt;
  function approach(v,to,r) {
    if(reduced.matches || Math.abs(v-to)<.002) return to;
    changed=true;
    return v+(to-v)*(1-Math.exp(-dt/r));
  }
  x=approach(x,reduced.matches?0:tx,110);
  y=approach(y,reduced.matches?0:ty,110);
  const on=hover===-1?focus:hover;
  for(let i=0;i<6;i++) {
    press[i]=approach(press[i],held===i?1:0,held===i?22:56);
    glow[i]=approach(glow[i],on===i?1:0,48);
  }
  if(now>=releaseAt && releaseAt) {held=-1;releaseAt=0;changed=true}
  if (!start) start=now;
  const arrival=reduced.matches || hover!==-1 || focus!==-1 || held!==-1 ? 0 : Math.max(0,1-(now-start)/1050)**3;
  if(arrival>0)changed=true;else start=-1100;
  const small=width<435;
  const m=camera((small?.322:.46)+y*.055+arrival*.14,(small?.06:.175)-x*.085+arrival*.09,(small?.053:.102)-x*.021+arrival*.036);
  const size=width/(small?8.04:8.58),depth=small?30:23;
  draw(m,[size*2/width,size*2/height,depth],press,glow);

  // Project the four corners of each native anchor, including key travel.
  // CSS and WebGL use opposite vertical axes. One world unit equals 100 CSS px.
  const project=(el,cx,cy,z,w,h)=>{
    const left=cx-w/200,top=cy+h/200;
    function column(a,b,c,origin) {
      const q=origin-(m[2]*a+m[5]*b+m[8]*c)/depth;
      return [width*.5*q+size*(m[0]*a+m[3]*b+m[6]*c),
        height*.5*q-size*(m[1]*a+m[4]*b+m[7]*c),0,q];
    }
    const mat=[...column(.01,0,0,0),...column(0,-.01,0,0),0,0,1,0,...column(left,top,z,1)];
    el.style.width=w+'px';el.style.height=h+'px';
    el.style.transform='matrix3d('+mat.join(',')+')';
  };
  project(logo,-2.985,2.062,.048,81,59);
  project(screen,-.51,2.062,.104,402,65);
  keys.forEach((el,i)=>project(el,...centers[i],.567+.04*glow[i]-.244*press[i],207,182));
  const text=on<0?(matchMedia('(pointer: coarse)').matches?'Tap a key to navigate':'Click a key to navigate'):keys[on].dataset.hint;
  if(status.textContent!==text)status.textContent=text;
  deck.classList.add('built');
  if(changed)queue();
  else previous=0;
}
function resize(){
  const r=deck.getBoundingClientRect();
  width=r.width;height=r.height;
  const ratio=Math.min(2.25,Math.max(1.5,devicePixelRatio),Math.sqrt(1600000/(width*height)));
  if(width && height) {
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
  }
  // ResizeObserver runs just before paint. Keep the projected links aligned
  // with the new canvas size even during a breakpoint change.
  if(draw && visible && !document.hidden){
    if(frame)cancelAnimationFrame(frame);
    render(performance.now());
  }
}
function fallback(){
  draw=null;
  deck.classList.remove('built');
  for(const el of [logo,screen,...keys])el.removeAttribute('style');
  status.textContent='Click a key to navigate';
}
function setup(){
  try {
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl || gl.isContextLost())return;
    draw=renderer(gl);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Keypad renderer unavailable');
    resize();
  }catch(error){fallback();console.warn('Using static shortcuts.',error)}
}

let downAt=0;
function down(i) {
  held=i;downAt=performance.now();releaseAt=0;queue();
}
function up() {
  if(held===-1)return;
  releaseAt=Math.max(1,downAt+105);queue();
}
keys.forEach((a,i)=>{
  a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=i;queue()}});
  a.addEventListener('pointerleave',()=>{if(hover===i)hover=-1;queue()});
  a.addEventListener('pointerdown',e=>{if(e.isPrimary && e.button===0)down(i)});
  a.addEventListener('focus',()=>{focus=a.matches(':focus-visible')?i:-1;queue()});
  a.addEventListener('blur',()=>{focus=-1;up();queue()});
  a.addEventListener('keydown',e=>{if(e.key==='Enter' && !e.repeat)down(i)});
});
deck.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch' || reduced.matches || held>=0 || !draw)return;
  const r=canvas.getBoundingClientRect();
  tx=2*(e.clientX-r.left)/r.width-1;
  ty=1-2*(e.clientY-r.top)/r.height;
  queue();
});
deck.addEventListener('pointerleave',()=>{tx=ty=0;hover=-1;queue()});
for(const type of ['pointerup','pointercancel','keyup','blur'])window.addEventListener(type,up);
reduced.addEventListener('change',queue);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',setup);
document.addEventListener('visibilitychange',queue);
window.addEventListener('pageshow',()=>{held=hover=-1;tx=ty=0;queue()});
new ResizeObserver(resize).observe(deck);
new IntersectionObserver(([v])=>{
  visible=v.isIntersecting;
  if(!visible){held=hover=-1;tx=ty=0;return}
  if(!gl)setup();
  else resize();
}).observe(deck);
})();
