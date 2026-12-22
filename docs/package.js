/* GPU package illustration. All dimensions and routing are illustrative.
   The four printed surfaces are drawn once, then sampled on the 3D meshes. */
(() => {
'use strict';

function paintSurface(c, layer) {
  const size = 1024;
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function line(points, color, width = 2) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function frame(x, y, w, h, cut, color, width = 2) {
    line([[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],
          [x+cut,y+h],[x,y+h-cut],[x,y+cut],[x+cut,y]], color, width);
  }
  function quarters(fn) {
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(512, 512);
      c.rotate(i * Math.PI / 2);
      c.translate(-512, -512);
      fn(i);
      c.restore();
    }
  }
  let seed = 2753;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  c.textAlign = 'left';
  c.clearRect(0, 0, size, size);

  if (layer === 0) { // Substrate, fan-out traces, vias and lands
    rect(0, 0, size, size, '#212830');
    frame(19,19,986,986,28,'#829095',2);
    frame(27,27,970,970,24,'#66757a');
    frame(144,144,736,736,19,'#787983',3);
    rect(151,151,722,722,'#141820');
    for (let i = 0; i < 42; i++) for (let j = 0; j < 42; j++) {
      const x = 156 + i * 17, y = 156 + j * 17;
      if ((i%11===9 || j%11===9) && random() < .6) continue;
      rect(x,y,9,9,random() < .13 ? '#6d778b' : '#8c9fb8');
      rect(x,y,9,2,'#d3e6fc');
    }
    quarters(k => {
      for (let i = 0; i < 85; i++) {
        const x = 82 + i * 10, dx = (42-i)*1.9;
        const y = 41 + (i%4)*6, bend = y+11+8*(i%3);
        line([[x,y],[x,bend],[x+dx,bend+Math.abs(dx)*.65],[x+dx,140]],
          i%5===0 ? '#808488' : '#51565a', 2.6);
        rect(x-2,y-2,5,5, i%7===0 ? '#65b6ff' : '#7096c6');
      }
      frame(40,40,28,28,5,'#93b5df',3);
      if (!k) rect(47,47,14,14,'#7dc9ff');
      for (let i = 0; i < 9; i++) rect(732+i*10,16,6,9,'#c4d7f9');
      for (let i = 0; i < 4; i++) rect(201+i*12,16,7,9,'#65b6ff');
    });
  } else if (layer === 1) { // Interposer
    rect(0,0,size,size,'#122339');
    for (let y = 10; y < 1024; y += 9)
      rect(14,y,996,2,y%4 ? '#284f7e' : '#4976a6');
    frame(13,13,998,998,24,'#d8efff',3);
    frame(21,21,982,982,18,'#709dd1');
    for (const flip of [false, true]) {
      c.save();
      if (flip) { c.translate(1024,0); c.scale(-1,1); }
      for (let i = 0; i < 3; i++) {
        const base = 72 + i*304;
        rect(41,base,167,270,'#101e30');
        frame(41,base,167,270,5,'#82a6d1',2);
        for (let x = 50; x < 202; x += 12)
          for (let y = base+10; y < base+262; y += 12)
            rect(x,y,6,6,random() < .15 ? '#5279a6' : '#9cbfe2');
        for (let n = 0; n < 30; n++) {
          const y = base+12+n*8.3, offset = (14-n)*3.8;
          const color = n%9===1 ? '#34abff' : n%3 ? '#5a9add' : '#cfe7ff';
          line([[208,y],[237,y],[237+Math.abs(offset),y+offset],[351,y+offset]],color,3.6);
        }
      }
      for (let n = 0; n < 9; n++) {
        const x = 52+n*16;
        line([[x,60],[x,48-n*2],[253-n*3,48-n*2],[305+n*11,124],[305+n*11,172]],'#86accf',2);
      }
      c.restore();
    }
    rect(338,104,348,816,'#112338');
    frame(338,104,348,816,5,'#739abd');
    for (let x = 350; x < 680; x += 12)
      for (let y = 116; y < 915; y += 12)
        rect(x,y,6,6,random() < .3 ? '#537da7' : '#dde8f2');
  } else if (layer === 2) { // Graphics die, repeated blocks and the maker's mark
    rect(0,0,size,size,'#11131c');
    frame(10,10,1004,1004,12,'#dae6f6',5);
    frame(22,22,980,980,10,'#acb2c6',3);
    quarters(() => {
      for (let i = 0; i < 101; i++) rect(54+i*9.1,30,5,16,i%7===0?'#9dd7ff':'#aabace');
      for (let i = 0; i < 7; i++) rect(53,49+3*i,918,1.4,'#75a0ca');
    });
    for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) {
      const x = 73+i*147, y = 72+j*111;
      const accented = i===1 || i===4;
      rect(x,y,141,104,accented ? '#0d345c' : '#1e2a3e');
      rect(x+2,y+3,137,3,accented ? '#90d1ff' : '#c5d6e8');
      for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
        const sx = x+6+a*33, sy = y+10+b*26;
        rect(sx,sy,30,22, accented ? (random() < .65 ? '#3399ff' : '#1173c2')
                                 : (random() < .6 ? '#81a0c0' : '#455974'));
        for (let n = 1; n <= 5; n++) rect(sx+n*5,sy+1,2.6,20,accented ? '#12477f':'#1b2d49');
        rect(sx+2,sy+19,26,2,accented?'#aadaff':'#dceaff');
      }
      for (let m = 0; m < 16; m++) rect(x+5+m*8.4,y+91,5,8,accented?'#70b5ef':'#8299ba');
    }
    rect(317,358,390,308,'#11121a');
    frame(326,367,372,290,18,'#80abd9',3);
    frame(337,378,350,268,12,'#494c62',2);
    c.fillStyle='#f2f3f4';
    c.font='1000 167px Arial,sans-serif';
    c.textAlign='center';
    c.fillText('CZ',494,571,238);
    rect(626,541,31,31,'#65b6ff');
    for(let i = 0; i < 27; i++) rect(392+i*9,601,5,6,'#767988');
  } else { // Memory stack lids
    rect(0,0,size,size,'#151a20');
    frame(19,19,986,986,46,'#b3b9c9',7);
    frame(46,46,932,932,31,'#777890',3);
    for (let i = 0; i < 186; i++) rect(74,77+i*4.7,876,2,'#272d3a');
    for (let i = 0; i < 32; i++) rect(84+i*27,86,15,64, i<6?'#65b6ff':'#83849e');
    for (let i = 0; i < 3; i++) rect(83,773+i*67,178,23,'#9090a5');
    c.font='bold 212px Arial,sans-serif';
    c.fillStyle='#becfdf';
    c.fillText('HBM',93,612);
    rect(871,869,60,60,'#d4e4fc');
  }
}

