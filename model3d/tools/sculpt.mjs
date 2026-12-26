// Sculpts the two chess heads that can't be turned on a lathe (knight and bishop)
// as distance fields, meshes them, and writes ../sculpted-heads.js.
// Run: node tools/sculpt.mjs      Units: cm. The heads face +z.
import {writeFileSync} from 'node:fs';
const CELL_KNIGHT=.066,CELL_BISHOP=.05;

const {hypot,min,max,abs,cos,sin,sqrt,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
// capsule with two radii, squashed in x by sx
function cone(x,y,z,A,B,sx){
  x/=sx;const bx=(B[2]||0)/sx,ax=(A[2]||0)/sx;
  const ba=[bx-ax,B[0]-A[0],B[1]-A[1]],pa=[x-ax,y-A[0],z-A[1]];
  const h=clamp((pa[0]*ba[0]+pa[1]*ba[1]+pa[2]*ba[2])/(ba[0]**2+ba[1]**2+ba[2]**2),0,1);
  return (hypot(pa[0]-ba[0]*h,pa[1]-ba[1]*h,pa[2]-ba[2]*h)-(A[3]+(B[3]-A[3])*h))*(sx<1?sx+.1:1);
}
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const k=hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz);return (k-1)*min(rx,ry,rz)};
const step=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

