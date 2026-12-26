/* Materials and their textures. Every texture is drawn here in code, nothing is downloaded. */
export function makeMaterials(THREE,maxAniso=4){
  const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  /* tiling value noise, px by py cells across the tile */
  function noise(n,px,py,seed){const r=rnd(seed),g=Float32Array.from({length:px*py},r),o=new Float32Array(n*n);
    for(let y=0;y<n;y++){const v=y/n*py,j=v|0,fy=v-j,sy=fy*fy*(3-2*fy),a=j%py*px,b=(j+1)%py*px;
      for(let x=0;x<n;x++){const u=x/n*px,i=u|0,fx=u-i,sx=fx*fx*(3-2*fx),i1=(i+1)%px;
        o[y*n+x]=(g[a+i]*(1-sx)+g[a+i1]*sx)*(1-sy)+(g[b+i]*(1-sx)+g[b+i1]*sx)*sy}}
    return o}
  const mix=(n,...l)=>{const o=new Float32Array(n*n);l.forEach(([a,w])=>{for(let i=0;i<o.length;i++)o[i]+=a[i]*w});return o};
  function tex(n,fn,srgb){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
    for(let i=0;i<n*n;i++){const p=fn(i,i%n,i/n|0);d.data[i*4]=p[0];d.data[i*4+1]=p[1];d.data[i*4+2]=p[2];d.data[i*4+3]=255}
    x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=maxAniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
  const rough=(n,h,lo,hi)=>tex(n,i=>{const v=255*Math.min(1,Math.max(0,lo+(hi-lo)*h[i]));return[v,v,v]});
  const normal=(n,h,k)=>tex(n,(i,x,y)=>{const a=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],b=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];
    let nx=-a*k,ny=b*k,l=Math.hypot(nx,ny,1);return[127.5+127.5*nx/l,127.5+127.5*ny/l,127.5+127.5/l]});
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const Std=o=>new THREE.MeshStandardMaterial(o),Phy=o=>new THREE.MeshPhysicalMaterial(o);
  const N=512;
  const fine=noise(N,256,256,1),mid=noise(N,48,48,2),soft=noise(N,7,7,3),blot=noise(N,14,14,4);
  const M={};

  /* matte black paint (#121212) over wood: fine roller texture, slightly uneven sheen */
  {const h=mix(N,[mid,.4],[fine,.35],[blot,.25]);
   M.paint=Std({color:0x121212,roughnessMap:rough(N,h,.58,.82),roughness:1,normalMap:normal(N,mix(N,[mid,.4],[fine,.5]),.5),normalScale:new THREE.Vector2(.3,.3)})}
  M.seam=new THREE.MeshBasicMaterial({color:0x080808});   // the dark hairline under the top sheet
  /* raw MDF */
  {const h=mix(N,[fine,.45],[mid,.3],[noise(N,110,110,21),.25]);
   const map=tex(N,i=>lerp([150,117,82],[186,152,112],h[i]),true),nm=normal(N,h,1.2),rg=rough(N,h,.82,1);
   M.mdf=Std({map,roughnessMap:rg,roughness:1,normalMap:nm,normalScale:new THREE.Vector2(.14,.14)})}
  /* frosted opal acrylic: satin, with faint handling marks in the roughness only */
  {const h=mix(N,[blot,.5],[soft,.3],[fine,.2]);
   M.opal=Phy({color:0xf1f2f0,roughnessMap:rough(N,h,.36,.54),roughness:1,normalMap:normal(N,fine,.12),specularIntensity:.9,sheen:0})}
  /* satin moulded plastic for the pieces */
  {const h=mix(N,[blot,.45],[mid,.25],[fine,.3]),rw=rough(N,h,.28,.50),nm=normal(N,mix(N,[mid,.6],[fine,.25]),.22);rw.repeat.set(1,1);
   M.white=Phy({color:0xe4d6b8,roughnessMap:rw,roughness:1,normalMap:nm,clearcoat:.18,clearcoatRoughness:.32});
   M.black=Phy({color:0x1b1a1c,roughnessMap:rw,roughness:1,normalMap:nm,clearcoat:.22,clearcoatRoughness:.32})}
  M.felt=Std({color:0x1f3b2d,roughness:1,normalMap:normal(N,fine,2.5)});
  M.nickel=Std({color:0xc9c8c4,metalness:1,roughness:.24});
  M.nickelIn=M.nickel.clone();M.nickelIn.envMapIntensity=.55;M.pcbIn=Phy({color:0x14306f,roughness:.42,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.55}); // parts seen through the port opening sit in shade
  M.lead=Std({color:0xc4c4c2,metalness:1,roughness:.38});           // tinned copper leads
  M.steel=Std({color:0xb9bbbd,metalness:1,roughness:.30});
  M.gold=Std({color:0xd8b25a,metalness:1,roughness:.32});
  M.plastic=Std({color:0x1a1a1b,roughnessMap:rough(N,mid,.42,.6),roughness:1});           // moulded black housings
  M.chip=Std({color:0x202122,roughness:.68,normalMap:normal(N,fine,.5)});                 // epoxy chip packages
  M.pcbBlue=Phy({color:0x14306f,roughness:.42,clearcoat:.5,clearcoatRoughness:.25});
  M.pcbBlack=Phy({color:0x141617,roughness:.42,clearcoat:.5,clearcoatRoughness:.25});
  M.ceramic=Std({color:0xb59a78,roughness:.55});
  M.ferrite=Std({color:0x57595c,roughness:.62});
  M.resistor=Std({color:0x7fb0c8,roughness:.42});
  M.bandBrown=Std({color:0x5b2e16,roughness:.5});M.bandBlack=Std({color:0x111111,roughness:.5});M.bandOrange=Std({color:0xd9651a,roughness:.5});M.bandRed=Std({color:0xb0201c,roughness:.5});
  M.capSleeve=Phy({color:0x17224a,roughness:.34,clearcoat:.25,clearcoatRoughness:.3});M.print=Std({color:0xdcdfe2,roughness:.5});
  M.cell=Phy({color:0x1d6fae,roughness:.36,clearcoat:.3,clearcoatRoughness:.25});
  M.foam=Std({color:0xe6e6e2,roughness:1});
  M.glass=Phy({color:0xe6f0e8,roughness:.06,transparent:true,opacity:.32,depthWrite:false,clearcoat:1,clearcoatRoughness:.05});
  M.diode=Phy({color:0xb8541c,roughness:.12,clearcoat:.8,clearcoatRoughness:.08});
  M.ledBody=Std({color:0xf2f1ec,roughness:.5});
  M.cap=Std({color:0xd9dbdc,roughness:.42});
  const pvc=c=>Std({color:c,roughness:.46});
  M.wBlue=pvc(0x1f4fb5);M.wGrey=pvc(0xbfc1c2);M.wRed=pvc(0xb4231f);M.wBlack=pvc(0x1b1b1c);M.wGreen=pvc(0x23824a);
  /* perfboard: phenolic brown with a 2.54 mm grid of holes and copper pads */
  M.perf=Std({map:tex(64,(i,x,y)=>{const d=Math.hypot(x-31.5,y-31.5);return d<12?[28,18,12]:d<23?[196,122,66]:[158,106,58]},true),roughness:.62});
  /* LED strip: white flexible board with copper pads at both ends, drawn over the 3.33 x 1 cm piece */
  {const c=document.createElement('canvas');c.width=332;c.height=100;const x=c.getContext('2d');x.fillStyle='#eceae4';x.fillRect(0,0,332,100);
   x.fillStyle='#c98a4b';for(const px of[4,308])for(const py of[12,41,70])x.fillRect(px,py,20,18);
   x.fillStyle='#8b8b86';x.font='600 13px sans-serif';['+5V','DIN','GND'].forEach((t,i)=>x.fillText(t,30,26+i*29));['+5V','DO','GND'].forEach((t,i)=>x.fillText(t,272,26+i*29));
   x.fillStyle='#b79a72';x.fillRect(222,30,12,22);
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAniso;M.strip=Std({map:t,roughness:.5})}
  /* printed vinyl, 40 x 40 cm: ink with a faint print grain, satin laminate */
  M.vinylFor=(light,dark)=>{const n=1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),s=n/8;
   for(let r=0;r<8;r++)for(let f=0;f<8;f++){x.fillStyle=(r+f)%2?dark:light;x.fillRect(f*s,r*s,s,s)}
   const d=x.getImageData(0,0,n,n),a=noise(n,512,512,31),b=noise(n,9,9,32);
   for(let i=0;i<n*n;i++){const k=1+(a[i]-.5)*.05+(b[i]-.5)*.035;for(let q=0;q<3;q++)d.data[i*4+q]*=k}
   x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAniso;
   const h=mix(N,[blot,.45],[soft,.35],[fine,.2]),rg=rough(N,h,.38,.56);rg.repeat.set(2,2);const nm=normal(N,mix(N,[fine,.5],[mid,.5]),.16);nm.repeat.set(4,4);
   return Phy({map:t,roughnessMap:rg,roughness:1,normalMap:nm,specularIntensity:.8})};
  /* how one LED, about 3 cm below, spreads over its 5 cm square */
  M.spread=()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
   for(let i=0;i<n*n;i++){const u=((i%n)+.5)/n*5-2.5,v=((i/n|0)+.5)/n*5-2.5,e=1/Math.pow(1+(u*u+v*v)/9,1.5);
    const edge=Math.min(1,(2.5-Math.max(Math.abs(u),Math.abs(v)))/.16);
    d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=255;d.data[i*4+3]=255*(.30+.66*e)*(.45+.55*edge)}
   x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  return M;
}
/* photo-studio surroundings for reflections: white room, big top softbox, side strips */
export function makeStudio(THREE,renderer){
  const s=new THREE.Scene(),b=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide});
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40,24,40),b(0xffffff,.42)));
  const p=(w,h,k,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),b(0xffffff,k));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  p(15,11,7,-7,11,3);p(4,14,4.5,17,4,-4);p(18,3.5,3,0,7,-18);p(7,7,1.2,-15,2,12);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40),b(0xffffff,.55));f.rotation.x=-Math.PI/2;f.position.y=-6;s.add(f);
  const g=new THREE.PMREMGenerator(renderer),t=g.fromScene(s,.02).texture;g.dispose();return t;
}