// Centre heights in the assembled view. Each part has an independent travel
// distance along the package normal, so there is no screen-space image morph.
const travel = [-.99, -.15, .86, .64];
const startYaw = .61, startPitch = .476;
function buildPackage() {
  const vertices = [], indices = [], boxes = [];
  const up = [0,1,0], down = [0,-1,0];
  const unit = (x,y,z) => {
    const s = Math.hypot(x,y,z);
    return [x/s,y/s,z/s];
  };
  // Surface IDs 0–3 are printed. The other IDs are solid materials.
  const graphite = 4, silver = 5, brass = 6, glass = 7, phosphor = 8, iris = 9, pads = 11;
  function slab(group, x, y, z, width, height, depth, cut, bevel, top, edge, side) {
    boxes.push({group,center:[x,y,z],extent:[width/2,height/2,depth/2]});
    const ring = d => {
      const a = width/2 - d, b = depth/2 - d;
      const r = Math.min(Math.max(.0001,cut-d*.58),a*.99,b*.99);
      return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]];
    };
    const rim = ring(0), face = ring(bevel);
    const high = y+height/2, low = y-height/2;
    function vertex([px,pz], py, normal, material) {
      vertices.push(x+px,py,z+pz,...normal,px/width+.5,pz/depth+.5,material,group);
    }
    for (const [py,n,material] of [[high,up,top],[low,down,side]]) {
      const first = vertices.length/10;
      for (const point of face) vertex(point,py,n,material);
      for (let j = 1; j < 7; j++) indices.push(first,first+j,first+j+1);
    }
    for (let i = 0; i < 8; i++) {
      const j = (i+1)%8;
      const [nx,,nz] = unit(rim[j][1]-rim[i][1],0,rim[i][0]-rim[j][0]);
      const strip = (r,s,h,t,sy,mat) => {
        const n = unit(nx,sy,nz), k = vertices.length/10;
        vertex(r[i],h,n,mat); vertex(r[j],h,n,mat);
        vertex(s[j],t,n,mat); vertex(s[i],t,n,mat);
        indices.push(k,k+1,k+2,k,k+2,k+3);
      };
      if (bevel) strip(face,rim,high,high-bevel,1,edge);
      strip(rim,rim,high-bevel,low+bevel,0,side);
      if (bevel) strip(rim,face,low+bevel,low,-1,edge);
    }
  }
  slab(0,0,-.195,0,4.70,.184,3.9,.14,.026,0,silver,graphite);
  slab(0,0,-.222,0,4.705,.014,3.905,.14,0,brass,brass,brass);
  slab(0,0,-.179,0,4.705,.012,3.905,.14,0,glass,glass,glass);
  // Surface-mount components around the perimeter.
  for (const sign of [-1,1]) for (const along of [false,true]) {
    for (let i = -9; i <= 9; i++) {
      if (!i || Math.abs(i)===5) continue;
      const x = along ? sign*2.18 : i*.218, z = along ? i*.181 : sign*1.754;
      slab(0,x,-.076,z,along?.137:.082,.05,along?.067:.144,.009,.006,silver,silver,silver);
      slab(0,x,-.068,z,along?.082:.084,.046,along?.069:.081,.006,.004,graphite,graphite,graphite);
    }
  }
  slab(1,0,-.007,0,4.02,.122,3.11,.089,.021,1,silver,glass);
  slab(1,0,-.017,0,4.025,.015,3.115,.089,0,iris,iris,iris);
  slab(1,0,-.083,0,3.90,.03,3,.069,.005,brass,brass,pads);
  slab(2,0,.078,0,2.044,.039,2.304,.036,.007,brass,brass,pads);
  slab(2,0,.148,0,2.145,.11,2.41,.05,.015,graphite,silver,glass);
  slab(2,0,.204,0,2.146,.012,2.411,.05,0,phosphor,phosphor,phosphor);
  slab(2,0,.251,0,2.14,.084,2.41,.049,.015,2,silver,graphite);
  slab(2,0,.316,0,.853,.046,.75,.052,.012,12,silver,graphite);
  for (const x of [-1.547,1.547]) for (const z of [-.935,0,.935]) {
    slab(3,x,.076,z,.635,.04,.755,.019,.006,brass,brass,pads);
    for (let i = 0; i < 4; i++)
      slab(3,x,.118+i*.046,z,.712,.041,.832,.023,.006,graphite,i===2?iris:silver,glass);
    slab(3,x,.307,z,.718,.061,.838,.026,.012,3,silver,graphite);
  }
  boxes.push({group:0,center:[0,-.333,0],extent:[2.18,.062,1.8]});
  return {vertices,indices,boxes};
}

