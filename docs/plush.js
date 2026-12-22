/* Super ZaiZai. One interactive network of three models.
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
  const stride=13,points=new Float32Array(125000*stride),
    indices=new Uint32Array(900000);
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
  function coarse(patches){
    for(const [start,nu,nv,side] of patches) {
      const sw=nu>14?2:1,sh=nv>12?2:1;
      for(let j=0;j<nv;j+=sh)for(let i=0;i<nu;i+=sw) {
        const a=start+j*(nu+1)+i,b=a+Math.min(sw,nu-i);
        const d=a+Math.min(sh,nv-j)*(nu+1),c=d+b-a;
        indices.set(side<0?[a,c,b,a,d,c]:[a,b,c,a,c,d],ii);ii+=6;
      }
    }
  }
  coarse(grids);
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
  const shadows=ii-count-low;
  // Pack the other solids into the same indexed mesh, after the kitten.
  // Keep the full and reduced kitten ranges independent of the diagram.
  const ranges={};
  function part(name,build){
    const offset=ii,first=grids.length;
    build();
    ranges[name]=[ii-offset,offset*4];
    if(name==='cloud'){
      const start=ii;
      coarse(grids.slice(first));
      ranges.fastCloud=[ii-start,start*4];
    }
  }
  const STEEL=0,GLASS_CASE=1,DISPLAY=2,ENAMEL=3,PEARL=4,GILT=5,
    LENS=6,SHAFT=7,TIP=8,SHADOW_PLANE=9,CASE=10;
  const steel=[.735,.709,.665],slate=[.109,.12,.123],graphite=[.058,.058,.064],
    jade=[.114,.366,.36],porcelain=[1.,.949,.806],gold=[.907,.715,.413];
  // Rounded-rectangle cross sections and a curved edge profile. The screen,
  // rails, rear camera island and back cover have distinct bevels and finishes.
  function slab(center,w,h,d,corner,bevel,tint,mat,n=7){
    const seg=n+1,total=seg*4;
    function outline(u,inset,z,scale=1){
      const step=Math.min(u*total,total-.00001),i=Math.floor(step/seg);
      const k=step-i*seg,a=(i+Math.min(k/n,1))*PI/2,r=corner-inset;
      let x=(i===0||i===3?1:-1)*(w*.5-corner)+cos(a)*r;
      let y=(i<2?1:-1)*(h*.5-corner)+sin(a)*r;
      if(k>n){
        if(i%2)y*=1-2*(k-n);
        else x*=1-2*(k-n);
      }
      return [center[0]+x*scale,center[1]+y*scale,center[2]+z];
    }
    patch((u,v)=>{
      const s=v<.5?-1:1;
      const a=Math.max(0,(abs(v-.5)*2-.25)/.75)*PI/2;
      return outline(u,bevel*(1-cos(a)),s*(d*.5-bevel+bevel*sin(a)));
    },total,8,tint,16,mat);
    for(const s of [-1,1])patch((u,v)=>outline(u,bevel,s*d*.5,.0001+.9999*v),
      total,1,tint,16,mat,-s);
  }
  part('phone',()=>{
    slab([0,0,0],1.438,2.818,.195,.275,.032,steel,STEEL,15);
    slab([0,0,.1],1.405,2.782,.038,.262,.016,graphite,GLASS_CASE,11);
    slab([0,0,.122],1.306,2.675,.009,.219,.004,cream,DISPLAY,11);
    slab([0,0,-.104],1.398,2.77,.03,.255,.012,[.20,.332,.32],CASE,10);
    slab([.302,.973,-.154],.691,.697,.09,.183,.028,[.35,.486,.468],STEEL);
    for(const [x,y] of [[.445,1.112],[.165,.835]]){
      ball([x,y,-.204],[.17,.17,.048],steel,16,{material:STEEL,n:28});
      ball([x,y,-.227],[.147,.147,.038],graphite,16,{material:GLASS_CASE,n:28});
      ball([x,y,-.249],[.102,.102,.031],slate,16,{material:LENS,n:28});
    }
    ball([.161,1.119,-.202],[.058,.058,.017],porcelain,16,{material:PEARL,n:18});
    ball([.449,.849,-.202],[.025,.025,.008],graphite,16,{material:GLASS_CASE,n:12});
    for(const [x,y,h] of [[-.721,.666,.136],[-.721,.34,.255],[-.721,.021,.255],[.721,.283,.44]])
      ball([x,y,0],[.032,h*.5,.043],steel,16,{material:STEEL,n:22,exponent:4});
    // Speaker holes and the charging port in the lower rail.
    for(const side of [-1,1])for(let j=0;j<5;j++)
      ball([side*(.196+j*.054),-1.407,0],[.016,.008,.016],graphite,16,{n:9,material:GLASS_CASE});
    ball([0,-1.408,0],[.133,.006,.038],graphite,16,{n:14,material:GLASS_CASE,exponent:3.9});
  });
  // The ceramic cloud is the smooth union of a capsule and three domes.
  // Trace its surface both radially (the shell) and along Z (the raised inlay).
  function blend(a,b,r){
    const d=Math.max(r-abs(a-b),0);
    return Math.min(a,b)-.25*d*d/r;
  }
  function fieldCloud(x,y,z){
    const k=1.29*z*z;
    const dx=Math.max(abs(x)-.843,0);
    const floor=sqrt(dx*dx+(y+.464)**2+k)-.413;
    const left=sqrt((x+.832)**2+(y+.242)**2+k)-.57;
    const right=sqrt((x-.723)**2+(y+.183)**2+k)-.669;
    const crown=sqrt((x+.082)**2+(y-.254)**2+k)-.717;
    return blend(blend(floor,left,.131),blend(right,crown,.065),.094);
  }
  function surfaceDepth(x,y,z,front=false){
    let lo=0,hi=1.68;
    for(let i=0;i<20;i++){
      const t=(lo+hi)/2;
      const d=front?fieldCloud(x,y,t):fieldCloud(x*t,y*t,z*t);
      if(d>0)hi=t;else lo=t;
    }
    return .5*(lo+hi);
  }
  const ports=[[0,.531,.118],[-.841,-.254,.099],[.841,-.254,.099],[0,-.097,.142],[0,-.581,.092]];
  const paths=[[0,1],[0,2],[0,3],[1,3],[2,3],[1,4],[2,4],[3,4]];
  function glaze(u,v,[x,y,z]){
    let light=1-.15*Math.max(-y,0);
    for(const [cx,cy,r] of ports)
      light*=1-.4*spot((x-cx)/(r*1.3),(y-cy+.029)/(r*1.28));
    for(const [i,j] of paths){
      const a=ports[i],b=ports[j],dx=b[0]-a[0],dy=b[1]-a[1];
      const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
      light*=1-.246*spot((x-a[0]-t*dx)/.053,(y-a[1]-t*dy+.028)/.059);
    }
    return mul(jade,light);
  }
  part('cloud',()=>{
    patch((u,v)=>{
      const a=u*TAU,b=(v-.5)*(PI-.0001);
      const x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
      const r=surfaceDepth(x,y,z);
      return [x*r,y*r,z*r];
    },122,78,glaze,17,ENAMEL);
    for(const side of [-1,1]){
      for(const [x,y,r] of ports){
        const z=surfaceDepth(x,y,0,true);
        ball([x,y,side*(z+.014)],[r*1.074,r*1.074,r*.685],gold,17,{n:24,material:GILT});
        ball([x,y,side*(z+.061)],[r,r,r*.92],porcelain,17,{n:26,material:PEARL});
      }
      for(const [i,j] of paths){
        const a=ports[i],b=ports[j];
        tube(t=>{
          const x=linear(a[0],b[0],t),y=linear(a[1],b[1],t);
          return [x,y,side*(surfaceDepth(x,y,0,true)+.02)];
        },.024,[.968,.863,.622],17,17,8,PEARL);
      }
    }
  });
  // Each link is a circular rod with a turned arrowhead at BOTH ends.
  // Distances along the rod are scaled to its endpoints in the shader.
  part('link',()=>{
    patch((u,v)=>[2*v-1,.386*cos(TAU*u),.386*sin(TAU*u)],20,1,steel,0,SHAFT);
    for(const end of [-1,1]){
      const lathe=[[.0,.022],[.05,.114],[2.476,1.515],[2.586,1.53],[2.65,1.445],[2.65,.26]];
      for(let j=1;j<lathe.length;j++){
        const [a,b]=lathe[j-1],[c,d]=lathe[j];
        patch((u,v)=>{
          const r=linear(b,d,v);
          return [linear(a,c,v),r*cos(TAU*u),r*sin(TAU*u)];
        },25,1,steel,end,TIP,-end);
      }
    }
  });
  part('floor',()=>patch((u,v)=>[2*u-1,2*v-1,0],1,1,steel,0,SHADOW_PLANE));
  if(pi>points.length||ii>indices.length||fi>fibers.length)throw new RangeError('Plush geometry exceeds the allocated buffers');
  return {ranges,shadows,count,low,points:points.subarray(0,pi),indices:indices.subarray(0,ii),fibers:fibers.subarray(0,fi)};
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
const objectVertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 dye;
layout(location=3) in vec2 tag;
uniform vec4 frame;  // yaw, pitch, roll and size
uniform vec4 at;     // projected centre, half length, emphasis
out vec3 N,base,loc,eye;
flat out int mat;
mat2 turn(float a){
  float s=sin(a),c=cos(a);
  return mat2(c,s,-s,c);
}
void main(){
  mat=int(tag.y);
  vec3 p=position,n=norm;
  loc=p;base=dye;
  float k=1.;
  if(mat==9){
    p.xy=turn(frame.z)*(p.xy*frame.xy);
  }else if(mat==7||mat==8){
    p.x=mat==7?p.x*(at.z-2.45):tag.x*(at.z-p.x);
    loc.x=p.x;
    p.xy=turn(frame.z)*p.xy;
    n.xy=turn(frame.z)*n.xy;
  }else{
    p.xz=turn(-frame.x)*p.xz;
    n.xz=turn(-frame.x)*n.xz;
    p.yz=turn(frame.y)*p.yz;
    n.yz=turn(frame.y)*n.yz;
    p.xy=turn(frame.z)*p.xy;
    n.xy=turn(frame.z)*n.xy;
    k=1.-p.z/10.5;
  }
  eye=vec3(0.,0.,10.5)-p;
  N=n;
  vec2 origin=vec2(at.x-50.,32.5-at.y);
  gl_Position=vec4((origin*k+frame.w*p.xy)*vec2(.02,2./65.),mat==9?.98:-p.z*.22,k);
}`;
const objectFragment=`#version 300 es
precision highp float;
uniform vec4 at;
uniform sampler2D portrait;
uniform float phase;
in vec3 N,base,loc,eye;
flat in int mat;
out vec4 pixel;
float sat(float v){return clamp(v,0.,1.);}
float ring(float d,float r,float a){return 1.-smoothstep(r-a,r+a,d);}
float rr(vec2 p,vec2 s,float r){
  vec2 v=abs(p)-s+r;
  return min(max(v.x,v.y),0.)+length(max(v,0.))-r;
}
float mask(float d){return 1.-smoothstep(-.007,.007,d);}
float shine(vec3 r,vec3 d,float f){return pow(max(dot(r,normalize(d)),0.),f);}
vec3 chrome(vec3 r){
  float sky=smoothstep(-.45,.8,r.y);
  vec3 c=mix(vec3(.34,.28,.23),vec3(.94,.982,1.),sky);
  c*=.78+.22*sin(6.*r.x+3.*r.y);
  c+=.22+.24*sin(r.x*11.+r.y*9.-r.z*4.);
  c+=1.05*shine(r,vec3(-.7,.3,.43),16.)+.72*shine(r,vec3(.84,.3,.4),22.);
  c-=.35*ring(abs(r.x+.13*r.z-.43),.14,.081);
  c+=.9*ring(abs(r.y+.064*r.x+.55),.078,.047);
  return max(vec3(.064),c);
}
// The display has a real texture and a glass cover, with a speech waveform.
vec3 screen(vec2 p,vec3 r){
  vec3 c=mix(vec3(.644,.81,.779),vec3(1.,.988,.94),sat(.6+.38*p.y-.21*p.x));
  vec2 uv=vec2(p.x,-p.y+.273)/1.174+.5;
  if(uv.y>0. && uv.y<1. && uv.x>0. && uv.x<1.){
    vec4 ink=texture(portrait,uv);
    c=mix(c,ink.rgb,ink.a);
  }
  float bar=rr(p-vec2(0.,1.183),vec2(.217,.058),.058);
  float home=rr(p-vec2(0.,-1.207),vec2(.238,.019),.019);
  c=mix(c,vec3(.032,.042,.039),mask(min(home,bar)));
  c+=.25*ring(length(p-vec2(.153,1.185)),.026,.009);
  vec2 q=p+vec2(0.,.699);
  float pill=rr(q,vec2(.51,.226),.225);
  c=mix(c,vec3(.044,.324,.3)+.226*(q.y+.06),mask(pill));
  float j=floor(q.x/.085+.5);
  float height=.025+.107*pow(.5+.5*sin(j*4.76+3.),2.)+.037*cos(j*.79);
  if(abs(j)<4.5)c=mix(c,vec3(.973,1.,.991),mask(rr(q-vec2(j*.085,0.),vec2(.02,max(.03,height)),.02)));
  return c+.041*ring(abs(p.y-.58*p.x-.94),.38,.11)+.08*shine(r,vec3(-.45,.5,.44),14.);
}
float stamp(vec2 p){
  p*=4.;
  float edge=abs(length(vec2(p.x,max(0.,p.y)))-.8);
  float rim=abs(p.y+.73-.062*cos(p.x*12.));
  float mark=min(max(edge,-p.y-.72),max(abs(p.x)-.8,rim));
  mark=min(mark,max(abs(p.x)-.318,abs(p.y+.172-.98*p.x*p.x)));
  return max(mask(mark-.076),ring(length(p-vec2(0.,.203)),.236,.019));
}
void main(){
  if(mat==9){
    vec2 p=loc.xy;
    float a=at.z*max(0.,exp(-dot(p,p)*3.95)-.021);
    pixel=vec4(vec3(.166,.111,.064)*a,a);return;
  }
  vec3 n=normalize(N),v=normalize(eye),r=reflect(-v,n);
  vec3 key=normalize(vec3(-.6,.9,.66));
  float sun=sat(dot(n,key)),grazing=1.-sat(dot(n,v));
  float edge=pow(grazing,2.);
  float skylight=.5+.5*n.y;
  float box=shine(r,vec3(-.54,.65,.68),32.);
  float side=shine(r,vec3(.732,.48,.46),21.);
  float glint=shine(r,vec3(-.42,.478,.6),127.);
  vec3 c;
  if(mat==7||mat==8){
    // Machined two-headed links with a mirrored pulse along each shaft.
    float strip=.52+.48*sun+.11*skylight;
    float brushed=.881+.247*skylight+.018*cos(loc.x*7.4);
    vec3 tint=mix(vec3(.217,.284,.279),vec3(.01,.446,.37),at.w);
    c=tint*(strip+.18)*brushed+.097*edge+.076*side;
    c+=vec3(1.,.988,.918)*(.134*pow(sun,5.)+.097*pow(max(0.,1.-abs(n.z-.63)),8.));
    if(mat==7){
      float u=(at.z-abs(loc.x));
      float width=max(0.,1.-smoothstep(.075,.154,abs(u-3.29)));
      c=mix(c,vec3(.765,.59,.379)*strip,width);
      if(phase>=0.){
        float d=abs(loc.x)-(at.z-2.395)*phase;
        float flash=exp(-d*d*.775)*sin(3.14159*phase);
        c=mix(c,vec3(.958,1.,.916),flash*.93);
      }
    }
    if(mat==8)c+=.018+.194*pow(abs(n.z),6.);
  }else if(mat==2){
    c=screen(loc.xy,r)+.14*edge;
  }else if(mat==3){
    vec3 fill=vec3(.136,.184,.199)*(.58+.42*n.x);
    vec3 dye=base*(.44+sun*.768+.16*skylight)+fill*.37;
    float fresnel=pow(grazing,3.);
    c=dye*(.884+.116*skylight)+vec3(.022,.052,.054);
    c+=vec3(.056,.088,.079)*skylight;
    c+=vec3(.63,.625,.57)*(box*.376+glint*.729+side*.39);
    c+=.276*shine(r,vec3(-1.,.9,.135),24.);
    c+=vec3(.115,.127,.111)*ring(abs(r.y+.047*r.x-.653),.105,.08)*smoothstep(.07,.456,r.z);
    c+=.35*shine(r,vec3(.57,.03,-.61),19.);
    c=mix(c,vec3(.356,.656,.613),.625*fresnel);
    c+=vec3(.02,.085,.068)*at.w;
  }else if(mat==4){
    c=base*(.717+.293*sun+.068*skylight)+vec3(.07,.085,.057)*(box+side)+.09*edge;
  }else if(mat==0||mat==5){
    c=base*chrome(r)*(.673+.36*skylight)+.16*edge;
  }else if(mat==10){
    c=base*(.584+.449*sun)+.103*edge+.067*box;
    if(loc.z<-.117)c=mix(c,vec3(.89,.788,.612),.924*stamp(loc.xy));
  }else if(mat==6){
    float surface=shine(r,vec3(-.495,.398,.8),22.);
    c=vec3(.019,.025,.027)+surface*vec3(.152,.278,.459)+.31*glint+.12*edge;
  }else{
    c=base*.73+.07*chrome(r)+.11*edge;
  }
  pixel=vec4(clamp(c,0.,1.),1.);
}`;
function program(gl,vertex,fragment){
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
  return prog;
}
function renderer(gl,{points,indices,fibers,count,low,shadows,ranges},portrait){
  const prog=program(gl,vertex,fragment);
  const props=program(gl,objectVertex,objectFragment);
  const frame=gl.getUniformLocation(props,'frame'),at=gl.getUniformLocation(props,'at');
  const phase=gl.getUniformLocation(props,'phase');
  gl.useProgram(props);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,portrait);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(props,'portrait'),0);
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
  const strands=fibers.length/32;
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  function solid(name){
    const [vertices,offset]=ranges[name];
    gl.drawElements(gl.TRIANGLES,vertices,gl.UNSIGNED_INT,offset);
  }
  function floor(x,y,w,h,opacity,roll=0){
    gl.uniform4f(frame,w,h,roll,1);
    gl.uniform4f(at,x,y,opacity,0);
    solid('floor');
  }
  return function paint(nodes,links,pose,lids,pulse,active,moving,light){
    const {width:w,height:h}=gl.canvas;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(props);
    gl.bindVertexArray(surface);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    const {phone,toy,cloud}=nodes;
    for(const item of [phone,cloud]){
      const handset=item===phone;
      const scale=item.size;
      const x=item.x+(handset?.95:.2);
      const y=item.y+scale*(handset?1.36:1.125);
      floor(x,y,scale*(handset?1.27:1.61),scale*.262,.276);
      floor(x+.5,y-.2,scale*(handset?.747:1.04),scale*.126,handset?.233:.108);
    }
    for(const {x,y,len,roll} of links)floor(x+.21,y+.82,len*.75,1.6,.125,roll);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    for(const {a,b,x,y,len,roll} of links){
      gl.uniform4f(frame,0,0,roll,1);
      const highlighted=active===a || active===b;
      gl.uniform4f(at,x,y,len/2,highlighted?1:0);
      gl.uniform1f(phase,active && !highlighted?-1:pulse);
      solid('link');
    }
    for(const name of ['phone','cloud']){
      const node=nodes[name];
      gl.uniform4f(frame,node.yaw,node.pitch,node.roll,node.size);
      gl.uniform4f(at,node.x,node.y,0,active===name?1:0);
      solid(light && name==='cloud'?'fastCloud':name);
    }
    // The knitted toy keeps its own material and skeletal animation in this
    // context. Its viewport is centred on the same projected point as its label.
    gl.useProgram(prog);
    const unit=w/100,tw=Math.round(unit*toy.size*4.09),th=Math.round(unit*toy.size*3.75);
    gl.viewport(Math.round(unit*toy.x-tw/2),Math.round(h-unit*toy.y-th/2),tw,th);
    gl.uniform4f(scene,toy.yaw,toy.pitch,2/4.09,2/3.75);
    gl.uniform4fv(action,pose);
    gl.uniform1f(blink,lids);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawElements(gl.TRIANGLES,shadows,gl.UNSIGNED_INT,4*(count+low));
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


// Positions in the illustration use a 100 by 65 frame. Project once for the
// meshes, the three links and the HTML buttons, so their hit areas stay aligned.
const stage=card.querySelector('.zz-stage'),canvas=stage.querySelector('canvas');
const tools=card.querySelector('.zz-tools'),portrait=card.querySelector('.zz-toy img');
const nodes=Object.fromEntries([...card.querySelectorAll('.zz-node')].map(el=>[el.dataset.part,el]));
const ids=Object.keys(nodes);
const guide=card.querySelector('.zz-guide'),original=guide.textContent;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const turnKeys=['map',...ids];
const angles=Object.fromEntries(turnKeys.map(k=>[k,[0,0]]));
const active=()=>ids[Number(card.dataset.stage)-1];
function layout(intro){
  const az=angles.map[0]+.212*intro,el=angles.map[1]-.046*intro;
  function project(name,x,y,z,yaw,pitch,roll,size){
    const u=x*cos(az)+z*sin(az),v=z*cos(az)-x*sin(az);
    const k=300/(300+z-v*cos(el)-y*sin(el));
    const cx=clamp(50+u*k,15.05,84.95);
    const cy=clamp(32.5-(y*cos(el)-v*sin(el))*k,name==='toy'?16.25:46.2,name==='toy'?18.4:50.3);
    const [spin,lift]=angles[name];
    const target=nodes[name];
    target.style.setProperty('--x',cx+'%');
    target.style.setProperty('--y',cy*100/65+'%');
    return {x:cx,y:cy,yaw:yaw+spin+az,pitch:clamp(pitch+lift+el,-.48,.59),roll,size:size*k};
  }
  const phone=project('phone',-33.5,-15.6,4,.458+.24*intro,.083,.124,8.37);
  const toy=project('toy',0,15.86,-8,-.19,.135,0,8.68);
  const cloud=project('cloud',33.5,-15.6,4,-.294-.452*intro,.048,-.017,8.5);
  const scene={toy,phone,cloud};
  function link(a,b,x1,y1,x2,y2){
    const start=scene[a],end=scene[b];
    const x=start.x+x1,y=start.y+y1,dx=end.x+x2-x,dy=end.y+y2-y;
    return {a,b,x:x+dx/2,y:y+dy/2,roll:Math.atan2(-dy,dx),len:Math.hypot(dx,dy)};
  }
  const links=[
    link('phone','toy',8.4,-8.4,-13.5,6.98),
    link('toy','cloud',13.5,6.98,-8.4,-8.4),
    link('phone','cloud',10.35,0,-14.25,0)
  ];
  return [scene,links];
}

let draw,drag,motion,frame=0,visible=false,seen=false,ready=false;
function queue(){
  if(!frame && visible && draw && !document.hidden)frame=requestAnimationFrame(render);
}
let light=false,lastDraw=0,slow=0,hold=0;
function sizeBuffer(){
  const {width:w,height:h}=stage.getBoundingClientRect();
  if(!w || !h)return;
  const pixels=light ? 205000 : 1650000;
  const ratio=Math.min(Math.max(devicePixelRatio,1.9),3,Math.sqrt(pixels/(w*h)));
  const W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(canvas.width!==W)canvas.width=W;
  if(canvas.height!==H)canvas.height=H;
}
function resize(){
  if(visible && draw)queue();
}
function animate(kind){
  if(!draw)return;
  clearTimeout(hold);
  const from={};
  const reset=kind==='reset'?turnKeys:kind==='wave'?['toy']:[];
  for(const key of reset){
    const [x,y]=angles[key];
    from[key]=[Math.atan2(sin(x),cos(x)),y];
    if(reduced.matches)angles[key]=[0,0];
  }
  const wave=kind==='wave'||kind==='welcome';
  motion=reduced.matches?null:{kind,start:performance.now(),from,wave};
  if(reduced.matches && wave){
    motion={still:true};
    hold=setTimeout(()=>{motion=null;queue()},850);
  }
  queue();
}

function render(now){
  frame=0;
  if(!draw || !visible || document.hidden)return;
  let intro=0,blink=0,pulse=-1,paw=0,ear=0,tail=0,tilt=0;
  if(motion?.still)paw=1.12;
  else if(motion){
    const t=Math.max(0,now-motion.start);
    const u=Math.min(1,t/480),s=1-u*u*(3-2*u);
    for(const [name,[x,y]] of Object.entries(motion.from))angles[name]=[x*s,y*s];
    if(motion.kind==='welcome'){
      const p=Math.min(1,t/1330);
      intro=(1-p)**3*(1+3*p);
    }
    const duration=motion.wave?1890:motion.kind==='reset'?480:1080;
    if(motion.kind!=='reset')pulse=Math.min(1,t/duration);
    if(motion.wave){
      const b=clamp((t-110)/1670,0,1),lift=Math.min(1,b*3.6,(1-b)*3.3);
      paw=(1.11+.255*sin(b*PI*6))*lift*lift*(3-2*lift);
      tilt=.095*sin(b*PI);
      const lid=clamp((.128-abs(b-.575))/.063,0,1);
      blink=lid*lid*(3-2*lid);
      ear=.137*sin(b*PI*5)*sin(b*PI);
      tail=.34*sin(b*PI*4)*sin(b*PI);
    }
    if(t>=duration)motion=null;
  }
  const moving=!!drag?.moved || !!motion && !reduced.matches;
  if(moving && lastDraw && now-lastDraw>42 && now-lastDraw<380)slow++;
  else slow=0;
  lastDraw=moving?now:0;
  light=moving && (light || slow>=2);
  sizeBuffer();
  const [models,links]=layout(intro);
  draw(models,links,[tilt,ear,tail,paw],blink,pulse,active(),moving,light);
  if(!ready){
    if(gl.getError()!==gl.NO_ERROR)return fallback();
    ready=true;
    stage.classList.add('is-3d');
    card.classList.add('zz-live');
    guide.textContent='Drag between the models to turn the whole view. Select a model to see its two connections.';
    tools.hidden=false;
    for(const node of Object.values(nodes))node.setAttribute('aria-describedby','zai-keys');
  }
  if(motion && !reduced.matches)queue();
}

// A short press explores a component. Horizontal touch drags turn it, and
// vertical swipes stay available for scrolling through the portfolio.
let suppressClick=false;
function setAngles(key,x,y){
  angles[key]=key==='map'?[clamp(x,-.46,.46),clamp(y,-.173,.173)]:
    [Math.atan2(sin(x),cos(x)),clamp(y,-.56,.47)];
}
stage.addEventListener('pointerdown',e=>{
  suppressClick=false;
  if(!ready || !e.isPrimary || e.button!==0)return;
  const node=e.target.closest('.zz-node'),key=node?.dataset.part||'map';
  drag={key,id:e.pointerId,x:e.clientX,y:e.clientY,start:angles[key],moved:false,
    capture:node||stage,scale:stage.clientWidth};
  drag.capture.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved){
    if(Math.hypot(dx,dy)<5 || e.pointerType==='touch' && abs(dy)>abs(dx))return;
    drag.moved=true;
    stage.classList.add('turning');
    clearTimeout(hold);
    motion=null;
  }
  const scale=drag.key==='map'?1.18/drag.scale:4.3/Math.max(98,drag.scale*.32);
  setAngles(drag.key,drag.start[0]+dx*scale,drag.start[1]+dy*scale*.68);
  queue();
});
function release(e){
  if(!drag || e.pointerId!==drag.id)return;
  suppressClick=drag.moved;
  if(drag.moved)queue();
  drag=null;
  stage.classList.remove('turning');
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,release);
stage.addEventListener('click',e=>{
  if(suppressClick && e.detail>0){e.stopPropagation();e.preventDefault()}
  suppressClick=false;
},true);
card.addEventListener('zai-select',e=>{
  if(ready)animate(e.detail==='toy'?'wave':'flash');
});
card.querySelector('.zz-wave').addEventListener('click',()=>animate('wave'));
card.querySelector('.zz-reset').addEventListener('click',()=>animate('reset'));
stage.addEventListener('keydown',e=>{
  if(!ready || e.ctrlKey || e.altKey || e.metaKey)return;
  const key=e.shiftKey?'map':e.target.closest('.zz-node')?.dataset.part;
  if(!key)return;
  if(e.key==='Home'){
    e.preventDefault();
    if(!e.repeat)animate('reset');
    return;
  }
  const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!v)return;
  e.preventDefault();
  clearTimeout(hold);
  motion=null;
  setAngles(key,angles[key][0]+v[0]*(key==='map'?.093:PI/12),angles[key][1]+v[1]*.109);
  queue();
});

new ResizeObserver(resize).observe(stage);
function inView(pad=0){
  const box=card.getBoundingClientRect();
  return box.height>0 && box.top<innerHeight+pad && box.bottom>-pad;
}
function wake(){
  if(!visible || !draw || document.hidden)return;
  if(!seen){
    seen=true;
    if(!reduced.matches && !active())animate('welcome');
  }
  queue();
}
function setVisible(next){
  if(visible===next)return;
  visible=next;
  if(visible)wake();
}
new IntersectionObserver(changes=>setVisible(changes[changes.length-1].isIntersecting)).observe(card);
document.addEventListener('visibilitychange',wake);
reduced.addEventListener?.('change',()=>{motion=null;clearTimeout(hold);queue()});

let generation=0,gl;
function fallback(){
  generation++;
  ready=false;
  draw=drag=motion=null;
  clearTimeout(hold);
  stage.classList.remove('is-3d','turning');
  for(const node of Object.values(nodes)){
    node.removeAttribute('aria-describedby');
    node.style.removeProperty('--x');
    node.style.removeProperty('--y');
  }
  if(tools.contains(document.activeElement))(nodes[active()]||nodes.toy).focus({preventScroll:true});
  tools.hidden=true;
  card.classList.remove('zz-live');
  guide.textContent=original;
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',setup);
async function setup(){
  const id=++generation;
  try{
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl || gl.isContextLost())return fallback();
    portrait.loading='eager';
    const [data]=await Promise.all([geometry(),portrait.decode()]);
    if(id!==generation || gl.isContextLost())return;
    draw=renderer(gl,data,portrait);
    if(gl.getError()!==gl.NO_ERROR)throw Error('3D renderer unavailable');
    visible=inView();
    wake();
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
const nearby=new IntersectionObserver(changes=>{
  if(changes[changes.length-1].isIntersecting)prepare();
},{rootMargin:'760px 0px'});
// A jump to a fragment can complete between layout and the first observer delivery.
function checkViewport(){
  if(!started && inView(760))prepare();
  setVisible(inView());
}
window.addEventListener('pageshow',checkViewport);
document.addEventListener('scrollend',checkViewport);
window.addEventListener('hashchange',checkViewport);
nearby.observe(card);
checkViewport();
})();
