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
const X=(p,t)=>V(p[0],cos(t)*p[1]-sin(t)*p[2],sin(t)*p[1]+cos(t)*p[2]);
const Y=(a,t)=>V(cos(t)*a[0]+sin(t)*a[2],a[1],-sin(t)*a[0]+cos(t)*a[2]);
const Z=(a,t)=>V(cos(t)*a[0]-sin(t)*a[1],sin(t)*a[0]+cos(t)*a[1],a[2]);

function sew() {
  let seed=4754;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  // Pack the mesh directly into transferable buffers. Growing JS arrays for
  // every hair tip otherwise costs considerably more than the mesh itself.
  const stride=11,points=new Float32Array(65536*stride),
    indices=new Uint16Array(350000),fibers=new Float32Array(122000*2*stride);
  let pi=0,ii=0,fi=0;
  const navy=[.203,.192,.32], dusk=[.266,.233,.399],shadow=[.151,.132,.235],
    petal=[.996,.633,.664], peach=[1,.794,.759],milk=[1,.928,.831],
    plum=[.185,.09,.157], thread=[.239,.134,.17],coral=[.811,.376,.465],
    lilac=[.72,.62,.929],periwinkle=[.542,.445,.765],honey=[1,.717,.289],butter=[1,.848,.486];
  const BODY=0,HEAD=1,EAR=2,WING=4,ARM=6,EYE=8,STAR=10,TAIL=11;
  const FELT=0,GLASS=1,SATIN=2,EMBROIDERY=3,THREAD=4,FUR=5,RIM=6,LIGHT=7;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const soft=x=>x*x*(3-2*x);
  const fade=x=>soft(clamp(x));
  const exp=x=>Math.exp(-x*x);
  const bez=(a,b,c,d,t)=>{
    const q=1-t;return a.map((x,j)=>q*q*q*x+3*q*t*(q*b[j]+t*c[j])+t*t*t*d[j]);
  };
  const loop=(segments,t)=>{
    const k=t*segments.length,j=Math.min(segments.length-1,Math.floor(k));
    return bez(...segments[j],k-j);
  };

  // Pile follows the surface normal and a slight downward nap. All geometry
  // is built in object space so the silhouette stays soft from every angle.
  function patch(f,nu,nv,color,group=BODY,material=FELT,side=1,hairs=0,length=.034) {
    const start=pi/stride;
    for(let j=0;j<=nv;j++) {
      const v=j/nv;
      for(let i=0;i<=nu;i++) {
        const u=i/nu;
        const p=f(u,v);
        const a=f(Math.max(0,u-.00015),v),b=f(Math.min(1,u+.00015),v);
        const c=f(u,Math.max(0,v-.00015)),d=f(u,Math.min(1,v+.00015));
        const n=mul(unit(cross(minus(b,a),minus(d,c))),side);
        const shade=typeof color==='function'?color(u,v,p):color;
        points.set(p,pi);points.set(n,pi+3);points.set(shade,pi+6);
        points[pi+9]=group;points[pi+10]=material;pi+=stride;
        if(i&&j) {
          const k=start+j*(nu+1)+i,l=k-nu-1;
          indices.set([l-1,l,k,l-1,k,k-1],ii);ii+=6;
        }
      }
    }
    for(let i=0;i<hairs;i++) {
      const u=random()*nu,v=random()*nv;
      const k=start+Math.floor(v)*(nu+1)+Math.floor(u),s=u%1,t=v%1;
      const at=d=>{
        const o=k*stride+d,j=o+(nu+1)*stride;
        return (points[o]*(1-s)+points[o+stride]*s)*(1-t)+(points[j]*(1-s)+points[j+stride]*s)*t;
      };
      const x=at(0),y=at(1),z=at(2);
      let scale=length;
      if(group===HEAD && z>.36){
        const d=(Math.abs(x)-.475)**2+((y-.493)*.91)**2;
        const muzzle=(x/.35)**2+((y-.302)/.191)**2;
        const blush=((Math.abs(x)-.697)/.158)**2+((y-.275)/.089)**2;
        scale*=.11+.89*fade(Math.min((muzzle-.8)*2.7,(blush-.92)*3,(d-.025)*48));
      }
      if(group===BODY && z>.56 && y<-.825)scale*=.09+.91*fade((.73-z)*11);
      if((group===EAR||group===EAR+1)&&z>.085)scale*=.2;
      const nx=at(3),ny=at(4),nz=at(5);
      const dx=(random()-.5)*.94,dy=-.49+(random()-.5)*.78,dz=(random()-.5)*.90;
      const len=scale*(.41+.66*random()),tone=.825+random()*.226;
      const r=at(6)*tone,g=at(7)*tone,b=at(8)*tone;
      fibers.set([x-.003*nx,y-.003*ny,z-.003*nz,nx,ny,nz,r,g,b,group,FUR,
        x+len*(nx+dx),y+len*(ny+dy),z+len*(nz+dz),nx+.16*dx,ny+.16*dy,nz+.16*dz,
        r*1.125,g*1.125,b*1.125,group,FUR],fi);
      fi+=2*stride;
    }
  }
  function round(p,r,power=2) {
    let k=power===2?1:pow(pow(abs(p[0]),power)+pow(abs(p[1]),power)+pow(abs(p[2]),power),-1/power);
    return V(r[0]*p[0]*k,r[1]*p[1]*k,r[2]*p[2]*k);
  }
  function ball(center,r,color,group=BODY,options={}) {
    const {bend,material,exponent=2,n=36,hairs=0,length}=options;
    patch((u,v)=>{
      const a=u*TAU,b=(v-.5)*(PI-.0001);
      let p=round(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)),r,exponent);
      return plus(center,bend?bend(p):p);
    },n,Math.ceil(n*.62),color,group,material,1,hairs,length);
  }
  function tube(path,r,color,group,count=25,sides=7,material=THREAD,hairs=0) {
    patch((u,v)=>{
      const center=path(v);
      const t=unit(minus(path(Math.min(1,v+.002)),path(Math.max(0,v-.002))));
      const a=unit(cross(t,Math.abs(t[2])>.98?[0,1,0]:[0,0,1])),b=cross(t,a);
      const radius=typeof r==='function'?r(v):r;
      return plus(center,mul(plus(mul(a,cos(TAU*u)),mul(b,sin(TAU*u))),radius));
    },sides,count,color,group,material,1,hairs,.021);
  }
  function stitches(path,count,r,col,group) {
    for(let i=0;i<count;i++)tube(t=>path((i+t*.56)/count),t=>r*(.6+.4*sin(PI*t)),col,group,3,5);
  }
  function front(x,y,center,r,n) {
    const dx=abs((x-center[0])/r[0]),dy=abs((y-center[1])/r[1]);
    return center[2]+r[2]*pow(Math.max(.0001,1-pow(dx,n)-pow(dy,n)),1/n);
  }


  // The lower part of the head widens at the cheeks. The facial embroidery
  // uses the same surface equation as the underlying stuffed shell.
  const hc=[0,.509,.014],hr=[1.115,.843,.851],bc=[0,-.72,-.078],br=[.752,.761,.645];
  const width=y=>1-.085*y+.055*exp((y+.302)*2.5);
  const face=(x,y,d=0)=>V(x,y,front(x/width(y-hc[1]),y,hc,hr,2.17)+d);
  const body=(x,y,d=0)=>V(x,y,front(x,y,bc,br,2.18)+d);
  ball(hc,hr,(u,v,[x,y,z])=>{
    const cheek=exp((y-.265)/.55);
    let col=mix(navy,dusk,cheek*.82);
    const eye=exp((abs(x)-.475)/.22)*exp((y-.493)/.241);
    const root=exp((abs(x)-.88)/.29)*exp((y-1.129)/.23);
    const chin=exp(x/.58)*exp((y+.25)/.18);
    if(z>.39)col=mul(col,1-.195*eye-.13*exp(x/.366)*exp((y-.28)/.193));
    if(z>.23)col=mix(col,[1,.666,.47],.21*chin);
    return mul(col,1-.19*root-.18*fade((-y+.075)*3));
  },HEAD,{n:96,exponent:2.17,bend:p=>[p[0]*width(p[1]),p[1],p[2]],hairs:52000,length:.036});
  ball(bc,br,(u,v,[x,y,z])=>{
    const light=.62+.38*fade((-.24-y)*2.5);
    const paw=exp((abs(x)-.55)/.293)*exp((y+.983)/.34);
    return mul(navy,light*(1-.33*paw));
  },BODY,{exponent:2.18,n:54,hairs:15200});

  const snout=(x,y,d=0)=>{
    const q=(x/.321)**2+((y-.303)/.163)**2;
    return face(x,y,d+.02+.096*sqrt(Math.max(.0,1-q)));
  };
  patch((u,v)=>{
    const t=TAU*u;return snout(.321*cos(t)*v,.303+.163*sin(t)*v);
  },72,17,(u,v)=>mix(milk,peach,.38*v*v*v),HEAD,FELT,-1,2700,.015);
  // Rounded triangular nose and the two halves of a sewn smile.
  ball(snout(0,.382,.013),[.081,.056,.035],plum,HEAD,
    {n:36,material:SATIN,bend:p=>[p[0]*(1+5.9*p[1]),p[1],p[2]]});
  tube(t=>snout(0,.345-.063*t,.016),.011,thread,HEAD,9);
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    tube(t=>{
      const [x,y]=bez([0,.30],[.024,.225],[.112,.213],[.142,.299],t);
      return snout(x*s,y,.012);
    },t=>.014*(1-.57*t**6),thread,HEAD,24,9);
    // Deep glass button eyes, with an inset felt lip at the join.
    const eye=face(s*.475,.493,-.016);
    const tilt=p=>Y(p,s*.284);
    ball(eye,[.175,.183,.087],[.078,.066,.102],EYE+i,{n:44,material:RIM,bend:tilt});
    ball(plus(eye,tilt([0,0,.027])),[.156,.165,.106],[.105,.075,.116],EYE+i,
      {n:52,material:GLASS,bend:tilt});
    // Blush is a curved patch of short nap rather than a flat decal.
    patch((u,v)=>{
      const a=TAU*u;
      return face(s*(.697+.145*cos(a)*v),.275+(.077*sin(a)+.012*cos(a))*v,.022+.015*(1-v*v));
    },40,11,(u,v)=>mix(petal,coral,.69*v*v),HEAD,FELT,-s,650,.009);
    for(const a of [-1,1])tube(t=>face(s*(.697+.032*a+.025*(t-.5)),.255+.042*t,.043),
      t=>.009*pow(.025+sin(PI*t),.32),peach,HEAD,9,6);
    // Two short, raised cream threads at the edges of each cheek.
    for(let j=0;j<2;j++)tube(t=>face(s*(.871+.112*t-j*.019),.345-.127*j+(.034-.06*j)*t,.032),
      t=>.011*pow(.05+sin(PI*t),.28),[.873,.801,.907],HEAD,14,6);

    // Rounded ear tips with plush rims, inset velour and a darker ear well.
    function ear(a,t,d=0) {
      const r=.421*sqrt(Math.max(.00002,1-t))*(1-.12*t+.137*sin(PI*t));
      const x=sin(a)*(r+d);
      return [s*(.63+.389*t+.91*x),.799+.827*t-.408*x,.031+.059*t+cos(a)*(.658*r+d)];
    }
    patch((u,v)=>ear(TAU*u,v),46,33,(u,v)=>mix(navy,dusk,v),EAR+i,FELT,s,5100,.03);
    const inset=(u,v)=>ear((u-.5)*1.848*pow(Math.max(.0001,sin(v*PI)),.38),.18+.685*v,.022);
    patch(inset,25,25,(u,v)=>mix(coral,peach,.09+.725*pow(Math.max(0,sin(PI*u)*sin(PI*v)),.62)),EAR+i,FELT,s,850,.014);
  }

  // A small cluster of soft felt star appliqués sewn just below one ear.
  function glint(at,x,y,w,color,group){
    patch((u,v)=>{
      const t=TAU*u,r=v*(.72+.28*cos(4*t));
      return at(x+w*cos(t)*r,y+w*1.16*sin(t)*r,.038+.021*(1-v*v));
    },36,6,color,group,EMBROIDERY,-1);
  }
  glint(face,-.658,.989,.094,butter,HEAD);
  glint(face,-.809,.841,.045,milk,HEAD);
  glint(face,-.483,1.059,.034,milk,HEAD);

  // A softly filled five-point star, with a folded edge and a tiny sleepy face.
  const pillow=[0,-.747,.658], seamColor=[.844,.49,.145];
  const starEdge=t=>{
    const r=.445+.087*cos(5*t)+.014*cos(10*t);
    return [sin(t)*r,cos(t)*r];
  };
  const pillowPoint=(x,y,h)=>plus(pillow,[x,y,h+.035*y]);
  const star=(u,v,side=1)=>{
    const [x,y]=starEdge(TAU*u);
    return pillowPoint(x*v,y*v,side*.197*sqrt(1-v*v));
  };
  for(const s of [-1,1])patch((u,v)=>star(u,v,s),110,22,
    (u,v,p)=>mul(mix(butter,honey,.88*v*v+.1),1-.215*exp((abs(p[0])-.426)/.097)),
    STAR,SATIN,s,1850,.013);
  tube(t=>star(t,1),.012,honey,STAR,135);
  stitches(t=>plus(star(t,.912),[0,0,.004]),46,.0063,seamColor,STAR);
  const starFace=(x,y,z=0)=>pillowPoint(x,y,.206-.584*(x*x+y*y)+z);
  for(const s of [-1,1]){
    tube(t=>starFace(s*(.086+.078*t),.018-.024*sin(t*PI)),.012,thread,STAR,16,8);
    ball(starFace(s*.178,-.055),[.038,.024,.012],[.97,.506,.329],STAR,{n:16,material:EMBROIDERY});
  }
  tube(t=>starFace(.082*(t-.5),-.032-.023*sin(PI*t)),.009,thread,STAR,17,8);

  for(let i=0;i<2;i++){
    const s=i?1:-1;
    const foot=[s*.574,-1.129,.375],flop=p=>Z(Y(X(p,-.155),s*.373),-s*.26);
    ball(foot,[.338,.349,.375],(u,v,[x,y,z])=>{
      const glow=exp((abs(x)-.358)/.165)*exp((y+.995)/.223);
      return mul(mix(dusk,honey,.188*glow),.85+.15*fade(z*2));
    },BODY,{bend:flop,n:47,hairs:6250,length:.031});
    const pad=(x,y,z,r,tone,n=26)=>ball(plus(foot,flop([x,y,z])),r,tone,BODY,{bend:flop,n,material:SATIN});
    pad(0,-.02,.313,[.241,.252,.085],milk,36);
    pad(0,-.076,.384,[.112,.086,.038],petal);
    for(let j=-1;j<=1;j++)pad(j*.101,.091-.026*abs(j),.39-.006*abs(j),[.043,.05,.018],petal);
    // Floppy forepaws wrap around the star. Their rotation pivot is inside
    // the shoulder rather than the center of the paw.
    const hold=p=>Z(X(p,-.74),-s*.702);
    ball([s*.568,-.616,.488],[.202,.483,.211],(u,v,p)=>{
      const tip=fade((p[2]-.643)*10);
      const glow=exp((abs(p[0])-.381)/.173)*exp((p[1]+.76)/.325);
      return mul(mix(mix(navy,dusk,tip),honey,(.03+.148*glow)*fade(p[2]*1.8)),.75+.25*fade((-p[1]-.29)*2.6));
    },ARM+i,{bend:hold,n:44,hairs:5900,length:.027});

    // The underside is turned towards the viewer when this paw waves.
    const palm=(a,y,d)=>{
      const q=sqrt(Math.max(.001,1-(y/.483)**2));
      return plus([s*.568,-.616,.488],hold([-s*(.202*q+d)*cos(a),y,(.211*q+d)*sin(a)]));
    };
    function bean(x,y,w,h,c) {
      patch((u,v)=>palm(-.51+x+w*cos(TAU*u)*v,y+h*sin(TAU*u)*v,.032+.021*sqrt(1-v*v)),
        28,9,c,ARM+i,SATIN,-s);
    }
    bean(0,-.254,.557,.079,petal);
    for(const j of [-1,0,1])bean(.624*j,-.38+.026*abs(j),.23,.033,peach);

    // Padded scalloped wings. Twin faces share an outline and piped binding.
    const curves=[
      [[.481,-.427],[.828,.042],[1.287,.143],[1.531,-.195]],
      [[1.531,-.195],[1.35,-.246],[1.316,-.407],[1.352,-.572]],
      [[1.352,-.572],[1.123,-.503],[1.009,-.716],[.952,-.91]],
      [[.952,-.91],[.688,-.96],[.444,-.785],[.481,-.427]]
    ];
    const onWing=(x,y,z=0)=>[s*x,y,-.302-.247*(x-.62)+.082*(y+.4)+z];
    const outline=t=>onWing(...loop(curves,t));
    const pivot=onWing(.897,-.404);
    const wing=(u,v,side=1)=>plus(mix(pivot,outline(u),v),[0,0,side*.091*sqrt(1-v*v)]);
    for(const side of [-1,1]) patch((u,v)=>wing(u,v,side),84,16,(u,v,p)=>{
      const softEdge=fade((abs(p[0])-.63)*2.4);
      return mul(mix(periwinkle,[.893,.68,.908],fade(1.1+1.19*p[1])*.9+.06*v),.64+.36*softEdge);
    },WING+i,SATIN,side*s,1100,.017);
    tube(outline,.026,[.455,.369,.666],WING+i,112);
    for(const side of [-1,1])for(const k of [.25,.5,.75])tube(t=>{
      const p=mix(onWing(.68,-.438,side*.057),outline(k),t);
      return plus(p,[0,(k===.25?.157:.095)*4*t*(1-t),side*.076*sin(t*PI)]);
    },t=>.022-.014*t,[.561,.445,.746],WING+i,28);
    stitches(t=>plus(wing(.079+.157*t,.898),[0,0,.005]),12,.0065,milk,WING+i);
  }
  // Curled tail, tucked behind the sitting pose.
  const tail=t=>bez([.03,-1.076,-.471],[.78,-1.632,-1.098],[1.37,-1.146,-.711],[1.095,-.838,-.318],t);
  tube(tail,t=>(.124+.028*t)*pow(Math.max(.001,1-t**10),.53),
    (u,v)=>mix(navy,[.737,.62,.912],fade((v-.719)*13)),TAIL,57,23,FELT,3560);

  // The back is finished too, with a double seam and a stitched logo.
  const seam=t=>V(0,hc[1]+.842*cos(t*PI),hc[2]-hr[2]*pow(Math.max(0,1-pow(abs(cos(t*PI)),2.17)),1/2.17)-.019);
  tube(seam,.012,shadow,HEAD,52);
  for(const s of [-1,1])stitches(t=>plus(seam(t),[s*.02,0,-.006]),47,.0061,[.475,.411,.579],HEAD);
  const back=(x,y)=>V(x,y,bc[2]*2-body(x,y,.033)[2]);
  tube(t=>back(.206*cos(PI*t),-.686+.212*sin(PI*t)),.018,lilac,BODY,38);
  for(const s of [-1,1])tube(t=>back(s*.206,-.686-.192*t),.018,lilac,BODY);
  tube(t=>back(.206*(2*t-1),-.878-.036*abs(sin(5*PI*t))),.018,lilac,BODY,62);
  ball(back(0,-.632),[.054,.054,.029],lilac,BODY,{n:23});
  tube(t=>back(.174*t-.087,-.714-.039*sin(t*PI)),.018,lilac,BODY);

  // Contact patches sit below the belly and paws, with the same perspective
  // as the model. Project their smooth penumbra in the ground plane.
  function contact(x,z,w,h,amount){
    const k=pi/stride;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      points.set([a,b,0,x,-1.481,z,w,h,amount,12,8],pi);pi+=stride;
    }
    indices.set([k,k+1,k+2,k,k+2,k+3],ii);ii+=6;
  }
  contact(0,0,1.985,.316,.574);
  contact(0,-.078,.975,.165,.794);
  for(const s of [-1,1])contact(s*.574,.375,.588,.114,.921);
  if(pi>points.length||ii>indices.length||fi>fibers.length)throw new RangeError('Plush geometry exceeds the allocated buffers');
  return {points:points.subarray(0,pi),indices:indices.subarray(0,ii),fibers:fibers.subarray(0,fi)};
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
uniform float blink;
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
  if(part==12){
    vec3 base=norm;
    base.xz=turn(-scene.x)*base.xz;
    base.yz=turn(scene.y)*base.yz;
    vec2 extent=dye.xy*vec2(1.,1.+2.25*abs(scene.y));
    vec2 center=vec2(base.x,base.y-.025);
    float w=1.-base.z/11.;
    gl_Position=vec4((center+position.xy*extent)*scene.zw,.85*w,w);
    color=vec3(.061,.029,.112);
    point=vec3(position.xy,dye.z*smoothstep(-.32,-.05,scene.y));
    normal=vec3(0.,1.,0.);
    return;
  }
  float mirror=part%2==0?-1.:1.;
  bool eye=part==8||part==9;
  if(eye && blink>0.) {
    float s=1.-blink*.907;
    float dx=(abs(p.x)-.475)*6.;
    p.y=.493+(p.y-.493)*s+(.036-.058*dx*dx)*blink;
    n.y=n.y/s;
    if(blink>.82) material=6;
  }
  if(part==2||part==3) {
    vec2 joint=vec2(mirror*.706,.927);
    mat2 twitch=turn(mirror*action.y);
    p.xy=twitch*(p.xy-joint)+joint;
    n.xy=twitch*n.xy;
  }
  if((part>=1 && part<=3) || eye) {
    mat2 tilt=turn(.055+action.x);
    p.xy=tilt*(p.xy-vec2(0.,.24))+vec2(0.,.24);
    n.xy=tilt*n.xy;
    p.y+=.018*action.w;
  }
  if(part==4||part==5) {
    mat2 flap=turn(mirror*action.z);
    vec2 joint=vec2(mirror*.515,-.31);
    p.xz=flap*(p.xz-joint)+joint;
    n.xz=flap*n.xz;
  }
  if(part==7) {
    vec3 shoulder=vec3(.718,-.402,.285);
    p-=shoulder;
    float lift=smoothstep(.0,1.,action.w);
    mat2 reach=turn(-1.21*lift);
    p.xz=reach*p.xz; n.xz=reach*n.xz;
    mat2 wave=turn(action.w*1.44);
    p.xy=wave*p.xy;
    n.xy=wave*n.xy;
    p+=shoulder;
    p.z+=.051*lift;
  }
  // Soft contact occlusion at the joints and on the pillow.
  float ao=1.;
  if(part==0 || part==4 || part==5 || part==6 || part==7){
    float head=length((p-vec3(.0,.49,.018))/vec3(1.159,.877,.886));
    ao*=.664+.336*smoothstep(.946,1.31,head);
  }
  if(part==2 || part==3) {
    float head=length((p-vec3(0.,.503,.01))/vec3(1.109,.83,.868));
    ao*=.63+.37*smoothstep(.96,1.15,head);
  }
  if(part==4 || part==5 || part==11){
    float d=length((p-vec3(.0,-.736,-.091))/vec3(.75,.74,.62));
    ao*=.57+.43*smoothstep(.92,1.48,d);
  }
  if(part==0||part==10){
    float raised=p.x>0.?smoothstep(.0,.72,action.w):0.;
    vec3 q=vec3(abs(p.x),p.yz)-vec3(.568,-.616,.488);
    q.xy=turn(.702)*q.xy;q.yz=turn(.74)*q.yz;
    float arm=length(q/vec3(.202,.483,.211));
    ao*=mix(.61+.39*smoothstep(.92,1.51,arm),1.,raised);
    if(part==0){
      float d=length((p-vec3(0.,-.747,.66))/vec3(.478,.486,.211));
      ao*=.57+.43*smoothstep(.9,1.68,d);
    }
  }
  if(eye)ao=1.;
  mat2 yaw=turn(-scene.x),pitch=turn(scene.y);
  p.xz=yaw*p.xz;n.xz=yaw*n.xz;
  p.yz=pitch*p.yz;n.yz=pitch*n.yz;
  normal=n;point=p;color=dye*ao;
  gl_Position=vec4(p.x*scene.z,(p.y-.025)*scene.w,-p.z*.23,1.-p.z/11.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 point,color,normal,local;
flat in int material;
out vec4 pixel;
float grain(vec3 p) {
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float lobe(vec3 r,vec3 d,float k){return pow(max(0.,dot(r,normalize(d))),k);}
float spot(vec3 r,vec3 d,float size,float blur){
  return 1.-smoothstep(size-blur,size+blur,length(r-normalize(d)));
}
void main(){
  if(material==8){
    float coverage=point.z*max(0.,exp(-dot(point.xy,point.xy)*4.8)-.009);
    pixel=vec4(coverage*color,coverage);
    return;
  }
  vec3 n=normalize(normal),v=normalize(vec3(0.,0.,11.)-point);
  vec3 key=normalize(vec3(-.58,.83,.73));
  vec3 pool=vec3(.60,.633,1.),pink=vec3(1.,.577,.774);
  vec3 r=reflect(-v,n);
  float nv=clamp(dot(n,v),0.,1.);
  float rim=pow(1.-nv,2.5);
  float top=clamp((dot(n,key)+.41)*.74,0.,1.);
  vec3 c;
  if(material==1) {
    // Deep brown glass, with an amber lower iris and two reflected softboxes.
    vec2 xy=vec2(abs(local.x)-.475,local.y-.493)*6.32;
    float iris=smoothstep(.42,.92,length(xy));
    c=vec3(.045,.03,.063)+vec3(.35,.165,.113)*iris*smoothstep(.04,.82,-xy.y);
    c+=vec3(.2,.192,.246)*smoothstep(.45,1.,r.y);
    c+=pool*.16*lobe(r,vec3(1.,.38,.13),10.)+vec3(.156,.085,.18)*rim;
    c+=vec3(.28,.252,.245)*lobe(r,vec3(-.69,.75,.415),15.);
    c+=vec3(.95,.924,.942)*spot(r,vec3(-.58,.715,.753),.222,.022);
    c+=vec3(.91,.959,1.)*spot(r,vec3(.125,.346,.87),.091,.022);
    c+=vec3(.58,.374,.25)*lobe(r,vec3(.51,-.7,.3),45.);
  } else if(material==6) {
    c=color*(.43+.45*top)+.058*rim;
  } else {
    bool pile=material==5;
    float fleck=grain(floor(local*391.));
    float nap=grain(floor(local*vec3(164.,114.,164.)));
    float cloth=((fleck-.5)*.084+(nap-.5)*.054)*(material==4?.26:1.);
    // Large soft key, cool fill and a narrower warm rim along the right ear.
    float fill=lobe(n,vec3(.868,.15,.33),2.);
    float edgeL=lobe(n,vec3(-.83,.6,-.49),4.);
    float edgeR=lobe(n,vec3(.885,.74,-.48),3.7);
    float velvet=pow(1.-nv,1.65);
    vec3 irradiance=vec3(.496,.465,.582)+top*vec3(.672,.658,.602)+fill*vec3(.053,.039,.073);
    c=color*(irradiance+cloth);
    c+=vec3(.034,.031,.044)*top*top;
    float sheen=material==4?.42:1.;
    c+=sheen*((.479*edgeL+.034*fill)*pool+edgeR*.482*pink);
    c+=sheen*velvet*mix(pool,pink,n.x*.46+.5)*(.135+.148*top);
    float vault=smoothstep(-1.54,-.68,point.y);
    c+=vec3(.058,.045,.083)*max(0.,-n.y)*vault;
    float d=length((local-vec3(0.,-.751,.767))*vec3(1.,1.03,1.45));
    c+=vec3(.126,.062,.014)*(1.-smoothstep(.38,.872,d))*smoothstep(.40,.59,d);
    if(material==2)c+=.077*lobe(r,key,11.);
    if(material==3)c+=vec3(.048,.04,.019);
    c*=.70+.30*smoothstep(-1.53,-1.09,local.y);
    c+=pool*.118*lobe(n,vec3(-.67,1.,.15),6.5);
    if(pile)c+=.009;
  }
  // Roll off grazing highlights without clipping detail on the pale fabric.
  vec3 over=max(c-.852,0.);
  c=min(c,vec3(.852))+.148*(1.-exp(-over*7.45));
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
  const scene=gl.getUniformLocation(prog,'scene'),action=gl.getUniformLocation(prog,'action'),blink=gl.getUniformLocation(prog,'blink');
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
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return (x,y,pose,lids=0)=>{
    const w=gl.canvas.width,h=gl.canvas.height,k=2*Math.min(w/4.255,h/3.85);
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(scene,x,y,k/w,k/h);
    gl.uniform4fv(action,pose);gl.uniform1f(blink,lids);
    gl.bindVertexArray(surface);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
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
      <svg class="zz-stars" viewBox="0 0 720 590" preserveAspectRatio="none" aria-hidden="true">
        <defs><path id="zz-glint" d="M0 -18C1 -6 3 -2 13 0C3 2 1 6 0 18C-1 6 -3 2 -13 0C-3 -2 -1 -6 0 -18Z"/></defs>
        <g fill="#ffdf9b">
          <use href="#zz-glint" transform="translate(121 201) scale(.98)"/>
          <use href="#zz-glint" transform="translate(599 126) scale(.68)"/>
          <use href="#zz-glint" transform="translate(626 424) scale(.46)"/>
        </g>
        <g fill="#e3d9ff">
          <use href="#zz-glint" transform="translate(104 172) scale(.4)"/>
          <use href="#zz-glint" transform="translate(239 31) scale(.42)"/>
          <use href="#zz-glint" transform="translate(647 272) scale(.81)"/>
          <use href="#zz-glint" transform="translate(94 386) scale(.53)"/>
        </g>
        <g fill="#ecdbff" opacity=".68">
          <circle cx="58" cy="265" r="2.2"/><circle cx="86" cy="83" r="1.3"/>
          <circle cx="140" cy="117" r="2"/><circle cx="149" cy="282" r="1.6"/>
          <circle cx="322" cy="61" r="1.4"/><circle cx="125" cy="456" r="1.9"/>
          <circle cx="568" cy="207" r="1.4"/><circle cx="633" cy="82" r="1.85"/>
          <circle cx="663" cy="232" r="1.9"/><circle cx="585" cy="281" r="2.2"/>
          <circle cx="651" cy="365" r="1.4"/><circle cx="548" cy="482" r="1.45"/>
        </g>
      </svg>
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
const poster=story.querySelector('.zz-toy img').cloneNode();
poster.alt='A dark purple, winged plush cat holding a yellow star';
poster.className='zz-poster';
function finishLoading(){
  if(!poster.isConnected)return;
  poster.remove();
  scene.removeAttribute('aria-busy');
}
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
  let tilt=0,ear=0,wing=0,paw=0,lids=0;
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
        const blink=Math.max(0,Math.min(1,(.128-abs(b-.575))/.063));
        lids=blink*blink*(3-2*blink);
        ear=.137*sin(b*PI*5)*s;
        wing=.34*sin(b*PI*4)*s;
      }
      if(b===1)motion=null;
    }else if(progress===1)motion=null;
  }
  draw(yaw,pitch,[tilt,ear,wing,paw],lids);
  finishLoading();
  if(motion)queue();
}
function setMode(model){
  button.hidden=!model && !draw;
  button.dataset.mode=model?'model':'walkthrough';
  button.querySelector('span').textContent=model?'How it works':'View in 3D';
  brand.textContent=model?'3D concept model':brandText;
  story.toggleAttribute('inert',model);
  story.setAttribute('aria-hidden',String(model));
  scene.hidden=!model;
  card.setAttribute('aria-label',model?'Super ZaiZai · 3D concept model':originalLabel);
  if(model){
    resize();
    if(draw && visible && !seen){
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
  if(draw && visible && !scene.hidden) {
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
  finishLoading();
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
    if(!gl || gl.isContextLost())return fallback();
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
// Keep the same pose and framing on screen while the worker prepares the fur.
if(home && !story.contains(document.activeElement) && card.dataset.stage==='0'){
  scene.setAttribute('aria-busy','true');
  stage.append(poster);
  setMode(true);
}
nearby.observe(card);
})();