// Studio lighting is evaluated in view space. The pins use the same camera
// and depth buffer as the package, with small spherical point impostors.
const vertexShader = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec2 surface;
uniform mat3 camera;
uniform vec4 fit, lift;
uniform float density;
uniform int pass;
out vec3 N, local, eye;
out vec2 st;
flat out int matId, part;
void main(){
  local = position;
  matId = int(surface.x);
  part = int(surface.y);
  if(pass==1){
    part=0;
    matId=10;
    local=vec3(float(gl_VertexID%23-11)*.192,-.333,float(gl_VertexID/23-9)*.192);
  }
  vec2 coord=uv;
  float offset=0.;
  if(pass==2){
    int k=gl_VertexID/6, j=gl_VertexID%6;
    float side=(k/3)%2==0?-1.:1.;
    float lane=float(k%3-1)*.083;
    float t=(j==2||j==3||j==5)?1.:0.;
    float across=(j==1||j==4||j==5)?1.:-1.;
    if(k<18) {
      part=3;
      local=vec3(1.53*side+lane,mix(.053+lift[1],.06+lift[3],t),float(k/6-1)*.935);
    } else if(k<30) {
      part=2;
      local=vec3(.78*side+lane,mix(.053+lift[1],.06+lift[2],t),k<24?.98:-.98);
    } else {
      part=1;
      local=vec3(1.67*side+lane,mix(-.103+lift[0],-.098+lift[1],t),k<36?1.21:-1.21);
    }
    coord=vec2(across,t);
    offset=.03*across;
    matId=13+k;
  } else local.y += lift[part];
  vec3 p=camera*local;
  p.x+=offset;
  float w=1.-p.z/17.;
  gl_Position=vec4(p.xy*fit.xy+w*fit.zw,-p.z*.12,w);
  gl_PointSize=density*.124/w;
  N=camera*normal;
  eye=vec3(-p.xy,17.-p.z);
  st=coord;
}`;

const fragmentShader = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 N, local, eye;
in vec2 st;
flat in int matId, part;
out vec4 result;
uniform sampler2DArray prints;
uniform vec4 emphasis;
uniform float opened, phase;
const vec3 electric=vec3(.21,.63,1.), frost=vec3(.79,.89,1.);

float band(float p,float center,float radius) {
  return 1.-smoothstep(0.,radius,abs(p-center));
}
void main() {
  if(matId>=13){
    float k=float(matId-13);
    float t=fract(phase*.52+k*.314);
    float signal=band(st.y,t,.145)*sin(t*3.14159);
    float width=abs(st.x);
    float alpha=(.16+.74*signal)*(1.-smoothstep(.02,.34,width))+
                (.034+.23*signal)*(1.-smoothstep(.12,1.,width));
    alpha*=opened*emphasis[part];
    vec3 tint=part==2?electric:frost;
    result=vec4((tint+signal*.24)*alpha,alpha);
    return;
  }
  vec3 n;
  if(matId==10) {
    vec2 pt=gl_PointCoord*2.-1.;
    pt.y=-pt.y;
    float r=dot(pt,pt);
    if(r>1.) discard;
    n=vec3(pt,sqrt(1.-r));
  } else n=normalize(N);
  vec3 v=normalize(eye), r=reflect(-v,n);
  float rim=1.-abs(dot(n,v));
  float key=max(0.,dot(n,vec3(-.46,.78,.42)));
  vec3 lightRoom=normalize(r+vec3(-eye.xy,.0)*.27);
  float sweep=lightRoom.x-.52*lightRoom.y+.25*lightRoom.z;
  vec3 base;
  float polish=.38;
  if(matId<4){
    base=texture(prints,vec3(st,float(matId))).rgb;
    polish=matId==0?.10:.25;
  } else if(matId==12){
    base=texture(prints,vec3((st-.5)*vec2(.394,.306)+.5,2.)).rgb;
    polish=.23;
  } else if(matId==11){
    vec2 cells=part==1?vec2(46.,36.):(part==2?vec2(28.,32.):vec2(9.,10.));
    vec2 center=fract(st*cells)-.5;
    float dotSize=length(center);
    float aa=clamp(fwidth(dotSize),.01,.3);
    float pad=1.-smoothstep(.31-aa,.31+aa,dotSize);
    base=mix(vec3(.07,.08,.12),vec3(.72,.82,.95)*(.83-center.y),pad);
    polish=.08+pad*.34;
  } else if(matId==4) {base=vec3(.081,.088,.13); polish=.26;}
  else if(matId==5) {base=vec3(.34,.37,.43);polish=.72;}
  else if(matId==6) {base=vec3(.35,.58,.83);polish=.5;}
  else if(matId==7) {base=vec3(.081,.092,.17);polish=.45;}
  else if(matId==8) {base=electric;polish=.08;}
  else if(matId==9) {base=frost;polish=.16;}
  else {base=vec3(.28,.26,.23);polish=.72;}

  // Reflections of two strip lights and a broad silver softbox.
  float strip=band(sweep,.03,.17)+band(lightRoom.x-r.z*.45,-.58,.21);
  float soft=band(sweep,-.16,.75);
  vec3 studio = vec3(.53,.59,.7)*(.04+.22*soft)+
    vec3(.86,.94,1.)*strip*(.21+.45*max(0.,r.y))+
    frost*.65*band(lightRoom.x,.85,.3)+electric*.51*band(lightRoom.x,-.86,.24);
  float keyFalloff = .64+.5*smoothstep(-2.,1.8,eye.x+eye.y*.67)+.21*soft;
  vec3 color = base*(.27+.67*key+.12*n.y+.2*rim)*keyFalloff;
  if(matId==12) color+=base*.27;
  color += studio*polish + (vec3(.27,.28,.34)*pow(rim,3.))*polish;
  if(matId==8||matId==9) color=base*(1.02+.10*strip);
  if(matId==2||matId==3) {
    float f=dot(r,vec3(1.2,.9,-.3))+st.x*.42+st.y*.24;
    vec3 interference=.5+.5*cos(f*8.+vec3(.1,2.0,3.5));
    color += interference*base*.27;
    color += band(f,.43,.11)*vec3(.21,.24,.26);
    color += .04*band(st.x+st.y,sin(phase*.63)*1.5+.8,.38);
  }
  // Occlusion between layers, and colored reflections under the die.
  vec2 a=abs(local.xz);
  if(matId==0){
    float shadow=1.-smoothstep(-.21,.15,max(a.x-1.98,a.y-1.54));
    color*=1.-shadow*mix(.93,.77,opened);
    color+=frost*opened*.14*band(max(a.x-1.94,a.y-1.49),-.09,.66);
    color+=electric*opened*.12*band(a.x,1.51,.4)*band(a.y,.75,1.04);
    color*=.52+.48*smoothstep(.0,.19, min(abs(a.x-2.18),abs(a.y-1.754)));
  }
  if(matId==1){
    float shade=1.-smoothstep(-.18,.24,max(a.x-1.,a.y-1.17));
    float underMemory=band(a.x,1.49,.59)*(1.-smoothstep(1.12,1.47,a.y));
    color*=1.-max(shade,underMemory)*mix(.9,.66,opened);
    color+=electric*.29*opened*band(a.x,1.13,.39)*band(a.y,.76,1.17);
    color+=frost*.19*opened*band(a.x,1.59,.45);
    color+=electric*.08*shade*opened;
  }
  if(matId==4||matId==7||matId==5) {
    color+=frost*.11*max(0.,n.x)+electric*.051*max(0.,-n.x);
  }
  color *= emphasis[part];
  result=vec4(color,1.);
}`;