// points are [y, z, x, radius]
function knight(X,y,z){
  const x=abs(X);
  let neck=cone(x,y,z,[.95,-.02,0,1.0],[2.15,-.30,0,.80],.72);
  neck=smin(neck,cone(x,y,z,[2.15,-.30,0,.80],[3.35,-.36,0,.62],.66),.25);
  neck=smin(neck,cone(x,y,z,[3.35,-.36,0,.62],[4.22,-.02,0,.42],.68),.2);
  neck=smin(neck,ell(x,y,z,0,1.75,.38,.56,.80,.52),.35);          // chest
  // carved locks of mane on the sides, sweeping back and down
  const back=-.30-.10*(y-2)+.32*step(3.3,4.4,y);
  const mask=step(.10,.34,x)*step(back+.10,back-.12,z)*step(1.25,1.6,y)*step(4.55,4.2,y);
  const ph=(y*1.0+(z)*.95)*2*PI/.34;
  neck+=mask*(.026*(.5+.5*cos(ph))-.02);
  // cut line where the mane starts
  neck+=.03*Math.exp(-(((z-back-.06)/.05)**2))*step(1.25,1.6,y)*step(4.5,4.2,y);
  // crest along the back
  let crest=cone(x,y,z,[1.55,-.98,0,.20],[2.7,-.98,0,.23],.52);
  crest=smin(crest,cone(x,y,z,[2.7,-.98,0,.23],[3.7,-.78,0,.22],.52),.1);
  crest=smin(crest,cone(x,y,z,[3.7,-.78,0,.22],[4.55,-.20,0,.15],.52),.1);
  let d=smin(neck,crest,.05);
  // head
  let head=cone(x,y,z,[4.14,.10,0,.50],[3.62,.72,0,.35],.70);
  head=smin(head,cone(x,y,z,[3.62,.72,0,.35],[3.20,1.10,0,.265],.76),.12);
  head=smin(head,ell(x,y,z,.13,3.22,1.13,.17,.20,.20),.10);        // nostril side
  head=smin(head,ell(x,y,z,.12,3.70,.22,.27,.44,.40),.07);         // cheek
  head=smin(head,cone(x,y,z,[4.34,.34,.20,.10],[4.05,.62,.22,.08],1),.08); // brow
  d=smin(d,head,.09);
  // ears
  let ear=cone(x,y,z,[4.45,.00,.19,.155],[4.98,.05,.23,.045],1);
  ear=smax(ear,-ell(x,y,z,.23,4.74,.17,.07,.20,.09),.03);
  d=smin(d,ear,.07);
  d=smin(d,cone(x,y,z,[4.60,.10,0,.13],[4.28,.46,0,.07],1),.07);   // forelock
  // eye: socket, then ball
  d=smax(d,-ell(x,y,z,.37,4.05,.42,.10,.12,.15),.04);
  d=min(d,ell(x,y,z,.285,4.045,.42,.085,.085,.10));
  // nostril and mouth
  d=smax(d,-ell(x,y,z,.27,3.25,1.22,.07,.055,.08),.03);
  const mu=(y-3.03)*.70-(z-1.18)*-.71;                              // distance across the mouth line
  const al=(y-3.03)*.71-(z-1.18)*.70;                               // along it
  d=smax(d,-max(abs(mu+.0)-.022,abs(al-.02)-.34,.10-x),.03);
  return max(d,.98-y);
}
// mitre with the slanted cut, sits on the collar at y=0
function bishop(x,y,z){
  let d=ell(x,y,z,0,.62,0,.70,.80,.70);
  d=smin(d,cone(x,y,z,[.95,0,0,.46],[1.52,0,0,.07],1),.28);
  const n=[.0,.62,-.785],p=n[1]*(y-1.05)+n[2]*(z-.30);
  d=smax(d,-max(abs(p)-.055,-(z+.5*(y-.75))+.02),.02);
  return max(d,-y);
}
function mesh(f,lo,hi,c){                                         // surface nets
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/c)+1),[nx,ny,nz]=n,id=(i,j,k)=>i+nx*(j+ny*k);
  const v=new Float32Array(nx*ny*nz);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[id(i,j,k)]=f(lo[0]+i*c,lo[1]+j*c,lo[2]+k*c);
  const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],I=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let s=[0,0,0],m=0;
    const g=q=>v[id(i+(q&1),j+(q>>1&1),k+(q>>2&1))];
    for(const[a,b]of[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){
      const A=g(a),B=g(b);if((A<0)===(B<0))continue;const t=A/(A-B);m++;
      for(let q=0;q<3;q++)s[q]+=(a>>q&1)+((b>>q&1)-(a>>q&1))*t}
    if(!m)continue;
    const p=[lo[0]+(i+s[0]/m)*c,lo[1]+(j+s[1]/m)*c,lo[2]+(k+s[2]/m)*c],e=.012;
    let g3=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)];
    const L=hypot(...g3)||1;vi[id(i,j,k)]=P.length/3;P.push(...p);N.push(...g3.map(q=>q/L))}
  const quad=(a,b,c2,d,fl)=>{if(min(a,b,c2,d)<0)return;fl?I.push(a,b,c2,a,c2,d):I.push(a,c2,b,a,d,c2)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const A=v[id(i,j,k)]<0;
    if(A!==(v[id(i+1,j,k)]<0))quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],A);
    if(A!==(v[id(i,j+1,k)]<0))quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],A);
    if(A!==(v[id(i,j,k+1)]<0))quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],A)}
  return{P,N,I};
}
function pack({P,N,I},name){
  const S=5000,b=a=>Buffer.from(a.buffer).toString('base64');
  console.log(name,'vertices',P.length/3,'triangles',I.length/3);
  if(P.length/3>65535)throw Error('too many vertices');
  return `export const ${name}={s:${1/S},p:'${b(Int16Array.from(P,q=>Math.round(q*S)))}',n:'${b(Int8Array.from(N,q=>Math.round(q*127)))}',i:'${b(Uint16Array.from(I))}'};\n`;
}
writeFileSync(new URL('../sculpted-heads.js',import.meta.url),'/* Made by tools/sculpt.mjs. Edit that file, not this one. */\n'
  +pack(mesh(knight,[-1.1,.86,-1.5],[1.1,5.2,1.6],CELL_KNIGHT),'KNIGHT')
  +pack(mesh(bishop,[-.8,-.13,-.8],[.8,1.75,.8],CELL_BISHOP),'BISHOP'));
