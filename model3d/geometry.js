/* Geometry helpers for the board model. Units are centimetres, y is up. */
export function makeGeo(THREE){
  const V2=THREE.Vector2,V3=THREE.Vector3;
  const pack=(P,N,U,I)=>{const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};

  /* turned parts: profile points are [radius, height, wave]. Edges sharper than `crease` stay crisp,
     softer ones are smoothed by segment length, so long flat runs don't pick up false shading. */
  function lathe(pts,seg=48,{crease=32,waves=0,depth=0}={}){
    const S=[];for(let i=0;i<pts.length-1;i++){const dr=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],L=Math.hypot(dr,dy)||1e-9;S.push([dy/L,-dr/L,L])}
    const rows=[];let len=0;
    pts.forEach((p,i)=>{const a=S[i-1],b=S[i];if(a)len+=a[2];
      const one=n=>rows.push([p,n,len]);
      if(!a)return one(b);if(!b)return one(a);
      if(a[0]*b[0]+a[1]*b[1]<Math.cos(crease*Math.PI/180)){one(a);rows[rows.length-1].cut=true;one(b);return}
      const wa=a[2],wb=b[2],x=a[0]*wa+b[0]*wb,y=a[1]*wa+b[1]*wb,l=Math.hypot(x,y)||1;one([x/l,y/l])});
    const P=[],N=[],U=[],I=[];
    rows.forEach(([p,n,l])=>{for(let j=0;j<=seg;j++){
      const t=j/seg*2*Math.PI,c=Math.cos(t),s=Math.sin(t),w=(p[2]||0)*depth;
      const y=p[1]-w*(.5+.5*Math.cos(waves*t));P.push(p[0]*s,y,p[0]*c);
      let nx=n[0]*s,ny=n[1],nz=n[0]*c;
      if(w){const dy=w*.5*waves*Math.sin(waves*t),tx=p[0]*c,tz=-p[0]*s,k=(nx*tx+ny*dy+nz*tz)/(p[0]*p[0]+dy*dy);nx-=k*tx;ny-=k*dy;nz-=k*tz;const q=Math.hypot(nx,ny,nz);nx/=q;ny/=q;nz/=q}
      N.push(nx,ny,nz);U.push(j/seg*4,l*.5)}});
    const w=seg+1;
    for(let i=0;i<rows.length-1;i++){if(rows[i].cut)continue;for(let j=0;j<seg;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;
      if(rows[i][0][0]>1e-6)I.push(a,b,d);if(rows[i+1][0][0]>1e-6)I.push(a,d,c)}}
    return pack(P,N,U,I)}

  /* box with a small rounded bevel; the flat faces keep flat normals */
  function rbox(w,h,d,r=.03,x=0,y=0,z=0){
    r=Math.min(r,w*.49,h*.49,d*.49);
    const g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=[0,0,0],o=[0,0,0];
    for(let i=0;i<p.count;i++){
      v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);
      const f=[n.getX(i),n.getY(i),n.getZ(i)].map(q=>Math.abs(q)>.5);
      for(let a=0;a<3;a++)o[a]=f[a]||Math.abs(v[a])>.4?Math.sign(v[a]):0;
      const L=Math.hypot(...o);for(let a=0;a<3;a++)v[a]=Math.sign(v[a])*(H[a]-r)+o[a]/L*r;
      p.setXYZ(i,v[0]+x,v[1]+y,v[2]+z);n.setXYZ(i,o[0]/L,o[1]/L,o[2]/L)}
    return g}

  /* flat outline pushed along z from z0, with optional bevel that stays inside the outline */
  function extrude(shape,depth,z0=0,bevel=0,seg=8){
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:seg});
    g.translate(0,0,z0+bevel);return g}
  function rrect(w,h,r,cx=0,cy=0,path){
    const s=path?new THREE.Path():new THREE.Shape(),x=cx-w/2,y=cy-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);
    s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
  const poly=pts=>new THREE.Shape(pts.map(p=>new V2(p[0],p[1])));

  /* insulated wire or lead: straight runs with rounded corners */
  function tube(points,r,sides=6,bend=.25){
    const P=points.map(p=>new V3(p[0],p[1],p[2])),C=[P[0].clone()];
    for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],la=a.distanceTo(b),lc=c.distanceTo(b),k=Math.min(bend,la*.49,lc*.49);
      const p=b.clone().lerp(a,k/la),q=b.clone().lerp(c,k/lc);
      for(let t=0;t<=4;t++){const u=t/4;C.push(p.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(b,2*u*(1-u)).addScaledVector(q,u*u))}}
    C.push(P[P.length-1].clone());
    const pos=[],nor=[],uv=[],idx=[];let N=null,len=0;const T=new V3(),B=new V3(),m=new V3();
    C.forEach((p,i)=>{
      const a=C[Math.max(0,i-1)],c=C[Math.min(C.length-1,i+1)];T.subVectors(c,a).normalize();if(i)len+=p.distanceTo(a);
      if(!N){N=Math.abs(T.y)<.9?new V3(0,1,0):new V3(1,0,0)}
      N.addScaledVector(T,-N.dot(T));if(N.lengthSq()<1e-6){N.set(1,0,0).addScaledVector(T,-T.x)}N.normalize();B.crossVectors(T,N);
      for(let j=0;j<=sides;j++){const t=j/sides*2*Math.PI;m.copy(N).multiplyScalar(Math.cos(t)).addScaledVector(B,Math.sin(t));
        pos.push(p.x+m.x*r,p.y+m.y*r,p.z+m.z*r);nor.push(m.x,m.y,m.z);uv.push(len,j/sides)}});
    const w=sides+1;for(let i=0;i<C.length-1;i++)for(let j=0;j<sides;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;idx.push(a,b,d,a,d,c)}
    for(const e of[0,C.length-1]){const o=pos.length/3,s=e?1:-1;T.subVectors(C[e?e:1],C[e?e-1:0]).normalize().multiplyScalar(s);
      for(let j=0;j<sides;j++){const k=(e*w+j)*3;pos.push(pos[k],pos[k+1],pos[k+2]);nor.push(T.x,T.y,T.z);uv.push(0,0)}
      for(let j=1;j<sides-1;j++)s>0?idx.push(o,o+j,o+j+1):idx.push(o,o+j+1,o+j)}
    return pack(pos,nor,uv,idx)}

  /* cylinder with bevelled rims along an axis */
  function rod(r,h,b=.02,seg=24,axis='y',x=0,y=0,z=0){
    const g=lathe([[0,-h/2],[r-b,-h/2],[r,-h/2+b],[r,h/2-b],[r-b,h/2],[0,h/2]],seg);
    if(axis==='x')g.rotateZ(-Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g}

  /* outline of a square with rounded corners, seen from above: points [x, z, normal x, normal z] */
  function outline(half,R,inset=0,seg=12){
    const c=half-R,r=R-inset,o=[];
    for(let q=0;q<4;q++){const sx=q===0||q===3?1:-1,sz=q<2?1:-1;
      for(let j=0;j<=seg;j++){const t=(q+j/seg)*Math.PI/2,a=Math.cos(t),b=Math.sin(t);o.push([sx*c+r*a,sz*c+r*b,a,b])}}
    return o}
  /* flat sheet with that outline; its lower and upper long edges are rounded by rb and rt, normals are smooth */
  function slab(half,R,y0,y1,rb,rt,part='all',seg=12,es=5){
    const rows=[];
    for(let k=0;k<=es;k++){const t=k/es*Math.PI/2;rows.push([rb*(1-Math.sin(t)),y0+rb*(1-Math.cos(t)),Math.sin(t),-Math.cos(t)])}
    for(let k=0;k<=es;k++){const t=k/es*Math.PI/2;rows.push([rt*(1-Math.cos(t)),y1-rt*(1-Math.sin(t)),Math.cos(t),Math.sin(t)])}
    const P=[],N=[],U=[],I=[],n=(seg+1)*4;
    if(part!=='caps'){
      rows.forEach(([d,y,h,v])=>outline(half,R,d,seg).forEach(p=>{P.push(p[0],y,p[1]);N.push(p[2]*h,v,p[3]*h);U.push(0,0)}));
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=i*n+j,b=i*n+k,c=a+n,d=b+n;I.push(a,c,b,b,c,d)}}
    if(part!=='sides')for(const [d,y,v] of[[rb,y0,-1],[rt,y1,1]]){const o=P.length/3;P.push(0,y,0);N.push(0,v,0);U.push(0,0);
      outline(half,R,d,seg).forEach(p=>{P.push(p[0],y,p[1]);N.push(0,v,0);U.push(0,0)});
      for(let j=0;j<n;j++){const a=o+1+j,b=o+1+(j+1)%n;v>0?I.push(o,b,a):I.push(o,a,b)}}
    return pack(P,N,U,I)}
  /* upright piece cut from the same outline. pts go round as [x, z]. Returns the outside faces and all other faces
     apart, so the outside can be painted. Faces for which skip(a, b) is true are left out. */
  function upright(pts,half,R,y0,y1,skip=()=>false){
    const c=half-R,on=(p,e=1e-4)=>{const x=Math.max(0,Math.abs(p[0])-c),z=Math.max(0,Math.abs(p[1])-c);return Math.abs((x||z?Math.hypot(x,z):0)-R)<e};
    const round=p=>Math.abs(p[0])>=c-1e-6&&Math.abs(p[1])>=c-1e-6;
    let area=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]});if(area<0)pts=pts.slice().reverse();
    const S={out:[[],[],[],[]],rest:[[],[],[],[]]};
    pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];if(skip(a,b))return;
      const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)return;
      const flat=[(b[1]-a[1])/L,-(b[0]-a[0])/L],out=on(a)&&on(b)&&on([(a[0]+b[0])/2,(a[1]+b[1])/2],.01),[P,N,U,I]=S[out?'out':'rest'],o=P.length/3;
      for(const [p,y] of[[a,y0],[b,y0],[a,y1],[b,y1]]){P.push(p[0],y,p[1]);U.push(0,0);
        if(out&&round(a)&&round(b)){const x=p[0]-Math.sign(p[0])*c,z=p[1]-Math.sign(p[1])*c,l=Math.hypot(x,z);N.push(x/l,0,z/l)}else N.push(flat[0],0,flat[1])}
      I.push(o,o+2,o+1,o+1,o+2,o+3)});
    const T=THREE.ShapeUtils.triangulateShape(pts.map(p=>new V2(p[0],p[1])),[]),[P,N,U,I]=S.rest;
    for(const [y,v] of[[y0,-1],[y1,1]]){const o=P.length/3;pts.forEach(p=>{P.push(p[0],y,p[1]);N.push(0,v,0);U.push(0,0)});T.forEach(t=>v>0?I.push(o+t[0],o+t[2],o+t[1]):I.push(o+t[0],o+t[1],o+t[2]))}
    return{out:pack(...S.out),rest:pack(...S.rest)}}
  /* keep only the triangles for which test(normal, centre) is true */
  function pick(g,test){
    const s=g.index?g.toNonIndexed():g,p=s.attributes.position,n=s.attributes.normal,u=s.attributes.uv,P=[],N=[],U=[],I=[];
    for(let i=0;i<p.count;i+=3){const c=[0,1,2].map(k=>(p.getComponent(i,k)+p.getComponent(i+1,k)+p.getComponent(i+2,k))/3);
      if(!test([n.getX(i),n.getY(i),n.getZ(i)],c))continue;
      for(let k=i;k<i+3;k++){I.push(P.length/3);P.push(p.getX(k),p.getY(k),p.getZ(k));N.push(n.getX(k),n.getY(k),n.getZ(k));U.push(u.getX(k),u.getY(k))}}
    return pack(P,N,U,I)}

  function merge(list){
    const P=[],N=[],U=[],I=[];let o=0;
    list.forEach(g=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
      for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));u?U.push(u.getX(i),u.getY(i)):U.push(0,0)}
      if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(i+o);
      o+=p.count;g.dispose()});
    return pack(P,N,U,I)}

  /* world-scale UVs from the main direction of each face; `along` is the axis the grain follows */
  function boxUV(g,scale=.1,along='x'){
    const p=g.attributes.position,n=g.attributes.normal,A=[],ix={x:0,y:1,z:2}[along];
    for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
      const m=a.indexOf(Math.max(...a)),rest=[0,1,2].filter(k=>k!==m),u=rest.includes(ix)?ix:rest[0],w=rest.find(k=>k!==u);
      A.push(v[u]*scale+m*.31,v[w]*scale+m*.17)}
    g.setAttribute('uv',new THREE.Float32BufferAttribute(A,2));return g}

  /* sculpted heads, stored as packed numbers */
  function unpack(d,x=0,y=0,z=0){
    const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
    const p=new Int16Array(raw(d.p)),n=new Int8Array(raw(d.n)),P=Array.from(p,v=>v*d.s),N=Array.from(n,v=>v/127),U=[];
    for(let i=0;i<P.length;i+=3){P[i]+=x;P[i+1]+=y;P[i+2]+=z;U.push(P[i+2]*.4+P[i]*.2,P[i+1]*.5)}
    return pack(P,N,U,Array.from(new Uint16Array(raw(d.i))))}

  return{outline,slab,upright,pick,lathe,rbox,extrude,rrect,poly,tube,rod,merge,boxUV,unpack};
}