// Frame the projected corners, keeping the apparent scale steady while dragging.
function view(yaw, pitch, gap, width, height) {
  const c=Math.cos(yaw), s=Math.sin(yaw), a=Math.cos(pitch), b=Math.sin(pitch);
  const camera=[c,-s*b,s*a, 0,a,b, -s,-c*b,c*a];
  const lift=travel.map(d => d*gap);
  let x0=0,x1=0,y0=0,y1=0;
  for (const [w,h,d,k] of [[2.35,-.40,1.95,0],[2.35,-.08,1.95,0],
                            [2.01,.06,1.56,1],[1.08,.30,1.21,2],[1.91,.34,1.36,3]]) {
    const y=h+lift[k];
    for (const x of [-w,w]) for (const z of [-d,d]) {
      const t=s*x+c*z, f=1-(t*a+y*b)/17;
      const px=(c*x-s*z)/f, py=(y*a-t*b)/f;
      x0=Math.min(px,x0); x1=Math.max(px,x1);
      y0=Math.min(py,y0); y1=Math.max(py,y1);
    }
  }
  const scale=Math.min(width/6.55, height/4.71, width*.967/(x1-x0), height*.96/(y1-y0));
  return {camera,lift,scale,fit:[scale*2/width,scale*2/height,-(x0+x1)*scale/width,-(y0+y1)*scale/height]};
}

