/* Super ZaiZai. Interactive concept model and local material study.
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
  // Packed geometry is generated once in the worker. The surface carries UV
  // coordinates for the embroidery and knit. Each strand is a pair of compact vertices.
  const stride=13,points=new Float32Array(83000*stride),
    indices=new Uint32Array(630000);
  let fibers,locations,directions,tufts=0;
  let pi=0,ii=0,fi=0;
  const layers=[],grids=[];
  const BODY=0,HEAD=1,EAR=2,FOOT=4,ARM=6,EYE=8,SCARF=10,TAIL=11,GROUND=12;
  const FELT=0,GLASS=1,SUEDE=2,NOSE=3,THREAD=4,FUR=5,RIM=6,KNIT=7,SHADOW=8,METAL=9;
  const cream=[.958,.909,.826], milk=[.996,.959,.903],apricot=[.856,.596,.367],
    caramel=[.682,.357,.15],pink=[.88,.562,.475],petal=[.948,.731,.647],
    cotton=[.235,.439,.425],cocoa=[.234,.13,.102],ink=[.127,.080,.058];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const soft=x=>x*x*(3-2*x);
  const fade=x=>soft(clamp(x));
  const exp=x=>Math.exp(-x*x);
  const spot=(x,y)=>Math.exp(-x*x-y*y);
  const bez=(a,b,c,d,t)=>{
    const q=1-t;return a.map((x,j)=>q*q*q*x+3*q*t*(q*b[j]+t*c[j])+t*t*t*d[j]);
  };
  // Smooth three-dimensional value noise with a fixed seed, shared across
  // seams so fur clumps and changes in direction follow the stuffed form.
  const noise=new Float32Array(65536);
  for(let i=0;i<noise.length;i++)noise[i]=2*random()-1;
  const linear=(x,y,t)=>x+(y-x)*t;
  function field(x,y,z) {
    const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
    const k=a+b*157+c*5759;
    const i=soft(x-a),j=soft(y-b),t=soft(z-c);
    const line=l=>linear(noise[l&65535],noise[l+1&65535],i);
    return linear(linear(line(k),line(k+157),j),linear(line(k+5759),line(k+5916),j),t);
  }
  const weave=(x,y,z,n)=>field(x*n+4.34,y*n+9.72,z*n+42.9);
  function tuft(x,y,z,part,length){
    const a=field(11*x,11*y,11*z),b=field(13*x+12,13*y,13*z);
    const d=field(27*x+3*a,27*y+2*b,27*z),e=field(32*x,32*y,32*z+42);
    let dx=.1,dy=-.48,dz=.09;
    if(part===HEAD) {
      const front=fade((z-.27)*3.5);
      const eye=Math.hypot(abs(x)-.413,y-.506);
      const muzzle=spot(x/.321,(y-.312)/.165);
      length*=1-front*Math.max(.904*muzzle,.93*(1-fade((eye-.095)*9)));
      dx=.84*Math.tanh(3*x);
      dy=.63*Math.tanh((y-.57)*4)-.25;
      dz=-.56+.35*front;
    } else if(part===EAR || part===EAR+1) {
      dx=.35*Math.sign(x);dy=.69;dz=-.19;
    } else if(part===BODY) {
      dx=.21*Math.sign(x);dy=-.81;
    } else if(part===ARM || part===ARM+1) {
      dx=-.28*Math.sign(x);dy=-.74;dz=.24;
    } else if(part===TAIL) {
      dx=.34;dy=.12;dz=.63;
    } else if(part===FOOT || part===FOOT+1) {
      dz=.47;dy=-.4;dx=.08*Math.sign(x);
    }
    const pile=length*(.88+.24*a+.24*d+.16*e);
    return [dx+.48*a+.342*d,dy+.49*b+.29*e,dz+.37*e+.31*b,pile];
  }
  // Allocate strands by surface area, not by UV density. In particular this
  // keeps the coat at the crown and the paw tips free of polar artifacts.
  function coat(start,nu,nv,part,hairs,length) {
    const row=(nu+1)*stride;
    const weights=new Float32Array(nu*nv);
    const flow=new Float32Array((nu+1)*(nv+1)*4);
    let area=0;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const k=j*(nu+1)+i,o=start+k*stride;
      const x=points[o],y=points[o+1],z=points[o+2];
      const size=typeof length==='function'?length(i/nu,j/nv,x,y,z):length;
      flow.set(tuft(x,y,z,part,size),4*k);
      if(i===nu || j===nv)continue;
      const a=o+row,b=o+stride,c=a+stride;
      const ax=points[c]-x,ay=points[c+1]-y,az=points[c+2]-z;
      const bx=points[b]-points[a],by=points[b+1]-points[a+1],bz=points[b+2]-points[a+2];
      area+=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx);
      weights[j*nu+i]=area;
    }
    let cell=0;
    for(let i=0;i<hairs;i++){
      const at=(i+random())*area/hairs;
      while(cell+1<weights.length && weights[cell]<at)cell++;
      const k=cell+Math.floor(cell/nu),o=start+k*stride;
      const s=random(),t=random();
      const sample=(p,a,b,c)=>linear(linear(p[a],p[a+b],s),linear(p[a+c],p[a+c+b],s),t);
      const attr=d=>sample(points,o+d,stride,row);
      const brush=d=>sample(flow,4*k+d,4,(nu+1)*4);
      const nx=attr(3),ny=attr(4),nz=attr(5);
      const gx=brush(0)+(random()-.5)*.67,gy=brush(1)+(random()-.5)*.67,gz=brush(2)+(random()-.5)*.67;
      const lean=gx*nx+gy*ny+gz*nz;
      const rise=.53+.28*random()-lean;
      const len=brush(3)*(.52+.56*random()+(random()>.985?.46:0));
      // Each pair of 16-byte vertices encodes a fibre. Interleave the
      // roots so a shorter draw still covers every surface during a drag.
      const index=fi>>5,batch=index%8;
      const off=((index>>3)+batch*(tufts>>3)+Math.min(batch,tufts%8))*32;
      const x=attr(0)-.002*nx,y=attr(1)-.002*ny,z=attr(2)-.002*nz;
      const dx=len*(gx+nx*rise),dy=len*(gy+ny*rise),dz=len*(gz+nz*rise);
      const tint=204+31*random(),r=attr(6)*tint,g=attr(7)*tint,b=attr(8)*tint;
      for(let j=0;j<2;j++){
        const v=off+j*16,a=v>>1;
        locations[a]=(x+j*dx)*16383;
        locations[a+1]=(y+j*dy)*16383;
        locations[a+2]=(z+j*dz)*16383;
        directions[v+6]=Math.max(-127,Math.min(127,121*(nx+2.*dx)));
        directions[v+7]=Math.max(-127,Math.min(127,121*(ny+2.*dy)));
        directions[v+8]=Math.max(-127,Math.min(127,121*(nz+2.*dz)));
        fibers[v+9]=part;fibers[v+10]=FUR;
        fibers[v+11]=Math.min(255,r);fibers[v+12]=Math.min(255,g);fibers[v+13]=Math.min(255,b);
        fibers[v+14]=j*255;
      }
      fi+=32;
    }
  }
  function patch(f,nu,nv,color,group=BODY,material=FELT,side=1,hairs=0,length=.053) {
    const start=pi/stride;
    grids.push([start,nu,nv,side]);
    for(let j=0;j<=nv;j++) {
      const v=j/nv;
      for(let i=0;i<=nu;i++) {
        const u=i/nu,p=f(u,v);
        const a=f(Math.max(0,u-.00015),v),b=f(Math.min(1,u+.00015),v);
        const c=f(u,Math.max(0,v-.00015)),d=f(u,Math.min(1,v+.00015));
        const n=mul(unit(cross(minus(b,a),minus(d,c))),side);
        const shade=typeof color==='function'?color(u,v,p):color;
        points.set(p,pi);points.set(n,pi+3);points.set(shade,pi+6);
        points[pi+9]=group;points[pi+10]=material;
        points[pi+11]=u;points[pi+12]=v;pi+=stride;
        if(i&&j) {
          const k=start+j*(nu+1)+i,l=k-nu-1;
          indices.set(side<0?[l-1,k,l,l-1,k-1,k]:[l-1,l,k,l-1,k,k-1],ii);ii+=6;
        }
      }
    }
    if(hairs)layers.push([start*stride,nu,nv,group,hairs,length]);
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
  function tube(path,r,color,group,count=25,sides=7,material=THREAD,hairs=0,length=.021) {
    patch((u,v)=>{
      const center=path(v);
      const t=unit(minus(path(Math.min(1,v+.002)),path(Math.max(0,v-.002))));
      const a=unit(cross(t,group===TAIL||Math.abs(t[2])>.98?[0,1,0]:[0,0,1])),b=cross(t,a);
      const radius=typeof r==='function'?r(v):r;
      return plus(center,mul(plus(mul(a,cos(TAU*u)),mul(b,sin(TAU*u))),radius));
    },sides,count,color,group,material,1,hairs,length);
  }
  function stitches(path,count,r,col,group) {
    for(let i=0;i<count;i++)tube(t=>path((i+t*.56)/count),t=>r*(.6+.4*sin(PI*t)),col,group,3,5);
  }
  function front(x,y,center,r,n) {
    const dx=abs((x-center[0])/r[0]),dy=abs((y-center[1])/r[1]);
    return center[2]+r[2]*pow(Math.max(.0001,1-pow(dx,n)-pow(dy,n)),1/n);
  }

  // A single stuffed head with a fuller lower cheek, gathered eye sockets
  // and two rounded muzzle lobes. Facial details use the same surface.
  const hc=[0,.57,.027],hr=[.985,.788,.811],bc=[0,-.789,-.065],br=[.705,.716,.635];
  const width=y=>1-.112*(y-.57)+.034*exp((y-.356)/.213);
  function sculpt(x,y,z) {
    const dx=abs(x);
    const eye=spot((dx-.413)/.183,(y-.506)/.16);
    const brow=spot((dx-.397)/.204,(y-.67)/.105);
    const cheek=spot((dx-.473)/.328,(y-.282)/.197);
    const muzzle=spot((dx-.124)/.172,(y-.31)/.138);
    const chin=spot(x/.24,(y-.166)/.132);
    const seam=exp(x/.021)*fade((y-.842)*2);
    const forehead=spot(x/.175,(y-.506)/.381);
    return z+fade(z*3)*(.136*muzzle+.066*chin+.089*cheek+.046*forehead-.062*eye+.027*brow)
      -.009*seam*Math.sign(z)+.007*weave(x,y,z,4.9);
  }
  function face(x,y,d=0) {
    const z=front(x/width(y),y,hc,hr,2.08)-hc[2];
    return [x,y,hc[2]+sculpt(x,y,z)+d];
  }
  function ginger(x,y,z) {
    const a=weave(x,y,z,4.2),b=weave(x,y,z,14);
    const dx=abs(x+.041*sin(4*y));
    const cap=y-.779+.44*dx+.374*fade((.5-z)*2)+.027*a;
    const split=.114+.375*exp((y-.422)/.286)+.078*exp((y-.702)/.24);
    const white=1-fade((dx-split-.031*b)*12);
    const patch=fade(10*(cap+.092*a+.032*b))*(1-white*fade((z+.054)*4));
    const tab=dx-.046*sin(8*y)-.023*b;
    let stripe=.78*exp((tab-.341+.033*sin(13*y))/.066)*fade((y-.738)*5.5)
       +.65*exp((tab-.561+.042*cos(11*y))/.071)*fade((y-.682)*6)
       +.47*exp((y-.691+.17*z)/.056)*fade((dx-.667)*5)
       +.57*exp((y-.535+.2*z)/.045)*fade((dx-.745)*6);
    stripe+=.18*fade((y-.85)*2)+.12*a+.048*b;
    const fur=mix(milk,mix(apricot,caramel,clamp(stripe)),patch);
    const eyes=spot((abs(x)-.413)/.168,(y-.506)/.157);
    const snout=spot(x/.119,(y-.381)/.084);
    const ears=spot((abs(x)-.739)/.267,(y-1.123)/.198);
    const crease=exp(x/.015)*fade((y-.829)*3);
    return mul(fur,1-.298*ears-.113*crease-.064*fade((.109-y)*4)
      -(.377*eyes+.22*snout)*fade(z*3)+.021*b+.031*a);
  }
  ball(hc,hr,(u,v,p)=>ginger(...p),HEAD,{n:132,exponent:2.08,
    bend:p=>{
      const x=p[0]*width(p[1]+hc[1]),y=p[1]+hc[1];
      return [x,p[1],sculpt(x,y,p[2])];
    },hairs:86600,length:.063});
  // A blush-pink thread nose, with a stitched, slightly asymmetric smile.
  ball(face(0,.404,.037),[.089,.055,.046],[.79,.425,.352],HEAD,
    {n:38,material:NOSE,exponent:2.38,bend:p=>[p[0]*(1+6.25*p[1]),p[1]+.008*p[0],p[2]]});
  tube(t=>face(0,.382-.083*t,.019),.0091,cocoa,HEAD,13);
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    tube(t=>{
      const [x,y]=bez([0,.315],[.038,.252],[.106,.253],[.143,.309+.007*s],t);
      return face(x*s,y,.021);
    },t=>.011*(1-.48*t**6),cocoa,HEAD,30,8);
    const eye=face(s*.413,.506,.012);
    const tilt=p=>Y(X(p,.025),s*.238);
    ball(eye,[.138,.136,.081],[.218,.114,.061],EYE+i,{n:37,material:RIM,bend:tilt});
    ball(plus(eye,tilt([0,0,.038])),[.126,.127,.099],ink,EYE+i,
      {n:48,material:GLASS,bend:tilt});
    // A thick rolled, rounded ear with a shaped recess in the front.
    function ear(a,t,d=0) {
      const r=.369*sqrt(Math.max(.000001,1-t))*(1.044-.099*t+.097*sin(t*PI));
      const u=sin(a),v=cos(a),x=r*u;
      const inside=Math.max(0,v)**3*exp((t-.516)/.315);
      return [s*(.485+.403*t+x),.797+.81*t-.267*x,
        .081+.073*t+.718*r*v-.169*inside+.079*u*(1-t)+d];
    }
    patch((u,v)=>ear(TAU*u,v),64,41,(u,v,p)=>{
      const well=Math.max(0,cos(u*TAU))**3*exp((v-.596)/.25);
      return mul(mix(apricot,caramel,clamp(.05+.39*v+.19*weave(...p,7))),
        .95-.44*well);
    },EAR+i,FELT,s,6900,(u,v)=>.041-.013*fade((v-.72)*4)-.027*fade((cos(TAU*u)-.56)*5)*fade((v-.19)*7));
    const inset=(u,v)=>ear((u-.5)*1.83*pow(Math.max(.0001,sin(v*PI)),.47),.281+.554*v,.016);
    patch(inset,32,30,(u,v,p)=>{
      const pocket=pow(Math.max(0,sin(PI*u)*sin(PI*v)),.51);
      return mul(mix(cream,[.964,.655,.586],clamp(1.55*pocket)),1-.405*(1-v)*pocket+.036*weave(...p,23));
    },EAR+i,SUEDE,s,2600,.022);
    // Fine translucent-looking nylon whiskers, curved differently on each side.
    for(let j=0;j<3;j++){
      const root=face(s*(.239+.022*(j%2)),.333-.063*j,.006);
      tube(t=>bez(root,[s*.493,.37-.1*j,.989],[s*.773,.423-.157*j,.878],
        [s*(.962-.041*j+.017*s),.329-.148*j+.028*s,.703],t),
        t=>(.00311-.0022*t),[.89,.803,.712],HEAD,22,4,THREAD);
    }
  }
  // Sitting haunches and a plump torso with a flat patch against the table.
  const table=y=>y< -1.409 ? -1.409-.064*Math.tanh((-y-1.409)/.064):y;
  ball(bc,br,(u,v,[x,y,z])=>{
    const saddle=fade(7*(-z+.13+.33*x+.049*weave(x,y,z,7)));
    return mul(mix(cream,apricot,saddle),
      .91+.064*weave(x,y,z,8)-.16*exp(x/.018)*fade(-z*3));
  },BODY,{exponent:2.28,n:68,bend:p=>[p[0]*(1-.302*p[1]),table(p[1]+bc[1])-bc[1],p[2]*(1-.31*p[1])-.073*p[1]],
    hairs:23000,length:.071});
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    const foot=[s*.635,-1.119,.337],flop=p=>Z(Y(X(p,-.26),s*.36),-s*.42);
    ball(foot,[.325,.396,.425],(u,v,[x,y,z])=>{
      const sock=fade(13*(z-.204)+.28*weave(x,y,z,9));
      return mix(apricot,milk,sock);
    },FOOT+i,{bend:p=>{
      p=flop(p);p[1]=table(p[1]+foot[1])-foot[1];return p;
    },n:47,hairs:9200,length:(u,v,x,y,z)=>.069-.055*fade((z-.575)*7)});
    const pad=(x,y,z,r,tone,n=22)=>ball(plus(foot,flop([x,y,z])),r,tone,FOOT+i,{bend:flop,n,material:SUEDE});
    pad(0,-.045,.405,[.129,.102,.034],pink);
    stitches(t=>plus(foot,flop([.107*sin(t*TAU),-.045+.084*cos(t*TAU),.426])),
      16,.0039,[.99,.74,.61],FOOT+i);
    for(let j=-1;j<=1;j++)pad(j*.122,.137-.047*abs(j),.399-.014*abs(j),[.046,.059,.028],petal);
    // Forelegs are gently tapered at the shoulder. A pair of small gathers
    // under the nap separates the toes without rigid geometric rings.
    const arm=[s*.398,-.783,.491];
    const roll=p=>Z(X(p,-.533),-s*(.328+.021*s));
    const gather=([x,y,z])=>{
      const h=fade((-y-.116)*4.5);
      const cleft=exp((abs(x)-.073)/.017)*h*h*fade(10*z+.28);
      return roll([x*(.9+.22*h),y+.025*cleft,z*(.93+.26*h)-.024*cleft]);
    };
    ball(arm,[.234,.552,.209],(u,v,[x,y,z])=>{
      const sock=fade((y+.765+.032*s+.035*weave(x,y,z,8))*9);
      return mix(milk,mix(apricot,caramel,.43*exp((y+.591-.094*x)/.058)),sock);
    },ARM+i,{bend:gather,n:53,hairs:10500,length:(u,v)=>.053-.032*fade(-cos(TAU*u)*4)*fade((.43-v)*9)});
    function palm(x,y,w,h){
      patch((u,v)=>{
        const a=TAU*u,b=x+w*cos(a)*v,c=y+h*sin(a)*v;
        const d=-.209*sqrt(Math.max(.002,1-(b/.234)**2-(c/.552)**2));
        return plus(arm,gather([b,c,d-.014-.021*sqrt(1-v*v)]));
      },24,8,pink,ARM+i,SUEDE,1);
    }
    palm(0,-.337,.093,.059);
    for(const j of [-1,0,1])palm(.077*j,-.448+.019*abs(j),.029,.032);
  }

  // Two cubic arcs carry the striped tail around the body, resting on the floor.
  const tail=t=>t<.61?
    bez([-.01,-1.178,-.48],[.52,-1.3,-.983],[1.135,-1.32,-.73],[1.204,-1.269,-.104],t/.61):
    bez([1.204,-1.269,-.104],[1.194,-1.232,.319],[1.179,-1.041,.462],[1.078,-.725,.421],(t-.61)/.39);
  tube(tail,t=>(.152+.037*t)*sqrt(Math.max(.00001,1-t**16)),(u,v,p)=>{
    const a=weave(...p,10);
    const stripe=fade(.66+sin(38*v+.38*a));
    return mix(mix(apricot,caramel,.83*stripe),cream,fade((v+.015*a-.874)*22));
  },TAIL,75,34,FELT,18400,.081);

  // A rib-knit scarf. The wale direction and the folded edges are modeled
  // independently of the smaller stockinette stitches in the fragment shader.
  function collar(a,b,d=0) {
    const low=cos(b),y=sin(b);
    const p=.614+(.112+d)*low+.012*sin(3*a+.51)+.008*sin(7*a-.2);
    const fold=.016*cos(3*b+sin(a*3))+.005*cos(74*a)*Math.max(0,low);
    return [(p+.007)*sin(a),-.25+(.154+d)*y+.064*sin(a-.47)+.018*sin(3*a+.78),
      (p+fold)*cos(a)-.021];
  }
  patch((u,v)=>collar(TAU*u,TAU*v),245,44,(u,v,p)=>mul(cotton,
    .974+.052*weave(...p,11)-.043*cos(u*TAU*74)),SCARF,KNIT,1,14200,.018);
  const end=(u,v)=>{
    const a=TAU*u,w=.165-.02*sin(PI*v),x=w*sin(a),d=.049*cos(a);
    const t=.153-.115*v-.075*sin(v*PI);
    return [t+x,-.244-.632*v+.132*x+.018*sin(8*x+2*v),
      .641+.055*exp((v-.184)/.179)+.072*v+.012*sin(v*PI*3)+d+.761*x*x+.062*x];
  };
  const stripe=v=>fade((.031-abs(v-.802))*168)+fade((.016-abs(v-.883))*150);
  patch(end,68,92,(u,v,p)=>mul(mix(cotton,cream,stripe(v)),
    .947+.072*weave(...p,12)-.043*cos(15*TAU*u)),SCARF,10,-1,4100,.011);
  tube(t=>end(t,1),.011,cotton,SCARF,60,8,THREAD);
  for(let j=0;j<17;j++){
    const x=.003+.485*j/16,y=.048+.034*random();
    const p=end(x-.245,1);
    tube(t=>plus(p,[.018*t+.006*sin(t*4+j),-t*y,.007*sin(t*5+j)]),
      t=>.0095*(1-.22*t),mul(cotton,.86+.25*random()),SCARF,7,5,THREAD,32,.015);
  }
  // Fold where the loose end is threaded through the scarf.
  ball([.128,-.299,.683],[.187,.132,.1],(u,v,p)=>mul(cotton,
    .991+.064*weave(...p,10)-.062*cos(TAU*u*19)),SCARF,{
    n:65,material:11,exponent:2.52,bend:p=>Z(X(p,.14),-.268),hairs:2100,length:.016});
  // A leather maker's patch stitched to the ribbing, with the same little
  // mark as the product header. It follows the fabric when seen in profile.
  const tan=[.89,.645,.393],burnish=[.45,.223,.106],stitch=[.965,.786,.561];
  const badge=(x,y,d=.023)=>{
    const v=.561-y/.632,w=.165-.02*sin(PI*v);
    const pos=end(Math.asin(x/w)/TAU,v);
    return plus(pos,[0,0,d]);
  };
  const edge=(t,v=1,d=.018)=>{
    const a=TAU*t,squash=q=>Math.sign(q)*pow(abs(q),.375);
    return badge(.104*squash(cos(a))*v,.099*squash(sin(a))*v,d);
  };
  patch((u,v)=>edge(u,v,.022-.01*pow(v,11)),48,9,(u,v)=>mix(tan,burnish,.47*pow(v,12)),SCARF,SUEDE,-1);
  tube(t=>edge(t,1,.009),.005,burnish,SCARF,52,6);
  stitches(t=>edge(t,.845,.024),24,.0028,stitch,SCARF);
  tube(t=>badge(.054*cos(t*PI),.002+.06*sin(t*PI),.027),.0064,burnish,SCARF,24);
  for(const s of [-1,1])tube(t=>badge(s*.054,.003-.055*t,.027),.0064,burnish,SCARF,6);
  tube(t=>badge(.054*(2*t-1),-.052-.008*abs(sin(PI*5*t)),.027),.0064,burnish,SCARF,35);
  ball(badge(0,.018,.027),[.015,.015,.005],burnish,SCARF,{n:14,material:THREAD});
  tube(t=>badge(.02*(2*t-1),-.014-.01*sin(t*PI),.027),.005,burnish,SCARF,12);
  // Compute soft ambient occlusion from the actual pieces, before growing
  // the pile. A Fibonacci set of orthographic depth maps is rasterized in
  // the worker. No shadow passes, textures or readbacks on the UI thread.
  function shadeSeams() {
    const side=182,s=side/4.02,num=pi/stride,passes=32;
    const depth=new Float32Array(side*side),x=new Float32Array(num),
      y=new Float32Array(num),z=new Float32Array(num),visibility=new Float32Array(num),
      weight=new Float32Array(num),occlusion=new Float32Array(num);
    for(let pass=0;pass<passes;pass++) {
      const a=pass*2.39996323,dy=1-(2*pass+1)/passes,sn=sin(a),cs=cos(a);
      const h=sqrt(1-dy*dy),dx=h*sn,dz=h*cs;
      depth.fill(-10);
      for(let j=0,k=0;j<num;j++,k+=stride) {
        const u=points[k],v=points[k+1],w=points[k+2];
        const f=sn*u+cs*w;
        x[j]=side/2+s*(cs*u-sn*w);
        y[j]=side/2+s*(h*v-dy*f);
        z[j]=dy*v+h*f;
      }
      for(let i=0;i<ii;i+=3) {
        const A=indices[i],B=indices[i+1],C=indices[i+2];
        // The waving arm uses a moving analytic contact volume instead.
        if(points[A*stride+9]===ARM+1)continue;
        const ax=x[A],ay=y[A],az=z[A],bx=x[B],by=y[B],cx=x[C],cy=y[C];
        const start=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),end=Math.min(side-1,Math.max(ax,bx,cx));
        if(start>end)continue;
        const lo=Math.max(0,Math.ceil(Math.min(ay,by,cy))),hi=Math.min(side-1,Math.max(ay,by,cy));
        if(lo>hi)continue;
        const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,det=ex*fy-ey*fx;
        if(abs(det)<.00001)continue;
        const u=fy/det,v=-fx/det,m=-ey/det,n=ex/det;
        for(let row=lo;row<=hi;row++) {
          let l=u*(start-ax)+v*(row-ay),r=m*(start-ax)+n*(row-ay);
          for(let col=start;col<=end;col++,l+=u,r+=m) {
            if(l<0||r<0||l+r>1)continue;
            const b=col+side*row;
            depth[b]=Math.max(depth[b],az+l*(z[B]-az)+r*(z[C]-az));
          }
        }
      }
      for(let j=0,k=0;j<num;j++,k+=stride) {
        const q=points[k+3]*dx+points[k+4]*dy+points[k+5]*dz;
        if(q<=.045) continue;
        const gap=(depth[Math.round(x[j])+side*Math.round(y[j])]??-10)-z[j];
        weight[j]+=q;
        visibility[j]+=q*(1-.88*fade((gap-.008/q)*18));
      }
    }
    for(let i=0;i<num;i++)occlusion[i]=weight[i]>0?visibility[i]/weight[i]:1;
    // Diffuse the finite sample noise along adjacent triangles, keeping
    // disconnected parts separate, even if they are close in space.
    for(let pass=0;pass<2;pass++){
      weight.fill(0);visibility.fill(0);
      for(let i=0;i<ii;i+=3){
        const a=indices[i],b=indices[i+1],c=indices[i+2];
        const mean=occlusion[a]+occlusion[b]+occlusion[c];
        for(let j=i;j<i+3;j++){visibility[indices[j]]+=mean;weight[indices[j]]+=3;}
      }
      for(let i=0;i<num;i++)if(weight[i])occlusion[i]=visibility[i]/weight[i];
    }
    for(let j=0,k=0;j<num;j++,k+=stride){
      const ao=points[k+9]===ARM+1?1:.206+.794*pow(occlusion[j],.662);
      for(let h=6;h<=8;h++)points[k+h]*=ao;
    }
  }
  shadeSeams();
  for(const layer of layers)tufts+=layer[4];
  fibers=new Uint8Array(32*tufts);
  directions=new Int8Array(fibers.buffer);
  locations=new Int16Array(fibers.buffer);
  for(const layer of layers)coat(...layer);
  const count=ii;
  // Use the same vertices and seams with a coarser triangulation in motion.
  for(const [start,nu,nv,side] of grids) {
    const sw=nu>14?2:1,sh=nv>12?2:1;
    for(let j=0;j<nv;j+=sh)for(let i=0;i<nu;i+=sw) {
      const a=start+j*(nu+1)+i,b=a+Math.min(sw,nu-i);
      const d=a+Math.min(sh,nv-j)*(nu+1),c=d+b-a;
      indices.set(side<0?[a,c,b,a,d,c]:[a,b,c,a,c,d],ii);ii+=6;
    }
  }
  const low=ii-count;
  // Elliptical layers approximate a softbox shadow and the much narrower
  // contact patches under the torso, haunches and tail.
  function contact(x,z,w,h,opacity,drift=0){
    const k=pi/stride;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      points.set([a,b,0,x,-1.473,z,w,h,opacity,GROUND,SHADOW,drift,0],pi);pi+=stride;
    }
    indices.set([k,k+1,k+2,k,k+2,k+3],ii);ii+=6;
  }
  contact(0,0,2.49,.59,.25,.432);
  contact(0,-.022,1.963,.371,.44,.213);
  contact(0,-.061,1.066,.183,.764);
  for(const s of [-1,1]){
    contact(s*.622,.35,.767,.202,.524,.052);
    contact(s*.622,.35,.448,.083,.735);
  }
  for(let i=2;i<9;i++){
    const [x,y,z]=tail(i*.1);
    contact(x,z,.47,.144,i<8?.45:.24,.028);
  }
  if(pi>points.length||ii>indices.length||fi>fibers.length)throw new RangeError('Plush geometry exceeds the allocated buffers');
  return {count,low,points:points.subarray(0,pi),indices:indices.subarray(0,ii),fibers:fibers.subarray(0,fi)};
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
layout(location=4)in vec4 detail;
uniform vec4 scene;
uniform vec4 action;

uniform float blink;
out vec3 point, color, normal, local;
out vec2 uv;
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
  uv=detail.xy;
  if(part==12){
    vec3 base=norm;
    base.xz=turn(-scene.x)*base.xz;
    base.yz=turn(scene.y)*base.yz;
    float h=max(abs(scene.y),.09);
    vec2 extent=dye.xy*vec2(1.,1.+1.62*h);
    vec2 center=vec2(base.x+detail.x,base.y-.035+detail.x*h*.46);
    float w=1.-base.z/10.5;
    gl_Position=vec4((center+position.xy*extent)*scene.zw,.87*w,w);
    uv=gl_Position.xy/w;
    color=vec3(.166,.098,.061);
    point=vec3(position.xy,dye.z*smoothstep(-.29,-.077,scene.y));
    normal=vec3(0.,1.,0.);
    return;
  }
  bool strand=material==5;
  if(strand){p*=2.;local=p;}
  float mirror=part%2==0?-1.:1.;
  bool eye=part==8||part==9;
  if(eye && blink>0.) {
    float s=1.-blink*.882;
    float dx=(abs(p.x)-.413)*8.;
    p.y=.506+(p.y-.506)*s+(.018-.038*dx*dx)*blink;
    n.y=n.y/s;
    if(blink>.82)material=6;
  }
  if(part==2||part==3) {
    vec2 joint=vec2(mirror*.691,.984);
    mat2 twitch=turn(mirror*action.y);
    p.xy=twitch*(p.xy-joint)+joint;
    n.xy=twitch*n.xy;
  }
  if((part>=1 && part<=3) || eye) {
    mat2 tilt=turn(.056+action.x);
    p.xy=tilt*(p.xy-vec2(0.,.071))+vec2(0.,.071);
    n.xy=tilt*n.xy;
    p.y+=.013*action.w;
  }
  float raised=smoothstep(0.,.86,action.w);
  if(part==7 && action.w>0.) {
    vec3 shoulder=vec3(.516,-.459,.289);
    p-=shoulder;
    mat2 a=turn(.349),b=turn(.533),c=turn(-2.846*raised);
    p.xy=a*p.xy; n.xy=a*n.xy;
    p.yz=b*p.yz; n.yz=b*n.yz;
    p.xz=c*p.xz; n.xz=c*n.xz;
    mat2 reach=turn(-.533+.273*raised);
    mat2 wave=turn(-.349+action.w*1.44+.697*raised);
    p.yz=reach*p.yz; n.yz=reach*n.yz;
    p.xy=wave*p.xy; n.xy=wave*n.xy;
    p+=shoulder;
    p.z+=.133*raised;
  }
  if(part==11){
    float swish=action.z*.3*smoothstep(.21,1.1,p.x);
    mat2 rot=turn(swish);
    p.xz=rot*(p.xz-vec2(.79,-.58))+vec2(.79,-.58);
    n.xz=rot*n.xz;
  }
  // Short-range occlusion with joint-dependent contact as the paw lifts.
  float ao=1.;
  if(part==1 && blink>0. && local.z>.38){
    vec2 dist=(vec2(abs(local.x),local.y)-vec2(.413,.506))/vec2(.157,.151);
    ao*=1.+blink*1.4*exp(-dot(dist,dist)*1.46);
  }
  if(part!=1 && !eye){
    float d=length((p-vec3(0.,.535,.029))/vec3(1.01,.799,.84));
    ao*=.84+.16*smoothstep(.959,1.33,d);
  }
  if(part==1 || part==0 || part==7 || part==6){
    float band=length(vec2(length(p.xz+vec2(0.,.02))-.617,p.y+.251));
    ao*=.86+.14*smoothstep(.124,.355,band);
  }
  if(part==0||part==10||part==4||part==5){
    vec3 q=vec3(abs(p.x),p.yz)-vec3(.398,-.783,.491);
    q.xy=turn(.345)*q.xy;q.yz=turn(.533)*q.yz;
    float arm=length(q/vec3(.231,.55,.233));
    ao*=mix(.50+.50*smoothstep(.93,1.74,arm),1.,p.x>0.?raised:.77);
  }
  if(part==4||part==5||part==6||part==7||part==11||part==10) {
    float d=length((p-vec3(0.,-.808,-.065))/vec3(.702,.732,.635));
    ao*=.862+.138*smoothstep(.92,1.37,d);
  }
  if(part==0||part==6||part==7||part==11){
    vec3 q=vec3(abs(p.x),p.yz)-vec3(.635,-1.119,.337);
    ao*=.833+.167*smoothstep(.345,.583,length(q));
  }
  if(part==7)ao*=1.-.43*(1.-raised)*(1.-smoothstep(.84,1.42,length((p-vec3(0.,-.79,-.065))/vec3(.73,.73,.67))));
  p.y=max(p.y,-1.487);
  mat2 yaw=turn(-scene.x),pitch=turn(scene.y);
  p.xz=yaw*p.xz;n.xz=yaw*n.xz;
  p.yz=pitch*p.yz;n.yz=pitch*n.yz;
  if(strand)ao*=.929+.276*uv.x;
  normal=n;point=p;color=dye*ao;
  gl_Position=vec4(p.x*scene.z,(p.y-.035)*scene.w,-p.z*.23,1.-p.z/10.5);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 point,color,normal,local;
in vec2 uv;
flat in int material;
out vec4 pixel;
float grain(vec3 p) {
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float lobe(vec3 r,vec3 d,float k){return pow(max(0.,dot(r,normalize(d))),k);}
float pane(vec2 at, vec2 size, float blur){
  vec2 d=abs(at)-size;
  return 1.-smoothstep(-blur,blur,max(d.x,d.y));
}
vec2 turnWindow(vec2 p){return mat2(.971,.239,-.239,.971)*p;}
vec3 bead(vec3 n,vec3 v){
  vec3 r=reflect(-v,n);
  float ndv=clamp(dot(n,v),0.,1.);
  float fresnel=.045+.955*pow(1.-ndv,4.2);
  vec2 q=(local.xy-vec2(sign(local.x)*.413,.506))/.123;
  float radius=length(q);
  float streak=sin(atan(q.y,q.x)*59.+radius*9.)*.08;
  float ring=smoothstep(.54,.797,radius)*(1.-smoothstep(.879,1.,radius));
  vec3 iris=vec3(.49,.262,.109)*(1.+streak)*(.21+.79*smoothstep(.0,.8,-q.y));
  vec3 c=vec3(.044,.027,.02)+iris*ring;
  vec3 env=mix(vec3(.064,.045,.03),vec3(.58,.595,.64),smoothstep(-.11,.74,r.y));
  env+=vec3(.35,.267,.193)*lobe(r,vec3(.35,-1.,.18),8.);
  env+=vec3(.47,.48,.486)*lobe(r,vec3(-.57,.68,.421),8.);
  // The reflected window has two mullions and a bright strip on the opposite wall.
  vec2 xy=turnWindow(r.xy-vec2(-.463,.549));
  float window=pane(xy,vec2(.258,.222),.029)*smoothstep(.11,.55,r.z);
  window*=.57+.43*smoothstep(.008,.027,abs(xy.x+.04));
  window*=.68+.32*smoothstep(.004,.023,abs(xy.y-.09));
  c=mix(c,env,sqrt(fresnel)*.91);
  c+=vec3(.97,1.,1.)*(window*.881+.31*lobe(r,vec3(-.56,.72,.75),21.));
  c+=vec3(.98,.904,.75)*.684*lobe(r,vec3(.654,.392,.77),212.);
  return c;
}
float stitch(vec2 yarn) {
  vec2 f=fract(yarn)-.5;
  float v=abs(f.x);
  float gap=sin(3.1415926*fract(yarn.y-.99*v-.05*sin(f.y*6.28)));
  float cut=pow(1.-gap,2.);
  float piping=pow(clamp(1.-2.*v,0.,1.),4.);
  float ridge=sin(6.28*v+.191);
  float k=1.-smoothstep(.28,.87,max(fwidth(yarn).x,fwidth(yarn).y));
  return mix(.935,.89+.228*ridge-.27*cut-.15*piping+.12*f.x,k);
}
void main(){
  if(material==8){
    float coverage=point.z*max(0.,exp(-dot(point.xy,point.xy)*4.65)-.009);
    coverage*=1.-smoothstep(.861,1.,max(abs(uv.x),abs(uv.y)));
    pixel=vec4(coverage*color,coverage);return;
  }
  vec3 n=normalize(normal),v=normalize(vec3(0.,0.,10.5)-point);
  float nv=clamp(dot(n,v),0.,1.);
  vec3 key=normalize(vec3(-.694,.841,.69));
  vec3 c;
  if(material==1) {
    c=bead(n,v);
  } else {
    bool pile=material==5;
    float flake=grain(floor(local*358.))-.5;
    float nap=grain(floor(local*vec3(227.,111.,233.)))-.5;
    float a=dot(n,key);
    float sun=max(.0,(a+.354)*.747);
    float bounce=max(0.,-n.y)*smoothstep(-1.592,-.854,local.y);
    float window=max(.0,dot(n,normalize(vec3(.545,.565,-.695))));
    float fill=max(.0,n.x*.55+n.z*.59+.19);
    vec3 light=vec3(.179,.166,.157)+sun*vec3(.914,.898,.862)
      +vec3(.194,.151,.112)*bounce+vec3(.127,.136,.149)*fill
      +pow(window,3.)*vec3(1.08,.937,.796);
    float occlusion=.43+.57*smoothstep(-1.52,-1.143,local.y);
    float cloth=1.+flake*.091+nap*.081;
    if(material==7 || material==10){
      cloth*=stitch(uv*(material==7?vec2(74.,16.):vec2(15.,14.)));
      if(material==7)cloth*=.938+.061*cos(uv.x*74.*6.2831853+3.14159);
    } else if(material==11) {
      cloth*=stitch(uv*vec2(19.,7.));
    } else if(material==3) {
      float stripe=local.x*144.;
      cloth*=.9+.117*sin(stripe*6.28);
    }
    if(material==0)cloth*=.953;
    vec3 velvet=(pile||material==0?vec3(.097,.088,.066):vec3(.044,.034,.025))
      *pow(1.-nv,2.26)*(.26+sun+window);
    c=color*sqrt(light)*cloth+velvet;
    if(material==2)c+=vec3(.052,.039,.031)*sun;
    if(material==7||material==10||material==11)c+=vec3(.044,.064,.07)*sun;
    if(material==6)c*=.66;
    if(material==3)c+=.114*lobe(reflect(-v,n),key,16.);
    if(pile)c+=vec3(.021,.019,.015)*sun*uv.x;
    c*=occlusion;
  }
  vec3 over=max(c-.882,0.);
  c=min(c,vec3(.882))+.118*(1.-exp(-over*8.475));
  pixel=vec4(c,1.);
}`;
function renderer(gl,{points,indices,fibers,count,low}) {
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
  const blink=gl.getUniformLocation(prog,'blink');
  function buffer(type,data){
    gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
  }
  const surface=gl.createVertexArray();
  gl.bindVertexArray(surface);
  buffer(gl.ARRAY_BUFFER,points);
  buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  [3,3,3,2,2].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,52,[0,12,24,36,44][i]);
  });
  const fur=gl.createVertexArray();
  gl.bindVertexArray(fur);
  buffer(gl.ARRAY_BUFFER,fibers);
  const layout=[[3,gl.SHORT,true,0],[3,gl.BYTE,true,6],[3,gl.UNSIGNED_BYTE,true,11],
    [2,gl.UNSIGNED_BYTE,false,9],[2,gl.UNSIGNED_BYTE,true,14]];
  layout.forEach(([size,type,scaled,offset],i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,type,scaled,16,offset);
  });
  const strands=fibers.length/32,shadowCount=indices.length-count-low;
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return (x,y,pose,lids=0,moving=false,light=false)=>{
    const w=gl.canvas.width,h=gl.canvas.height,k=2*Math.min(w/4.09,h/3.75);
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(scene,x,y,k/w,k/h);
    gl.uniform4fv(action,pose);
    gl.uniform1f(blink,lids);
    gl.bindVertexArray(surface);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawElements(gl.TRIANGLES,shadowCount,gl.UNSIGNED_INT,4*(count+low));
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.drawElements(gl.TRIANGLES,moving?low:count,gl.UNSIGNED_INT,moving?count*4:0);
    gl.disable(gl.CULL_FACE);
    const visible=moving?Math.floor(strands/(light?8:4)):strands;
    gl.bindVertexArray(fur);
    gl.drawArrays(gl.LINES,0,2*visible);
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
const frontYaw=-.19,frontPitch=.135;
const poster=story.querySelector('.zz-toy img').cloneNode();
poster.alt='Cream and ginger plush kitten in a knitted scarf';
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
// Lower the render cost only when a device actually misses consecutive frames.
// A resting toy always gets all of its fibres and the full pixel budget.
let light=false,lastDraw=0,slow=0,hold=0;
function sizeBuffer(){
  if(scene.hidden || !draw)return;
  const {width:w,height:h}=stage.getBoundingClientRect();
  if(!w || !h)return;
  const pixels=light ? 185000 : 1070000;
  const ratio=Math.min(Math.max(devicePixelRatio,1.5),2.5,Math.sqrt(pixels/(w*h)));
  const W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(canvas.width!==W)canvas.width=W;
  if(canvas.height!==H)canvas.height=H;
}
function resize(){
  sizeBuffer();
  queue();
}
function faceForward(wave=false){
  const delta=yaw-frontYaw;
  const from=frontYaw+Math.atan2(sin(delta),cos(delta));
  if(reduced.matches){
    yaw=frontYaw;pitch=frontPitch;
  }
  motion={from,tilt:pitch,start:performance.now(),wave};
  clearTimeout(hold);
  if(reduced.matches && wave)hold=setTimeout(queue,880);
  queue();
}
function render(now){
  frame=0;
  if(scene.hidden||!visible||!draw||document.hidden)return;
  let tilt=0,ear=0,tail=0,paw=0,lids=0;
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
        tail=.34*sin(b*PI*4)*s;
      }
      if(b===1)motion=null;
    }else if(progress===1)motion=null;
  }
  const moving=!!drag?.moved || !!motion && !reduced.matches;
  if(moving && lastDraw && now-lastDraw>42 && now-lastDraw<380)slow++;
  else slow=0;
  lastDraw=moving?now:0;
  const adapt=moving && (light || slow>=2);
  if(light!==adapt){
    light=adapt;
    sizeBuffer();
  }
  draw(yaw,pitch,[tilt,ear,tail,paw],lids,moving,light);
  finishLoading();
  if(motion && !reduced.matches)queue();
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
    visible=inView();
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
  drag=null;queue();
});
for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
  if(drag && drag.id===e.pointerId){drag=null;queue();}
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
function inView(pad=0){
  const box=card.getBoundingClientRect();
  return box.height>0 && box.top<innerHeight+pad && box.bottom>-pad;
}
function setVisible(next){
  if(visible===next)return;
  visible=next;
  if(draw && visible && !scene.hidden){
    if(!seen && !reduced.matches)faceForward(true);
    seen=true;
    resize();
  }
}
new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting)).observe(card);
document.addEventListener('visibilitychange',queue);
reduced.addEventListener?.('change',()=>{motion=null;queue()});

let generation=0;
function fallback(){
  generation++;
  draw=null;
  finishLoading();
  const focused=scene.contains(document.activeElement)||button===document.activeElement;
  setMode(false);
  if(focused)(story.querySelector('.zz-node[aria-pressed="true"]')||story.querySelector('.zz-node')).focus({preventScroll:true});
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
let started=false;
function prepare(){
  if(started)return;
  started=true;
  nearby.disconnect();
  if('requestIdleCallback' in window)requestIdleCallback(setup,{timeout:550});
  else requestAnimationFrame(setup);
}
const nearby=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)prepare();
},{rootMargin:'500px 0px'});
// A jump to a fragment can complete between layout and the first observer delivery.
function checkViewport(){
  if(!started && inView(500))prepare();
  setVisible(inView());
}
window.addEventListener('pageshow',checkViewport);
document.addEventListener('scrollend',checkViewport);
window.addEventListener('hashchange',checkViewport);
// Keep the same pose and framing on screen while the worker prepares the fur.
if(home && !story.contains(document.activeElement) && card.dataset.stage==='0'){
  scene.setAttribute('aria-busy','true');
  stage.append(poster);
  setMode(true);
}
nearby.observe(card);
checkViewport();
})();