// Cast a ray through the displayed frame, then intersect the layer bounds
// from the mesh builder. Picking needs no readback from the GPU.
function pickLayer(boxes,{camera,fit,lift},x,y) {
  const px=(x*2-1-fit[2])/fit[0], py=(1-y*2-fit[3])/fit[1];
  const origin=[2,5,8].map(i=>camera[i]*17);
  const ray=origin.map((v,i)=>camera[i*3]*px+camera[i*3+1]*py-v);
  let best=Infinity, hit=-1;
  for (const {group,center,extent} of boxes) {
    let near=0, far=best;
    for (let i=0;i<3;i++) {
      const delta=center[i]+(i===1?lift[group]:0)-origin[i];
      if (Math.abs(ray[i])<1e-7) {
        if (Math.abs(delta)>extent[i]) far=-1;
      } else {
        const a=(delta-extent[i])/ray[i], b=(delta+extent[i])/ray[i];
        near=Math.max(near,Math.min(a,b));
        far=Math.min(far,Math.max(a,b));
      }
      if (near>far) break;
    }
    if (near<=far && near<best) {best=near;hit=group;}
  }
  return hit;
}

function renderer(gl) {
  const program=gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  const {vertices,indices,boxes}=buildPackage();
  const buffer=(type,data) => {
    gl.bindBuffer(type,gl.createBuffer());
    gl.bufferData(type,data,gl.STATIC_DRAW);
  };
  buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
  buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
  [3,3,2,2].forEach((size,i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,40,[0,12,24,32][i]);
  });
  const tile=document.createElement('canvas');
  tile.width=tile.height=1024;
  const target=gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(target,gl.createTexture());
  gl.texStorage3D(target,11,gl.RGBA8,1024,1024,4);
  for (let i=0;i<4;i++) {
    paintSurface(tile.getContext('2d'),i);
    gl.texSubImage3D(target,0,0,0,i,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,tile);
  }
  gl.generateMipmap(target);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  tile.width=1;
  const u={};
  for (const name of ['camera','fit','lift','opened','density','pass','phase','emphasis']) {
    u[name]=gl.getUniformLocation(program,name);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  const count=indices.length;
  let projection;
  function draw(yaw,pitch,gap,phase,emphasis) {
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    projection=view(yaw,pitch,gap,w,h);
    const {camera,lift,scale,fit}=projection;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.camera,false,camera);
    gl.uniform4fv(u.fit,fit);
    gl.uniform4fv(u.lift,lift);
    gl.uniform4fv(u.emphasis,emphasis);
    gl.uniform1f(u.density,scale);
    gl.uniform1f(u.opened,gap);
    gl.uniform1f(u.phase,phase);
    gl.uniform1i(u.pass,0);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    gl.uniform1i(u.pass,1);
    gl.drawArrays(gl.POINTS,0,23*19);
    if (gap>.02) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1i(u.pass,2);
      gl.drawArrays(gl.TRIANGLES,0,42*6);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }
  draw.pick=(x,y)=>projection ? pickLayer(boxes,projection,x,y) : -1;
  return draw;
}

// Only one GPU context is created. The enlarged view borrows the same canvas.
const slot=document.querySelector('#gpu');
if (!slot) return;
if (location.hash==='#gpu-viewer') {
  slot.scrollIntoView({behavior:'instant'});
}
if (!window.WebGL2RenderingContext || !window.IntersectionObserver) return;
const figure=slot.querySelector('.package');
const canvas=figure.querySelector('canvas');
const stage=figure.querySelector('.gpu-stage');
const still=figure.querySelector('.gpu-still');
const caption=figure.querySelector('.gpu-fallback');
const tools=figure.querySelector('.gpu-tools');
const stack=figure.querySelector('.gpu-stack');
const rotate=figure.querySelector('.gpu-rotate');
const inspect=figure.querySelector('.gpu-inspect');
const viewer=document.querySelector('#gpu-viewer');
const parts=[...viewer.querySelectorAll('[data-part]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const coarse=matchMedia('(pointer:coarse)');
let gl, draw, drag, animation, pendingHit=-1;
let yaw=startYaw, pitch=startPitch, gap=1, phase=0;
let idleUntil=0;
let expanded=true, selected=-1, emphasis=[1,1,1,1];
let manuallyPaused=false, playing=!reduced.matches, visible=false, previous=0, frame=0, timer=0;
const clampPitch=p=>Math.min(1.46,Math.max(-1.46,p));

function ready(on) {
  canvas.hidden=tools.hidden=!on;
  still.hidden=caption.hidden=on;
}
function stop() {
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  frame=timer=previous=0;
}
function queue() {
  clearTimeout(timer);
  if (!frame && visible && !document.hidden && draw) frame=requestAnimationFrame(render);
}
function tick(time) {
  if (!animation) return;
  const t=Math.max(0,Math.min(1,(time-animation.start)/animation.duration));
  const s=t*t*(3-2*t);
  const blend=(a,b)=>a+(b-a)*s;
  const {from,to}=animation;
  yaw=blend(from.yaw,to.yaw);
  pitch=blend(from.pitch,to.pitch);
  gap=blend(from.gap,to.gap);
  emphasis=from.emphasis.map((base,k)=>blend(base,to.emphasis[k]));
  if (t===1) animation=null;
}
function render(time) {
  frame=0;
  if (!visible || document.hidden || !draw) return;
  const dt=previous ? Math.min(90,time-previous) : 0;
  previous=time;
  tick(time);
  if (playing && !drag && !animation && time>=idleUntil) {
    const ramp=Math.min(1,(time-idleUntil)/560);
    phase+=dt/1000;
    // Advance the actual orbit so a drag always begins at the displayed angle.
    yaw+=dt*(2*Math.PI/24000)*ramp;
    if (yaw>2*Math.PI) yaw-=2*Math.PI;
  }
  draw(yaw,pitch,gap,phase,emphasis);
  if (canvas.hidden) {
    ready(true);
    if (location.hash==='#gpu-viewer') openViewer();
  }
  if (animation) queue();
  else if (playing && !drag) {
    // Stop drawing through the short grace period after manual input.
    if (time<idleUntil) {
      previous=0;
      timer=setTimeout(queue,idleUntil-time);
      return;
    }
    const interval=coarse.matches ? 50 : 1000/30;
    timer=setTimeout(queue,Math.max(0,interval-11-(performance.now()-time)));
  }
}
function resize() {
  if (!draw || !visible) return;
  const {width:w,height:h}=stage.getBoundingClientRect();
  if (!w || !h) return;
  const limit=viewer.open ? 1950000 : 780000;
  const ratio=Math.min(Math.max(1.25,devicePixelRatio),2,Math.sqrt(limit/(w*h)));
  const width=Math.round(w*ratio), height=Math.round(h*ratio);
  if (canvas.width!==width) canvas.width=width;
  if (canvas.height!==height) canvas.height=height;
  queue();
}
function setup() {
  try {
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if (!gl || gl.isContextLost()) return;
    draw=renderer(gl);
    if (gl.getError()!==gl.NO_ERROR) throw Error('Could not prepare the GPU model.');
    resize();
  } catch (error) {
    draw=null;
    ready(false);
    console.warn('Using the static GPU illustration.', error);
  }
}
function play(on) {
  playing=on;
  idleUntil=0;
  rotate.classList.toggle('still',!on);
  rotate.title=on ? 'Pause movement' : 'Play movement';
  rotate.setAttribute('aria-label',rotate.title);
  previous=0;
  queue();
}
function move(toYaw,toPitch,duration=520) {
  const end={yaw:toYaw, pitch:toPitch, gap:expanded?1:0,
    emphasis:emphasis.map((_,k)=>selected<0 ? 1 : k===selected ? 1.18 : .34)};
  animation={start:performance.now(),duration,from:{yaw,pitch,gap,emphasis},to:end};
  if (reduced.matches) tick(animation.start+duration);
  stack.querySelector('span').textContent=expanded?'Assemble':'Explode';
  queue();
}
function mark(k) {
  selected=k;
  for (const el of parts) el.setAttribute('aria-pressed',String(+el.dataset.part===k));
}
function align(angle) {
  const delta=angle-yaw;
  return yaw+Math.atan2(Math.sin(delta),Math.cos(delta));
}
function reset() {
  mark(-1);
  expanded=true;
  idleUntil=performance.now()+1300;
  move(align(startYaw),startPitch);
}
function focusPart(k) {
  if (selected===k) {reset();return;}
  idleUntil=performance.now()+3700;
  mark(k);
  expanded=true;
  const [azimuth,elevation]=[[.63,-.86],[.41,.24],[.60,.69],[-.65,.48]][k];
  move(align(azimuth),elevation,640);
}
for (const el of parts) el.addEventListener('click',()=>focusPart(+el.dataset.part));
stack.addEventListener('click',()=>{
  expanded=!expanded;
  mark(-1);
  move(yaw,pitch,620);
});
function toggle() {
  manuallyPaused=playing;
  play(!playing);
}
rotate.addEventListener('click',toggle);
figure.querySelector('.gpu-reset').addEventListener('click',reset);

function interrupt() {
  idleUntil=performance.now()+1650;
  queue();
  if (!animation) return;
  // Finish the layer motion, leaving orbit input in control of the camera.
  animation.to.yaw=animation.from.yaw=yaw;
  animation.to.pitch=animation.from.pitch=pitch;
}
canvas.addEventListener('pointerdown',e=>{
  if (!e.isPrimary || e.button!==0) return;
  pendingHit=-1;
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch,pointer:e.pointerId,started:false};
});
canvas.addEventListener('pointermove',e=>{
  if (!drag || e.pointerId!==drag.pointer) return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if (!drag.started) {
    if (Math.hypot(dx,dy)<4) return;
    if (e.pointerType==='touch' && !viewer.open && Math.abs(dy)>Math.abs(dx)) return;
    canvas.classList.add('dragging');
    drag.started=true;
  }
  const speed=5/Math.max(290,stage.clientWidth);
  yaw=drag.yaw-dx*speed;
  pitch=clampPitch(drag.pitch+dy*speed);
  interrupt();
});
function release() {
  if (drag && drag.started) idleUntil=performance.now()+1650;
  drag=null;
  previous=0;
  canvas.classList.remove('dragging');
  queue();
}
canvas.addEventListener('pointerup',e=>{
  if (!drag || !draw || e.pointerId!==drag.pointer || drag.started) return;
  if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6) return;
  const r=canvas.getBoundingClientRect();
  pendingHit=draw.pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
});
// Move the canvas only after the tap's click has been dispatched. Otherwise
// the new dialog can receive a second click at the original touch position.
canvas.addEventListener('click',()=>{
  const part=pendingHit;
  pendingHit=-1;
  if (part<0) return;
  if (!viewer.open) openViewer();
  focusPart(part);
});
canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  switch (e.key) {
    case 'ArrowRight':yaw-=.16;break;
    case 'ArrowLeft':yaw+=.16;break;
    case 'ArrowUp':pitch=clampPitch(pitch+.12);break;
    case 'ArrowDown':pitch=clampPitch(pitch-.12);break;
    case 'Home':e.preventDefault();reset();return;
    case ' ':e.preventDefault();if(!e.repeat) toggle();return;
    default:return;
  }
  e.preventDefault();
  interrupt();
});

function openViewer() {
  if (viewer.open || !draw) return;
  slot.style.height=slot.getBoundingClientRect().height+'px';
  viewer.querySelector('.gpu-enlarged').append(figure);
  viewer.showModal();
  viewer.scrollTop=0;
  resize();
}
inspect.addEventListener('click',openViewer);
window.addEventListener('hashchange',()=>{
  if (location.hash==='#gpu-viewer') {
    if (draw) openViewer();
    else slot.scrollIntoView({behavior:'instant'});
  } else if (viewer.open) viewer.close();
});
viewer.querySelector('.gpu-close').addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>{
  if (location.hash==='#gpu-viewer') history.replaceState(null,'',location.pathname+location.search);
  slot.append(figure);
  slot.style.height='';
  if (selected>=0) reset();
  resize();
  if ((document.activeElement===document.body || document.activeElement===inspect) && !inspect.hidden && !tools.hidden) inspect.focus({preventScroll:true});
});
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  stop();
  draw=null;
  if (viewer.open) viewer.close();
  ready(false);
});
canvas.addEventListener('webglcontextrestored',setup);
reduced.addEventListener('change',()=>{
  if (reduced.matches) {
    play(false);
    if (animation) tick(animation.start+animation.duration);
  } else if (!manuallyPaused) play(true);
});
document.addEventListener('visibilitychange',()=>document.hidden ? stop() : queue());
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
else window.addEventListener('resize',resize);
new IntersectionObserver(changes=>{
  visible=changes[changes.length-1].isIntersecting;
  if (!visible) {stop();return;}
  if (!gl) setup();
  else resize();
}).observe(stage);
play(playing);
})();
