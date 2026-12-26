/* The smart chess board as a 3D model, for the 3D tab. Units are centimetres, y is up, rank 1 faces the front (+z).
   Sizes marked PLAN come from PLAN.md. Sizes marked ASSUMED are typical part sizes or choices the plan leaves open. */
import {makeGeo} from './geometry.js';
import {makePieces,FELT,MAG_R,MAG_H,MAG_Y} from './pieces.js';
import {makeMaterials,makeStudio} from './materials.js';

export const DIM={
  board:45.7,square:5,field:40,          // PLAN
  baseSheet:.35,baseSheets:2,            // PLAN: two 3.5 mm MDF sheets glued
  wallH:3,wallT:1,                       // PLAN
  sheetT:.3,                             // PLAN: 3 mm opal acrylic
  divH:2,divT:.3,divL:40,divN:7,         // PLAN: 7 strips each way, 2 cm tall, 3 mm thick, 40 cm long
  cornerR:1.5,                           // CHOSEN: outer corners seen from above, 15 mm, shared by the base, the walls and the top sheet
  topEdgeR:.15,bottomEdgeR:.3,           // CHOSEN: rounding of the long outer edges, 1.5 mm at the top and 3 mm at the bottom
  vinylT:.012,                           // ASSUMED
  ledPitch:3.33,ledStripW:1.0,           // 30 LEDs per metre (PLAN), 10 mm wide strip (ASSUMED)
  reedL:1.4,reedD:.2,                    // PLAN: 2 x 14 mm glass
  wireD:.16                              // ASSUMED: insulated solid hook-up wire
};
const LIGHT='#F4F5F6',DARK='#52575E';               // printed #F4F5F6 and #6B7078 (PLAN). DARK is set lower here because the lights and tone mapping brighten it: on screen it comes out close to #6B7078

export function buildBoard(THREE,OrbitControls,ctx){
    const {wrap,P3,V3,V3MODES,SCENES,parse,isW,narrow,RM}=ctx;
    const $=s=>document.querySelector(s);
    const small=Math.min(screen.width,screen.height)<700;
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.80;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
    renderer.setClearColor(0xffffff,1);
    wrap.insertBefore(renderer.domElement,wrap.firstChild);
    renderer.domElement.setAttribute('role','img');
    renderer.domElement.setAttribute('aria-label','3D model of the finished board with a phone beside it. Drag to turn, pinch or scroll to zoom, tap a part to read about it.');
    const scene=new THREE.Scene();
    scene.environment=makeStudio(THREE,renderer);
    const FOV=24;                                     // about a 56 mm lens on full frame
    const camera=new THREE.PerspectiveCamera(FOV,4/3,1,1400);
    const LENS=Math.tan(19*Math.PI/180)/Math.tan(FOV/2*Math.PI/180);
    const HOME_POS=new THREE.Vector3(30,62,92),HOME_TGT=new THREE.Vector3(5,2,0);
    camera.position.copy(HOME_POS);
    const controls=new OrbitControls(camera,renderer.domElement);
    controls.target.copy(HOME_TGT);controls.enablePan=false;controls.minDistance=9;controls.maxDistance=440;controls.maxPolarAngle=Math.PI*0.49;
    controls.update();
    controls.enabled=true;controls.enableZoom=true;
    const sun=new THREE.DirectionalLight(0xfffaf2,2.3);sun.position.set(-46,92,38);sun.castShadow=true;
    sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.radius=5;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;
    Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:10,far:230});
    scene.add(sun);
    const redoShadows=()=>{renderer.shadowMap.needsUpdate=true};

    const Q=makeGeo(THREE),M=makeMaterials(THREE,Math.min(8,renderer.capabilities.getMaxAnisotropy()));
    const G={base:new THREE.Group(),led:new THREE.Group(),reed:new THREE.Group(),top:new THREE.Group(),pcs:new THREE.Group(),phone:new THREE.Group()};
    Object.values(G).forEach(g=>scene.add(g));
    const OFF={base:0,led:8,reed:16,top:25,pcs:33,phone:0};
    const D=DIM,sx=f=>-17.5+5*f,sz=r=>17.5-5*r;
    const BT=D.baseSheet*D.baseSheets,WT=BT+D.wallH,ST=WT+D.sheetT,VT=ST+D.vinylT,HALF=D.board/2,IN=HALF-D.wallT;
    const REG={};P3.forEach(p=>REG[p.id]={objs:[],inst:[]});
    const reg=(id,o)=>{o.traverse(c=>{c.userData.part=id});if(REG[id])REG[id].objs.push(o);return o};
    const regI=(id,im)=>{im.userData.part=id;if(REG[id])REG[id].inst.push(im);return im};
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    const dummy=new THREE.Object3D();
    const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return[c,t]};
    const CHECK=[];                                   // named solids for the overlap check
    const mesh=(geo,mat,g,name)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;if(name){m.name=name;CHECK.push(m)}g.add(m);return m};
    const inst=(geo,mat,n,g,at,name)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(name)m.name=name;
      for(let i=0;i<n;i++){dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);at(dummy,i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}
      dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);g.add(m);return m};
    const WR=D.wireD/2,WIRES=[];
    const wires=(paths,mat,g,name,r=WR)=>{paths.forEach((p,i)=>WIRES.push({name:name+' '+i,r,p,g}));return mesh(Q.merge(paths.map(p=>Q.tube(p,r))),mat,g)};

    /* the surface it stands on: only shadows, the page stays white */
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShadowMaterial({opacity:.20,depthWrite:false}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.01;ground.receiveShadow=true;ground.material.userData.keep=true;scene.add(ground);
    function contact(w,d,x,z,soft,r=0){                 // soft dark line where the object meets the table
      const n=256,W2=w+soft*2,D2=d+soft*2,[c,t]=canvasTex(n,n),k=c.getContext('2d');
      const im=k.createImageData(n,n);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const ax=Math.max(0,Math.abs((i+.5)/n-.5)*W2-w/2+r),az=Math.max(0,Math.abs((j+.5)/n-.5)*D2-d/2+r),e=Math.min(1,Math.max(0,Math.hypot(ax,az)-r)/soft);im.data[(j*n+i)*4+3]=255*.42*Math.pow(1-e,2.6)}
      k.putImageData(im,0,0);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(W2,D2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));
      m.material.userData.keep=true;m.rotation.x=-Math.PI/2;m.position.set(x,-.005,z);scene.add(m);return m}
    const boardContact=contact(D.board,D.board,0,0,3.2,D.cornerR);
    const phoneContact=contact(7.2,15.6,34,6,1.4);

    /* ---------- base: two MDF sheets, four walls, nine support blocks ---------- */
    const baseGrp=new THREE.Group();G.base.add(baseGrp);
    const CR=D.cornerR,HR=HALF-CR,BUV=.09;
    for(let i=0;i<D.baseSheets;i++){                  // raw MDF faces, painted edge
      const e=[HALF,CR,D.baseSheet*i,D.baseSheet*(i+1),i?0:D.bottomEdgeR,0];
      mesh(Q.boxUV(Q.slab(HALF,CR,e[2],e[3],i?.03:D.bottomEdgeR,.03,'caps'),BUV),M.mdf,baseGrp,'base sheet '+(i+1));mesh(Q.boxUV(Q.slab(...e,'sides'),BUV),M.paint,baseGrp)}
    const PORT={x:-4.2,y:1.32,w:1.4,h:.8},ROCK={x:-1.0,y:2.2,w:1.95,h:1.3},BTN={x:2.4,y:2.2,r:.62}; // ASSUMED positions, all in the front wall (PLAN: one wall)
    /* The walls meet square inside. The corners are rounded after gluing, so the arc runs over the end of each side wall. */
    {const sink=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>WT-.001)p.setY(i,WT-.01);return g};   // raw tops sit just below the painted rim
      const wall=(name,parts)=>{parts.forEach(p=>sink(p.rest));for(const [k,m] of[['out',M.paint],['rest',M.mdf]])mesh(Q.boxUV(Q.merge(parts.map(p=>p[k])),.055),m,baseGrp,k==='out'?name:undefined)};
      const O=Q.outline(HALF,CR),cutX=HR+Math.sqrt(CR*CR-(IN-HR)**2),up=(pts,skip)=>Q.upright(pts,HALF,CR,BT,WT,skip);
      const arc=(sx,sz,keep)=>{const p=O.filter(q=>Math.sign(q[0])===sx&&Math.sign(q[1])===sz&&keep(q)).map(q=>[q[0],q[1]]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])||Math.abs(a[1])-Math.abs(b[1]));return p};
      const long=q=>Math.abs(q[1])>IN+1e-4,side=q=>Math.abs(q[1])<IN-1e-4;
      const end=(sx,sz)=>[[sx*cutX,sz*IN],...arc(sx,sz,long)];            // from the inner line round to the outer face
      wall('wall back',[up([...end(1,-1),...end(-1,-1).reverse()])]);
      for(const sx of[-1,1])wall('wall '+(sx<0?'left':'right'),[up([[sx*IN,IN],[sx*IN,-IN],[sx*cutX,-IN],...arc(sx,-1,side).reverse(),...arc(sx,1,side),[sx*cutX,IN]])]);
      const s=Q.poly([[-HR,BT],[HR,BT],[HR,WT],[-HR,WT]]);
      s.holes.push(Q.rrect(PORT.w,PORT.h,.36,PORT.x,PORT.y,true),Q.rrect(ROCK.w,ROCK.h,.08,ROCK.x,ROCK.y,true));
      const h=new THREE.Path();h.absarc(BTN.x,BTN.y,BTN.r,0,Math.PI*2,false);s.holes.push(h);
      const mid=()=>Q.extrude(s,D.wallT,IN,0,14),atCut=(n,c)=>Math.abs(n[0])>.9&&Math.abs(c[0])>HR-.01,raw=(n,c)=>n[2]<-.5||Math.abs(n[1])>.9&&(c[1]>WT-.01||c[1]<BT+.01);
      wall('wall front',[{out:Q.pick(mid(),(n,c)=>!atCut(n,c)&&!raw(n,c)),rest:Q.pick(mid(),raw)},
        ...[-1,1].map(sx=>up([[sx*HR,IN],...end(sx,1)],(a,b)=>Math.abs(a[0]-sx*HR)<1e-4&&Math.abs(b[0]-sx*HR)<1e-4))])}
    {const v=r=>r.map(p=>new THREE.Vector2(p[0],p[1])),f=new THREE.Shape(v(Q.outline(HALF,CR)));f.holes.push(new THREE.Path(v(Q.outline(HALF,CR,.06))));
      const rim=new THREE.ShapeGeometry(f);rim.rotateX(-Math.PI/2);rim.translate(0,WT+.002,0);mesh(Q.boxUV(Q.merge([rim]),.09),M.seam,baseGrp)}   // paint just wraps over the top edge
    const gapH=D.wallH-D.divH;                        // PLAN: 3 cm walls and 2 cm dividers leave 1 cm under the dividers; the blocks that carry them are ASSUMED
    inst(Q.boxUV(Q.rbox(1,gapH,1,.03),.3),M.mdf,9,baseGrp,(o,i)=>o.position.set((i%3-1)*10,BT+gapH/2,((i/3|0)-1)*10),'support block');
    reg('base',baseGrp);

    /* ---------- electronics in the front bay ---------- */
    const FOAM=.3,PY=BT+FOAM,PT=PY+.16;               // boards sit on foam tape (PLAN has double-sided tape; 3 mm is ASSUMED)
    const pads=(list,g)=>list.forEach(([x,z,w,d])=>mesh(Q.rbox(w,FOAM,d,.03,x,BT+FOAM/2,z),M.foam,g,'foam pad'));
    const perf=new THREE.Group();G.base.add(perf);
    {const w=14.3,d=3.4,g=Q.rbox(w,.16,d,.015,10.75,PY+.08,20);const p=g.attributes.position,u=g.attributes.uv;
      for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.254,p.getZ(i)/.254);
      mesh(g,M.perf,perf,'perfboard');pads([[6.2,20,1.2,1.6],[15.6,20,1.2,1.6]],perf)}
    const esp=new THREE.Group();G.base.add(esp);      // DevKit v1, 30 pins, about 5.15 x 2.83 cm (ASSUMED typical size)
    {const x=8.9,z=20,y=PT+.25+.08,t=y+.08;
      const s=Q.rrect(5.15,2.83,.18);for(const a of[-1,1])for(const b of[-1,1]){const h=new THREE.Path();h.absarc(a*2.32,b*1.18,.15,0,Math.PI*2,false);s.holes.push(h)}
      const pcb=Q.extrude(s,.16,-.08,.012);pcb.rotateX(-Math.PI/2);pcb.translate(x,y,z);mesh(pcb,M.pcbBlack,esp,'ESP32 board');
      for(const b of[-1,1]){mesh(Q.rbox(3.81,.25,.25,.02,x,PT+.125,z+b*1.23),M.plastic,esp,'ESP32 header')}
      mesh(Q.merge(Array.from({length:30},(_,i)=>Q.rbox(.064,.10,.064,.012,x-1.78+(i%15)*.254,t+.04,z+(i<15?-1:1)*1.23))),M.gold,esp);
      mesh(Q.rbox(1.8,.08,2.55-.75,.01,x-1.35,t+.04,z),M.pcbBlack,esp,'ESP32 module board');
      mesh(Q.rbox(1.55,.24,1.6,.045,x-1.05,t+.08+.12,z),M.nickel,esp,'ESP32 shield');
      mesh(Q.merge([0,1,2,3,4].map(i=>Q.rbox(.42,.01,.05,.004,x-2.05,t+.085,z-.62+i*.31))),M.gold,esp);
      mesh(Q.rbox(.56,.26,.76,.05,x+2.35,t+.13,z),M.nickel,esp,'ESP32 USB');
      mesh(Q.rbox(.32,.14,.56,.03,x+2.50,t+.13,z),M.plastic,esp);
      mesh(Q.merge([Q.rbox(.5,.09,.5,.015,x+1.25,t+.045,z),Q.rbox(.62,.16,.35,.015,x+.35,t+.08,z+.62)]),M.chip,esp);
      for(const b of[-1,1]){mesh(Q.rbox(.36,.16,.30,.02,x+1.75,t+.08,z+b*.82),M.nickel,esp);mesh(Q.rod(.08,.08,.015,14,'y',x+1.75,t+.19,z+b*.82),M.plastic,esp)}
      mesh(Q.merge([[.1,-.6],[.1,-.42],[.1,-.24],[.75,-.62],[.75,.55],[1.85,.36],[1.85,-.36]].map(([a,b])=>Q.rbox(.16,.06,.08,.01,x+a,t+.03,z+b))),M.ceramic,esp)}
    reg('esp32',esp);
    /* quarter-watt resistor: dog-bone body with bands, leads bent down into the board */
    function resistor(x,z,along,bands,g){
      const r=new THREE.Group();r.position.set(x,PT+.13,z);if(along==='z')r.rotation.y=Math.PI/2;g.add(r);
      const b=Q.lathe([[0,-.32],[.08,-.32],[.115,-.29],[.12,-.22],[.10,-.15],[.10,.15],[.12,.22],[.115,.29],[.08,.32],[0,.32]],18);b.rotateZ(-Math.PI/2);
      mesh(b,M.resistor,r,'resistor');
      bands.forEach(([p,m,q])=>mesh(Q.rod(q||.104,.045,.004,18,'x',p,0,0),m,r));
      mesh(Q.tube([[-.52,-.13,0],[-.52,0,0],[.52,0,0],[.52,-.13,0]],.03,6,.08),M.lead,r);return r}
    const B5=(a,b,c,d,e)=>[[-.21,a,.123],[-.10,b],[0,c],[.10,d],[.21,e,.123]];
    const r330g=reg('r330',resistor(12.55,19.2,'x',B5(M.bandOrange,M.bandOrange,M.bandBlack,M.bandBlack,M.bandBrown),G.base));
    const pu=new THREE.Group();G.base.add(pu);
    for(let j=0;j<8;j++)resistor(4.95,18.72+j*.36,'x',B5(M.bandBrown,M.bandBlack,M.bandBlack,M.bandRed,M.bandBrown),pu);
    reg('pullups',pu);
    const sh=new THREE.Group();G.base.add(sh);        // 14-pin DIP, 19.5 x 6.4 mm
    {const x=14.5,z=19.3,y=PT+.05;
      mesh(Q.rbox(1.95,.33,.64,.035,x,y+.165,z),M.chip,sh,'level shifter');mesh(Q.rod(.07,.006,.002,14,'y',x-.82,y+.332,z+.18),M.plastic,sh);
      const pin=[];for(let i=0;i<7;i++)for(const s of[-1,1])pin.push(Q.rbox(.14,.03,.07,.008,x-.762+i*.254,y+.16,z+s*.35),Q.rbox(.14,.21,.03,.008,x-.762+i*.254,y+.055,z+s*.381));
      mesh(Q.merge(pin),M.lead,sh,'level shifter pins')}
    reg('shifter',sh);
    const capG=new THREE.Group();G.base.add(capG);    // 1000 uF 25 V can, 10 x 17 mm, lying down so it fits (ASSUMED)
    {const x=16.1,z=20.85,y=PT+.5;
      const b=Q.lathe([[0,-.85],[.42,-.85],[.49,-.83],[.5,-.78],[.5,-.68],[.465,-.63],[.465,-.60],[.5,-.55],[.5,.80],[.48,.84],[.44,.85],[.42,.835],[0,.835]],32);b.rotateZ(-Math.PI/2);b.translate(x,y,z);
      mesh(b,M.capSleeve,capG,'capacitor');
      mesh(Q.merge([Q.rod(.41,.01,.003,28,'x',x+.838,y,z)]),M.steel,capG);
      const st=new THREE.CylinderGeometry(.503,.503,1.30,8,1,true,-.35,.7);st.rotateZ(-Math.PI/2);st.translate(x+.12,y,z);const s=mesh(st,M.print,capG);s.castShadow=false;
      mesh(Q.merge([Q.tube([[x-.85,y+.0,z-.25],[x-1.05,y,z-.25],[x-1.05,PT,z-.25]],.035,6,.1),Q.tube([[x-.85,y,z+.25],[x-1.05,y,z+.25],[x-1.05,PT,z+.25]],.035,6,.1)]),M.lead,capG)}
    reg('cap',capG);

    const bat=new THREE.Group();G.base.add(bat);
    {const HX=[-17.9,-10],HZ=20.7,cy=BT+.15+.92;      // holders 7.7 x 2.1 cm (ASSUMED typical), cells 18.4 x 65 mm
      HX.forEach((x,i)=>{
        const u=Q.poly([[-1.05,0],[1.05,0],[1.05,1.05],[.96,1.05],[.93,.5],[.72,.15],[-.72,.15],[-.93,.5],[-.96,1.05],[-1.05,1.05]]);
        const t=Q.extrude(u,7.7,-3.85,.02);t.rotateY(Math.PI/2);t.translate(x,BT,HZ);
        mesh(Q.merge([t,...[-1,1].map(s=>Q.rbox(.22,1.75,2.1,.04,x+s*3.74,BT+.875,HZ))]),M.plastic,bat,'cell holder '+(i+1));
        const c=Q.lathe([[0,-3.25],[.80,-3.25],[.90,-3.22],[.92,-3.16],[.92,2.98],[.895,3.03],[.895,3.07],[.92,3.12],[.91,3.18],[.86,3.2],[.62,3.2],[0,3.2]],36);c.rotateZ(-Math.PI/2);c.translate(x,cy,HZ);
        mesh(c,M.cell,bat,'18650 cell '+(i+1));
        mesh(Q.merge([Q.rod(.40,.14,.03,24,'x',x+3.25,cy,HZ),Q.rod(.76,.012,.004,24,'x',x-3.252,cy,HZ)]),M.steel,bat);
        mesh(Q.merge([Q.rbox(.05,.9,.8,.012,x+3.59,cy,HZ),Q.tube([[x+3.57,cy,HZ],[x+3.33,cy,HZ]],.12,10)]),M.nickel,bat);
        const sp=[];for(let k=0;k<=40;k++){const a=k/40*Math.PI*6,r=.38-.12*k/40;sp.push([x-3.6+.33*k/40,cy+Math.cos(a)*r,HZ+Math.sin(a)*r])}
        mesh(Q.tube(sp,.035,5,.02),M.nickel,bat)});
      /* charge and boost module on foam, its USB-C port facing the opening in the front wall */
      const x=PORT.x,z=20.8;
      mesh(Q.rbox(2.4,.16,1.9,.015,x,PY+.08,z),M.pcbIn,bat,'IP5306 module');pads([[x,20.75,1.4,1.2]],bat);
      const u=Q.extrude((()=>{const s=Q.rrect(.9,.32,.155);s.holes.push(Q.rrect(.83,.25,.12,0,0,true));return s})(),.73,0,.008);u.translate(x,PT+.16,21.22);
      mesh(u,M.nickelIn,bat,'USB-C port');mesh(Q.rbox(.82,.24,.05,.01,x,PT+.16,21.30),M.plastic,bat);mesh(Q.rbox(.66,.07,.5,.012,x,PT+.16,21.56),M.plastic,bat);
      mesh(Q.rbox(.66,.30,.66,.05,x+.62,PT+.15,20.55),M.ferrite,bat);mesh(Q.rbox(.5,.15,.4,.015,x-.35,PT+.075,20.55),M.chip,bat);
      mesh(Q.merge([[-.95,20.9],[-.95,21.1],[.05,20.85],[.05,20.2],[.9,21.2]].map(([a,b])=>Q.rbox(.2,.09,.12,.012,x+a,PT+.045,b))),M.ceramic,bat);
      mesh(Q.merge([[-.9,20.05],[-.5,20.05],[.7,20.05],[1.0,20.05]].map(([a,b])=>Q.rod(.09,.03,.01,14,'y',x+a,PT+.015,b))),M.lead,bat);
      /* rocker switch snapped into the front wall */
      const R=ROCK,bz=Q.rrect(2.15,1.5,.1);bz.holes.push(Q.rrect(1.5,1.0,.05,0,0,true));
      const b=Q.extrude(bz,.2,HALF,.035);b.translate(R.x,R.y,0);mesh(b,M.plastic,bat,'rocker bezel');
      mesh(Q.rbox(1.9,1.25,1.35,.03,R.x,R.y,HALF-.10-.675),M.plastic,bat,'rocker body');
      const rk=mesh(Q.rbox(1.44,.94,.34,.07),M.plastic,bat);rk.position.set(R.x,R.y,HALF+.10);rk.rotation.y=.13;
      const i1=mesh(Q.rbox(.05,.42,.02,.005),M.print,rk);i1.position.set(-.45,0,.165);
      const o1=mesh(new THREE.TorusGeometry(.17,.025,8,24),M.print,rk);o1.position.set(.42,0,.165);
      mesh(Q.merge([-1,1].map(s=>Q.rbox(.08,.48,.7,.015,R.x+s*.4,R.y,21.1))),M.nickel,bat);
      const g0=G.base;
      const lead=(pts,m,n)=>reg('battery',wires(pts,m,bat,n,.065));
      const z0=19.49,yR=.95,yB=1.15;
      lead([[[HX[0]-3.6,yR,19.66],[HX[0]-3.6,yR,z0],[-4.70,yR,z0],[-4.70,1.32,z0],[-4.70,1.32,20.05],[-4.70,PT,20.05]],[[HX[1]-3.6,yR,19.66],[HX[1]-3.6,yR,z0],[HX[1]-3.2,yR,z0]],
        [[-3.5,PT,20.05],[-3.5,1.75,20.05],[-1.4,1.75,20.05],[-1.4,2.2,20.05],[-1.4,2.2,20.8]],[[-.6,2.2,20.8],[-.6,2.2,20.05],[-.6,1.66,20.05],[-.6,1.66,19.6],[3.85,1.66,19.6],[3.85,PT,19.6]]],M.wRed,'5 V and battery plus lead');
      lead([[[HX[0]+3.4,yB,19.66],[HX[0]+3.4,yB,z0],[-5.10,yB,z0],[-5.10,1.32,z0],[-5.10,1.32,20.05],[-5.10,PT,20.05]],[[HX[1]+3.4,yB,19.66],[HX[1]+3.4,yB,z0],[HX[1]+3.8,yB,z0]],
        [[-3.2,PT,20.05],[-3.2,1.5,20.05],[-3.2,1.5,19.3],[3.85,1.5,19.3],[3.85,PT,19.3]]],M.wBlack,'ground lead')}
    reg('battery',bat);
    const bz=new THREE.Group();G.base.add(bz);        // passive buzzer, 12 x 9.5 mm (ASSUMED typical size)
    {const x=19.5,z=20.5,b=Q.lathe([[0,0],[.57,0],[.6,.03],[.6,.86],[.56,.92],[.5,.95],[.13,.95],[.12,.94],[.12,.6],[0,.6]],36);b.translate(x,BT,z);
      mesh(b,M.plastic,bz,'buzzer');wires([[[x-.55,BT+.1,z-.2],[18.2,BT+.1,z-.2],[17.6,BT+.1,z-.2],[17.6,PY,z-.2]]],M.wRed,bz,'buzzer lead',.055);wires([[[x-.55,BT+.1,z+.2],[18.2,BT+.1,z+.2],[17.6,BT+.1,z+.2],[17.6,PY,z+.2]]],M.wBlack,bz,'buzzer ground',.055)}
    reg('buzzer',bz);
    const bt=new THREE.Group();G.base.add(bt);        // 12 mm tactile switch behind the wall, round cap through it
    {const {x,y}=BTN;mesh(Q.rbox(1.2,1.2,.4,.03,x,y,IN-.2),M.plastic,bt,'button switch');
      mesh(Q.rod(.35,.6,.02,24,'z',x,y,IN+.3),M.plastic,bt);
      const c=Q.lathe([[0,0],[.55,0],[.55,.52],[.52,.58],[.46,.60],[0,.565]],40);c.rotateX(Math.PI/2);c.translate(x,y,HALF-.42);mesh(c,M.cap,bt,'button cap');
      mesh(Q.merge([-1,1].map(s=>Q.rbox(.08,.05,.35,.01,x+s*.25,y-.35,IN-.55))),M.lead,bt);
      wires([[[x-.25,y-.35,IN-.7],[x-.25,y-.35,18.95],[3.85,y-.35,18.95],[3.85,PT,18.95]]],M.wBlack,bt,'button ground',.055);
      wires([[[x+.25,y-.35,IN-.7],[x+.25,y-.05,IN-1.0],[x+.25,y-.05,18.6],[3.85,y-.05,18.6],[3.85,PT,18.6]]],M.wGreen,bt,'button lead',.055)}
    reg('button',bt);

    /* ---------- LED layer ---------- */
    const order=[];for(let r=0;r<8;r++)for(let k=0;k<8;k++)order.push(r*8+(r%2===0?k:7-k));
    const flip=i=>(i>>3)%2?Math.PI:0;                 // data runs the other way on every second rank
    const LY=BT+.015;
    const sg=Q.rbox(D.ledPitch,.03,D.ledStripW,.006);{const p=sg.attributes.position;for(let i=0;i<p.count;i++)sg.attributes.uv.setXY(i,p.getX(i)/D.ledPitch+.5,.5-p.getZ(i)/D.ledStripW)}
    const at=dy=>(o,i)=>{o.position.set(sx(i&7),LY+dy,sz(i>>3));o.rotation.y=flip(i)};
    const stripPc=inst(sg,M.strip,64,G.led,at(0),'LED strip piece');
    const ledBody=inst(Q.merge([Q.extrude((()=>{const s=Q.rrect(.5,.5,.012),h=new THREE.Path();h.absarc(0,0,.19,0,Math.PI*2,false);s.holes.push(h);return s})(),.16,0,0,5).rotateX(-Math.PI/2)]),M.ledBody,64,G.led,at(.015),'LED');
    const ledMesh=inst(Q.rod(.19,.12,.01,16,'y',0,.075,0),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),64,G.led,at(.015),'LED lens');
    [stripPc,ledBody,ledMesh].forEach(m=>regI('led',m));
    const snakeG=new THREE.Group();G.led.add(snakeG);
    {const r=.055,y=BT+r+.03,e=D.ledPitch/2-.12,lane=[-.29,0,.29],mats=[M.wRed,M.wGreen,M.wBlack];
      [0,1,2].forEach(k=>{const P=[];
        for(let n=0;n<63;n++){const a=order[n],b=order[n+1],ra=a>>3,rb=b>>3,da=ra%2?-1:1,za=sz(ra)+lane[k]*da;
          if(ra===rb)P.push([[sx(a&7)+da*e,y,za],[sx(b&7)-da*e,y,za]]);
          else{const zb=sz(rb)-lane[k]*da,xo=sx(a&7)+da*(2.05+da*lane[k]*.8);P.push([[sx(a&7)+da*e,y,za],[xo,y,za],[xo,y,zb],[sx(b&7)+da*e,y,zb]])}}
        const z1=18.62+(2-k)*.2,xw=-19.55-(2-k)*.2,xs=3.9+k*.3,zs=sz(0)+lane[k];
        P.push([[xs,PY,z1],[xs,y,z1],[xw,y,z1],[xw,y,zs],[sx(0)-e,y,zs]]);                         // into a1
        if(k!==1){const q=k?1:0,zz=19.21+q*.14,xf=-21.35-q*.18,z8=sz(7)-lane[k],xq=3.9+(3+q)*.3;P.push([[xq,PY,zz],[xq,y,zz],[xf,y,zz],[xf,y,z8],[sx(0)-e,y,z8]])} // power into the far end, at a8
        wires(P,mats[k],snakeG,['LED 5 V','LED data','LED ground'][k],r)})}
    reg('snake',snakeG);

    /* ---------- switch layer: dividers carry the row and column wires, each switch and diode hangs between them ---------- */
    const RY=WT-.15,CY=WT-.40,DB=WT-D.divH,rowZ=r=>sz(r)-1.6,colX=f=>sx(f)-1.9;   // heights and offsets ASSUMED
    const divG=new THREE.Group();G.reed.add(divG);
    {const L=D.divL/2,mid=DB+D.divH/2,sl=(D.divT+.03)/2,BAY=18.1,BY=2.9;
      const lines=[-15,-10,-5,0,5,10,15];
      const top=(cuts)=>{const o=[];cuts.sort((a,b)=>b[0]-a[0]).forEach(([c,h,y])=>o.push([c+h,WT],[c+h,y],[c-h,y],[c-h,WT]));return o};
      /* along the files: slotted from the top, notched for the row wires, cut away underneath at the front for the electronics (ASSUMED) */
      const a=Q.poly([[-L,DB],[BAY,DB],[BAY,BY],[L,BY],[L,WT],...top([...lines.map(z=>[z,sl,mid]),...[0,1,2,3,4,5,6,7].map(r=>[rowZ(r),WR+.02,RY-WR])]),[-L,WT]]);
      const ga=Q.extrude(a,D.divT,-D.divT/2);ga.rotateY(-Math.PI/2);
      /* along the ranks: slotted from underneath, notched for the column wires */
      const under=[];lines.forEach(x=>under.push([x-sl,DB],[x-sl,mid],[x+sl,mid],[x+sl,DB]));
      const b=Q.poly([[-L,DB],...under,[L,DB],[L,WT],...top([0,1,2,3,4,5,6,7].map(f=>[colX(f),WR+.02,CY-WR])),[-L,WT]]);
      const gb=Q.extrude(b,D.divT,-D.divT/2);
      inst(Q.boxUV(ga,.12,'z'),M.mdf,D.divN,divG,(o,i)=>{o.position.x=lines[i]},'divider along files');
      inst(Q.boxUV(gb,.12),M.mdf,D.divN,divG,(o,i)=>{o.position.z=lines[i]},'divider along ranks')}
    reg('sheet',divG);
    const every=(o,i)=>o.position.set(sx(i&7),0,sz(i>>3));
    const cz=-.6,gx=-.75,dx=.92,gl=D.reedL/2,gr=D.reedD/2;
    const reedTube=inst((()=>{const g=Q.lathe([[0,-gl],[.05,-gl+.01],[.085,-gl+.05],[gr,-gl+.12],[gr,gl-.12],[.085,gl-.05],[.05,gl-.01],[0,gl]],12,{crease:60});g.rotateZ(-Math.PI/2);g.translate(gx,RY,cz);return g})(),M.glass,64,G.reed,every,'reed glass');
    reedTube.castShadow=false;reedTube.renderOrder=2;
    const reedLead=inst(Q.merge([Q.rbox(.72,.018,.09,.006,gx-.30,RY-.014,cz),Q.rbox(.72,.018,.09,.006,gx+.30,RY+.014,cz),
      Q.tube([[-1.9,CY+WR,cz],[-1.9,RY,cz],[gx-gl+.04,RY,cz]],.03,6,.1),Q.tube([[gx+gl-.04,RY,cz],[.40,RY,cz]],.03,6)]),M.lead,64,G.reed,every,'reed leads');
    const diode=inst(Q.rod(.095,.40,.035,14,'x',dx,RY,cz),M.diode,64,G.reed,every,'diode');
    const band=inst(Q.rod(.0975,.07,.003,14,'x',dx+.115,RY,cz),M.bandBlack,64,G.reed,every,'diode band');
    const dLead=inst(Q.merge([Q.tube([[.40,RY,cz],[dx-.18,RY,cz]],.026,6),Q.tube([[dx+.18,RY,cz],[1.6,RY,cz],[1.6,RY,-1.6+WR]],.026,6,.1),Q.rod(.05,.10,.02,10,'x',.40,RY,cz)]),M.lead,64,G.reed,every,'diode leads');
    regI('reed',reedTube);regI('reed',reedLead);regI('diode',diode);regI('diode',band);regI('diode',dLead);
    const matrixWires=new THREE.Group();G.reed.add(matrixWires);
    {const R=[],C=[],x1=17.5,x2=3.95,lane=[21.6,21.4,21.2,21.0,20.8,20.2,20.4,20.6];
      for(let r=0;r<8;r++){const xr=20.35+r*.17;R.push([[-19.7,RY,rowZ(r)],[xr,RY,rowZ(r)],[xr,RY,18.3]])}
      for(let f=0;f<8;f++)C.push([[colX(f),CY,-19.7],[colX(f),CY,20.05]]);
      wires(R,M.wBlue,matrixWires,'row wire');wires(C,M.wGrey,matrixWires,'column wire');
      reg('wires',matrixWires);
      /* the last stretch, from the grid down to the perfboard, belongs to the base layer */
      const R2=[],C2=[];
      for(let r=0;r<8;r++){const xr=20.35+r*.17,zr=18.62+r*.36;R2.push([[xr,RY,18.3],[xr,RY,zr],[xr,2.45,zr],[x1,2.45,zr],[x1,PT,zr]])}
      for(let f=0;f<8;f++){const z=lane[f];C2.push([[colX(f),CY,20.05],[colX(f),CY,z],[x2,CY,z],[x2,PT,z]])}
      const bw=new THREE.Group();G.base.add(bw);wires(R2,M.wBlue,bw,'row tail');wires(C2,M.wGrey,bw,'column tail');reg('wires',bw);
      G.tails=bw}
    const baseWires=G.tails;delete G.tails;

    /* ---------- top sheet, vinyl and light ---------- */
    const topG=new THREE.Group();G.top.add(topG);
    {const g=Q.slab(HALF-.012,CR-.012,WT,ST,.02,D.topEdgeR);mesh(Q.boxUV(g,.06),M.opal,topG,'acrylic sheet');
      const v=Q.rbox(D.field,D.vinylT,D.field,.004,0,ST+D.vinylT/2,0),p=v.attributes.position;
      for(let i=0;i<p.count;i++)v.attributes.uv.setXY(i,p.getX(i)/D.field+.5,.5-p.getZ(i)/D.field);
      /* matte black border and edge (PLAN: painted frame) */
      const i=D.field/2+.005,f=new THREE.Shape(Q.outline(HALF,CR,D.topEdgeR).map(p=>new THREE.Vector2(p[0],p[1])));
      f.holes.push(new THREE.Path([[-i,-i],[-i,i],[i,i],[i,-i]].map(p=>new THREE.Vector2(...p))));
      const flat=new THREE.ShapeGeometry(f);flat.rotateX(-Math.PI/2);flat.translate(0,VT,0);
      mesh(Q.boxUV(Q.merge([Q.slab(HALF,CR,WT,VT,.02,D.topEdgeR,'sides'),flat]),.09),M.paint,topG,'black border').castShadow=false;
      const m=mesh(v,M.vinylFor(LIGHT,DARK),topG,'vinyl');m.castShadow=false}
    reg('sheet',topG);
    const glow=new THREE.InstancedMesh(new THREE.PlaneGeometry(D.square,D.square),new THREE.MeshBasicMaterial({color:0xffffff,map:M.spread(),transparent:true,depthWrite:false,toneMapped:false}),64);
    glow.frustumCulled=false;glow.renderOrder=1;G.top.add(glow);
    /* a single test square of top sheet, only shown in build step 1 */
    const tileG=new THREE.Group();G.top.add(tileG);
    mesh(Q.boxUV(Q.rbox(5.6,D.sheetT,5.6,.03,sx(4),VT-D.sheetT/2,sz(3)),.1),M.opal,tileG);
    tileG.traverse(c=>{c.userData.part='sheet'});tileG.visible=false;

    /* ---------- phone (a plain modern phone, ASSUMED 7.2 x 15.6 x 0.8 cm) ---------- */
    const phG=new THREE.Group();G.phone.add(phG);
    const [pcv,ptex]=canvasTex(512,1024);ptex.anisotropy=M.strip.map.anisotropy;
    {const g=Q.extrude(Q.rrect(7.2,15.6,.95),.8,0,.12,10);g.rotateX(-Math.PI/2);g.translate(34,0,6);mesh(g,M.pcbBlack,phG,'phone');
      const s=new THREE.ShapeGeometry(Q.rrect(6.7,15.1,.72),10),p=s.attributes.position;for(let i=0;i<p.count;i++)s.attributes.uv.setXY(i,p.getX(i)/6.7+.5,p.getY(i)/15.1+.5);
      s.rotateX(-Math.PI/2);s.translate(34,.805,6);const m=new THREE.Mesh(s,new THREE.MeshBasicMaterial({map:ptex,toneMapped:false}));phG.add(m)}
    reg('phone',phG);

    /* ---------- pieces: one instanced mesh per kind and colour ---------- */
    const PG=makePieces(THREE,Q,small?36:48),PIM={};
    const pim=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.userData.part='piece';m.userData.sqs=[];G.pcs.add(m);return m};
    for(const t of'pnbrqk'){PIM[t.toUpperCase()]=pim(PG[t],M.white,t==='p'?8:10);PIM[t]=pim(PG[t],M.black,t==='p'?8:10)}
    const magIM=pim(Q.rod(MAG_R,MAG_H,.03,32,'y',0,MAG_Y,0),M.nickel,32);
    const feltW=pim(Q.rod(1.36,FELT,.02,36,'y',0,FELT/2,0),M.felt,32);
    let pieceAt={},magDrop=null;
    const PSC={p:.86,n:1,b:1,r:1,q:1.12,k:1.18};
    function layPieces(){
      const im=[...Object.values(PIM),magIM,feltW];im.forEach(m=>{m.count=0;m.userData.sqs=[]});
      const drop=magDrop!=null?magDrop:-V3.explode*1.5,fd=magDrop!=null?magDrop-.5:-V3.explode*2.2;
      const put=(m,i,x,y,z,s,ry)=>{const k=m.count++;dummy.position.set(x,y,z);dummy.rotation.set(0,ry||0,0);dummy.scale.set(s||1,1,s||1);dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix);m.userData.sqs[k]=i;dummy.scale.setScalar(1);dummy.rotation.set(0,0,0);return[m,k]};
      for(const k in pieceAt){const p=pieceAt[k],i=+k,x=sx(i&7),z=sz(i>>3),t=p.ch.toLowerCase();
        /* turned pieces get a random turn so their marks don't line up; knights and kings face along the board */
        const turn=t==='n'?(isW(p.ch)?Math.PI:0):t==='k'?0:(i*2.399)%6.283;
        p.ref=[put(PIM[p.ch],i,x,VT+p.up,z,1,turn),put(magIM,i,x,VT+p.up+drop,z),put(feltW,i,x,VT+p.up+fd,z,PSC[t])]}
      im.forEach(m=>{m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;m.boundingBox=null});redoShadows();
    }
    function placePieces(b,liftSq){pieceAt={};magDrop=null;b.forEach((ch,i)=>{if(ch)pieceAt[i]={ch,up:i===liftSq?2.4:0}});layPieces()}
    const setMagnets=layPieces;
    function defaultPieceSq(sq){if(pieceAt[sq])return sq;if(pieceAt[6])return 6;const k=Object.keys(pieceAt);return k.length?+k[0]:6}

    /* layer labels */
    const LABELS=[['pcs',5.5,'Pieces, each with a magnet underneath','Pieces, magnets'],['top',4,'Top sheet, printed squares','Top sheet'],['reed',2.7,'Reed switches, diodes, dividers','Switches, diodes'],['led',.9,'64 LEDs in snake order','LEDs'],['base',2.2,'Base: ESP32, battery, buzzer, button','Base, ESP32']];
    const labEls=LABELS.map(([,,t])=>{const d=document.createElement('div');d.className='v3lab';d.textContent=t;wrap.appendChild(d);return d});
    const tmp=new THREE.Vector3();
    function placeLabels(W,H){
      const show=V3.explode>0.3&&!V3.sel&&V3.bm<0;
      LABELS.forEach(([k,y,long,short],i)=>{
        const el=labEls[i];
        if(!show){el.style.display='none';return}
        const lt=narrow.matches?short:long;if(el.textContent!==lt)el.textContent=lt;
        tmp.set(-HALF,OFF[k]*V3.explode+y,-HALF).project(camera);
        if(tmp.z>1){el.style.display='none';return}
        el.style.display='';
        const lw=el.offsetWidth;
        let x=(tmp.x*.5+.5)*W-lw-8,yy=(-tmp.y*.5+.5)*H;
        /* keep labels in the free part of the canvas, clear of the control panels */
        const lst=wrap.querySelector('.v3plist'),tl=wrap.querySelector('.v3-tl');
        const minX=lst.hidden?4:tl.offsetLeft+tl.offsetWidth+8;
        const topY=ovTop.offsetTop+ovTop.offsetHeight+18,botY=ovBot.offsetTop-18;
        const pad=labelPad();if(pad)x=Math.min(x,Math.max(6,W*.025)+pad-lw-6);
        x=Math.max(minX,Math.min(W-4-lw,x));yy=Math.max(topY,Math.min(botY,yy));
        el.style.transform=`translate(${Math.round(x)}px,${Math.round(yy)}px) translateY(-50%)`;
      });
    }

    /* lights and phone screen */
    const COL={go:new THREE.Color(0x1d4ed8),bad:new THREE.Color(0xe4002b),act:new THREE.Color(0xd99400),off:new THREE.Color(0xd9c98a)};
    let lights=Array(64).fill(''),blinkOn=true,flashCol=null,timers=[];
    const lit=new THREE.Color(),DARKSQ=new THREE.Color(.94,.94,.94);
    function paint(){
      for(let i=0;i<64;i++){
        let l=lights[i];
        if(l==='blink')l=blinkOn?'bad':'';
        if(flashCol)l=flashCol==='none'?'':flashCol;
        ledMesh.setColorAt(i,l?COL[l]:COL.off);
        dummy.rotation.set(-Math.PI/2,0,0);dummy.position.set(sx(i&7),VT+.006,sz(i>>3));dummy.scale.setScalar(l?1:0.0001);dummy.updateMatrix();
        lit.copy(l?COL[l]:COL.off);if(((i>>3)+(i&7))%2===0)lit.multiply(DARKSQ);   // the darker print lets less light through
        glow.setMatrixAt(i,dummy.matrix);glow.setColorAt(i,lit);
        dummy.scale.setScalar(1);dummy.rotation.set(0,0,0);
      }
      ledMesh.instanceColor.needsUpdate=true;glow.instanceMatrix.needsUpdate=true;glow.instanceColor.needsUpdate=true;
      req();
    }
    function drawPhone(md){
      const c=pcv.getContext('2d');c.setTransform(2,0,0,2,0,0);c.fillStyle='#ffffff';c.fillRect(0,0,256,512);
      c.fillStyle='#16191D';c.font='800 25px Archivo, sans-serif';c.fillText('Smart chess board',16,50);
      c.fillStyle='#565D66';c.font='500 19px Archivo, sans-serif';c.fillText('Connected over Bluetooth',16,80);
      c.fillStyle='#16191D';c.fillRect(16,100,224,3);
      c.font='800 30px Archivo, sans-serif';c.fillText(md.phone[0],16,145);
      c.fillStyle=md.red?'#fde8ec':'#e8eefd';c.fillRect(16,165,224,90);
      c.fillStyle=md.red?'#e4002b':'#1d4ed8';c.fillRect(28,180,18,18);
      c.fillStyle='#16191D';c.font='700 22px Archivo, sans-serif';c.fillText(md.phone[1],56,197);
      c.font='500 20px Archivo, sans-serif';c.fillText(md.phone[2],56,232);
      c.fillStyle='#DFE3E8';c.fillRect(16,280,224,2);
      c.fillStyle='#16191D';c.font='700 20px Archivo, sans-serif';c.fillText('Moves',16,312);
      c.strokeStyle='#16191D';c.lineWidth=3;
      [['New game',16],['Undo',136]].forEach(([t,x])=>{c.strokeRect(x,430,104,50);c.font='600 19px Archivo, sans-serif';c.fillText(t,x+12,462)});
      ptex.needsUpdate=true;
    }

    /* selection: fade, highlight, fly */
    const hl=new THREE.Group();scene.add(hl);
    const HL_EDGE=new THREE.LineBasicMaterial({color:0x1d4ed8});HL_EDGE.userData.keep=true;
    const COB=new THREE.Color(0x1d4ed8);
    let faded=false;
    /* see-through parts shouldn't throw solid shadows */
    function shadowsOn(on){scene.traverse(o=>{if(!o.isMesh)return;if(o.userData.cs===undefined)o.userData.cs=o.castShadow;o.castShadow=on&&o.userData.cs});redoShadows()}
    function setFade(onOff){
      if(faded===onOff)return;faded=onOff;shadowsOn(!onOff);boardContact.visible=phoneContact.visible=!onOff;
      scene.traverse(o=>{
        if(!o.material)return;
        [].concat(o.material).forEach(mt=>{
          if(mt.userData.keep)return;
          if(!mt.userData.o)mt.userData.o={t:mt.transparent,op:mt.opacity,dw:mt.depthWrite};
          if(onOff){mt.transparent=true;mt.opacity=Math.min(mt.userData.o.op,.055);mt.depthWrite=false}
          else{mt.transparent=mt.userData.o.t;mt.opacity=mt.userData.o.op;mt.depthWrite=mt.userData.o.dw}
          mt.needsUpdate=true;
        });
      });
    }
    function hlMat(orig){
      const m=orig.clone();m.userData={keep:true};m.transparent=false;m.opacity=1;m.depthWrite=true;
      if(m.emissive){m.emissive=COB.clone();m.emissiveIntensity=.10}else if(m.color){m.color=m.color.clone().lerp(COB,.3)}
      return m;
    }
    function addHL(src,matrix){
      if(src.isInstancedMesh){const im=new THREE.InstancedMesh(src.geometry,hlMat(src.material),src.count);im.instanceMatrix=src.instanceMatrix;im.frustumCulled=false;im.matrixAutoUpdate=false;im.matrix.copy(matrix);hl.add(im);return}
      if(src.isLine||src.isLineSegments){const L=new (src.isLineSegments?THREE.LineSegments:THREE.Line)(src.geometry,HL_EDGE);L.matrixAutoUpdate=false;L.matrix.copy(matrix);hl.add(L);return}
      if(src.isMesh){
        const m=new THREE.Mesh(src.geometry,hlMat(src.material));m.matrixAutoUpdate=false;m.matrix.copy(matrix);hl.add(m);
        if(!src.children.some(c=>c.isLineSegments)){const e=new THREE.LineSegments(new THREE.EdgesGeometry(src.geometry,35),HL_EDGE);e.matrixAutoUpdate=false;e.matrix.copy(matrix);hl.add(e)}
      }
    }
    function buildHL(){
      while(hl.children.length){const c=hl.children.pop();if(c.material&&c.material!==HL_EDGE)c.material.dispose()}
      if(!V3.sel)return;
      scene.updateMatrixWorld(true);
      const r=REG[V3.sel];
      if(V3.sel==='piece'){const g=pieceAt[V3.sq],m=new THREE.Matrix4();if(g)g.ref.forEach(([im,k])=>{im.getMatrixAt(k,m);m.premultiply(im.matrixWorld);const s=new THREE.Mesh(im.geometry,im.material);addHL(s,m.clone())})}
      else r.objs.forEach(o=>o.traverse(c=>{if(c.isLineSegments&&c.parent&&c.parent.isMesh&&!c.parent.isInstancedMesh){addHL(c,c.matrixWorld);return}addHL(c,c.matrixWorld)}));
      const m4=new THREE.Matrix4();
      r.inst.forEach(im=>{im.getMatrixAt(V3.sq,m4);m4.premultiply(im.matrixWorld);
        const m=new THREE.Mesh(im.geometry,hlMat(im.material));
        if(im===ledMesh){const cc=new THREE.Color();im.getColorAt(V3.sq,cc);m.material.color=cc.lerp(COB,.2)}
        m.matrixAutoUpdate=false;m.matrix.copy(m4);hl.add(m);
        const e=new THREE.LineSegments(new THREE.EdgesGeometry(im.geometry,35),HL_EDGE);e.matrixAutoUpdate=false;e.matrix.copy(m4);hl.add(e);
      });
      hl.updateMatrixWorld(true);
    }
    let fly=0,flyingHome=false;
    function flyTo(pos,tgt,instant,home){
      cancelAnimationFrame(fly);flyingHome=false;
      if(instant||RM){camera.position.copy(pos);controls.target.copy(tgt);controls.update();req();return}
      const p0=camera.position.clone(),t0=controls.target.clone(),start=performance.now(),D=750;
      const st=now=>{const k=Math.min(1,(now-start)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
        if(home)[pos,tgt]=homeView();
        camera.position.lerpVectors(p0,pos,e);controls.target.lerpVectors(t0,tgt,e);controls.update();req();if(k<1)fly=requestAnimationFrame(st);else flyingHome=false};
      flyingHome=!!home;
      fly=requestAnimationFrame(st);
    }
    /* pull the camera back far enough for the whole board to fit the free part of the canvas */
    /* fit the camera so a set of points fills the free part of the canvas (between the control panels) */
    const HOME_DIR=HOME_POS.clone().sub(HOME_TGT).normalize(),PORT_DIR=V(10,62,74).normalize();
    const portrait=()=>W>0&&H>0&&W/H<.85;
    const homeDir=()=>portrait()?PORT_DIR:HOME_DIR;
    const fc=new THREE.PerspectiveCamera(),fv=new THREE.Vector3();
    function fitPts(pts,tgt0,dir,padL){
      if(!W||!H){const t=tgt0.clone();return[t.clone().add(dir.clone().multiplyScalar(HOME_POS.distanceTo(HOME_TGT))),t]}
      fc.copy(camera);
      const top=ovTop.offsetTop+ovTop.offsetHeight+8,bot=ovBot.offsetTop-8,side=Math.max(6,W*.025);
      let R={l:side+(padL||0),r:W-side,t:top,b:bot};
      if(R.b-R.t<H*.42){const m=(R.t+R.b)/2;R.t=Math.max(0,m-H*.21);R.b=Math.min(H,m+H*.21)}
      const tg=tgt0.clone();
      const place=m=>{fc.position.copy(tg).addScaledVector(dir,m);fc.lookAt(tg);fc.updateMatrixWorld(true)};
      const bounds=m=>{place(m);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
        for(const p of pts){fv.copy(p).project(fc);if(fv.z>1||fv.z<-1)return null;const x=(fv.x+1)/2*W,y=(1-fv.y)/2*H;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
        return{x0,x1,y0,y1}};
      const fits=m=>{const b=bounds(m);return!!b&&b.x0>=R.l&&b.x1<=R.r&&b.y0>=R.t&&b.y1<=R.b};
      let d=60;
      for(let it=0;it<4;it++){
        let lo=2,hi=controls.maxDistance;
        for(let k=0;k<22;k++){const m=(lo+hi)/2;if(fits(m))hi=m;else lo=m}
        d=hi;
        const b=bounds(d);if(!b)break;
        const dx=(R.l+R.r)/2-(b.x0+b.x1)/2,dy=(R.t+R.b)/2-(b.y0+b.y1)/2;
        if(Math.abs(dx)<1.5&&Math.abs(dy)<1.5)break;
        const fh=fc.view&&fc.view.enabled?fc.view.fullHeight:H,wpp=2*d*Math.tan(camera.fov*Math.PI/360)/fh;
        const right=new THREE.Vector3().setFromMatrixColumn(fc.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(fc.matrixWorld,1);
        tg.addScaledVector(right,-dx*wpp).addScaledVector(up,dy*wpp);
      }
      d=Math.max(controls.minDistance,Math.min(controls.maxDistance,d));
      return[tg.clone().addScaledVector(dir,d),tg];
    }
    function boardPts(){
      const e=V3.explode,pts=[];
      for(const x of[-HALF,HALF])for(const z of[-HALF,HALF])pts.push(V(x,0,z),V(x,ST+OFF.top*e,z));
      for(const x of[-19,19])for(const z of[-19,19])pts.push(V(x,VT+OFF.pcs*e+(z<0?7.7:6),z));
      if(!portrait())for(const x of[30.4,37.6])for(const z of[-1.8,13.8])pts.push(V(x,0,z),V(x,.9,z));
      return pts;
    }
    const labelPad=()=>V3.explode>0.3&&!V3.sel&&V3.bm<0?(narrow.matches?118:250):0;
    function homeView(){return fitPts(boardPts(),HOME_TGT.clone().add(V(0,17*V3.explode,0)),homeDir(),labelPad())}
    let moved=false;controls.addEventListener('start',()=>{moved=true;flyingHome=false;cancelAnimationFrame(fly)});
    function focus(id,sq,instant){
      buildHL();
      setFade(!!id);
      if(!id){moved=false;const[p,t]=homeView();flyTo(p,t,instant,true);return}
      const bb=new THREE.Box3().setFromObject(hl);
      if(bb.isEmpty()){req();return}
      const c=bb.getCenter(new THREE.Vector3()),size=bb.getSize(new THREE.Vector3()).length();
      const dist=Math.max(6,Math.min(110,size*1.6+5))*LENS;
      const dir=camera.position.clone().sub(controls.target).normalize();
      dir.y=Math.max(dir.y,.55);dir.normalize();
      flyTo(c.clone().add(dir.multiplyScalar(dist)),c,instant);
    }

    /* picking */
    const ray=new THREE.Raycaster();ray.params.Line.threshold=0.35;
    const ndc=new THREE.Vector2();let down=null;
    const cv=renderer.domElement;
    cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()}});
    cv.addEventListener('pointerup',e=>{
      if(!down)return;const d=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;
      if(d>8||dt>700)return;
      const rc=cv.getBoundingClientRect();ndc.set(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);
      ray.setFromCamera(ndc,camera);
      const hits=ray.intersectObjects([G.pcs,G.top,G.reed,G.led,G.base,G.phone],true);
      for(const h of hits){
        let o=h.object,id=o.userData.part;
        if(!id)continue;
        let vis=true;for(let q=o;q;q=q.parent)if(!q.visible){vis=false;break}
        if(!vis||(h.instanceId!=null&&o.userData.hiddenInst&&o.userData.hiddenInst.has(h.instanceId)))continue;
        let sq=null;
        if(id==='piece'&&h.instanceId!=null)sq=o.userData.sqs[h.instanceId];
        else if(h.instanceId!=null&&REG[id].inst.includes(o))sq=h.instanceId;
        window.__v3select(id,sq);return;
      }
    });

    function setMode(k){
      timers.forEach(id=>clearInterval(id));timers=[];flashCol=null;blinkOn=true;
      const md=V3MODES[k];
      let b=parse(md.fen==='start'?SCENES.start.fen:SCENES[md.fen].fen).b;
      if(k==='illegal'){b=parse(SCENES.start.fen).b;b[22]=b[6];b[6]=''}
      placePieces(b,md.lift!=null?md.lift:-1);
      if(faded){faded=false;setFade(true)}
      lights=Array(64).fill('');
      (md.go||[]).forEach(i=>lights[i]='go');(md.bad||[]).forEach(i=>lights[i]='bad');(md.blink||[]).forEach(i=>lights[i]='blink');
      drawPhone(md);
      if(md.blink&&!RM)timers.push(setInterval(()=>{blinkOn=!blinkOn;paint()},500));
      if(md.flash&&!RM){let n=0;flashCol='bad';const id=setInterval(()=>{n++;flashCol=n>=6?null:(n%2?'none':'bad');if(n>=6)clearInterval(id);paint()},300);timers.push(id)}
      paint();
      if(V3.sel==='piece'){V3.sq=defaultPieceSq(V3.sq);window.__v3sync()}
      if(V3.sel)buildHL();
    }
    function setExplode(e){
      G.led.position.y=OFF.led*e;G.reed.position.y=OFF.reed*e;G.top.position.y=OFF.top*e;G.pcs.position.y=OFF.pcs*e;ground.material.opacity=.20-.12*Math.min(1,e*1.5);redoShadows();
      setMagnets();
      if(V3.bm>=0){req();return}
      if(!V3.sel){if(flyingHome){}else if(!moved){const[p,t]=homeView();camera.position.copy(p);controls.target.copy(t);controls.update()}else{const ty=3+15*e,d=ty-controls.target.y;controls.target.y+=d;camera.position.y+=d;controls.update()}}
      else buildHL();
      req();
    }
    function resetView(){moved=false;if(V3.sel){focus(V3.sel,V3.sq);return}const[p,t]=homeView();flyTo(p,t,false,true)}

    let queued=false,dirty=false,W=0,H=0;
    /* draw on demand, and only while the 3D tab is on screen */
    function req(){if(!V3.active){dirty=true;return}if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(!V3.active){dirty=true;return}renderer.render(scene,camera);placeLabels(W,H)})}
    const ovTop=wrap.querySelector('.v3-tr'),ovBot=wrap.querySelector('.v3-bl');
    let offD=0;
    function measure(){
      const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return false;
      /* move the centre of the picture up into the space the control panels leave free */
      const t=ovTop.offsetTop+ovTop.offsetHeight,b=h-ovBot.offsetTop;
      const d=Math.max(-h*.3,Math.min(h*.45,Math.round(b-t)));
      if(w!==W||h!==H||d!==offD){
        W=w;H=h;offD=d;renderer.setSize(W,H,false);camera.aspect=W/(H+Math.abs(d));
        if(d>0)camera.setViewOffset(W,H+d,0,d,W,H);else if(d<0)camera.setViewOffset(W,H-d,0,0,W,H);else camera.clearViewOffset();
        camera.updateProjectionMatrix();
      }
      return true}
    function setActive(on){V3.active=on;controls.enabled=on;const w0=W,h0=H;if(on&&measure()){dirty=false;if(w0!==W||h0!==H)refit();req()}}
    function refit(){if(moved&&!V3.sel)return;if(V3.bm>=0)bmFrame(true);else if(V3.sel)focus(V3.sel,V3.sq,true);else{const[p,t]=homeView();flyTo(p,t,true)}}
    controls.addEventListener('change',req);
    {const ro=new ResizeObserver(()=>{const w0=W,h0=H,d0=offD;if(!measure())return;const ch=w0!==W||h0!==H||d0!==offD;if(ch&&V3.bm>=0&&!moved)bmFrame(true);else if(ch&&!V3.sel&&!moved&&V3.bm<0){const[p,t]=homeView();flyTo(p,t,true)}req()});ro.observe(wrap);ro.observe(ovBot);ro.observe(ovTop)}
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawPhone(V3MODES[V3.mode]);req()});

    /* build mode: show the parts up to one build step */
    const PAST_M=new THREE.MeshStandardMaterial({color:0xb4b4b4,roughness:1,transparent:true,opacity:.12,depthWrite:false});
    const PAST_L=new THREE.LineBasicMaterial({color:0x9a9a9a,transparent:true,opacity:.3,depthWrite:false});
    const BO={reed:[reedTube,reedLead],diode:[diode,band,dLead],led:[stripPc,ledBody,ledMesh],snake:[snakeG],mwires:[matrixWires],bwires:[baseWires],
      base:[baseGrp],perf:[perf],dividers:[divG],esp32:[esp],shifter:[sh],r330:[r330g],cap:[capG],pullups:[pu],battery:[bat],sheet:[topG,glow],tile:[tileG],pcs:[G.pcs],
      buzzer:[bz],button:[bt],phone:[phG]};
    const R1=[0,1,2,3,4,5,6,7];
    const BITEMS=[
      [{k:'reed',sq:[28]},{k:'tile',only:1},{k:'pcs',only:1}],
      [{k:'reed',sq:R1},{k:'diode',sq:R1},{k:'led',sq:R1},{k:'pcs',only:1}],
      [{k:'base'},{k:'dividers'},{k:'reed'},{k:'diode'},{k:'mwires'}],
      [{k:'led'},{k:'snake'}],
      [{k:'perf'},{k:'esp32'},{k:'shifter'},{k:'r330'},{k:'cap'},{k:'pullups'},{k:'battery'},{k:'bwires'}],
      [{k:'sheet'}],
      [{k:'pcs'}],
      [{k:'button'},{k:'buzzer'}],
      [{k:'phone'}]
    ];
    const BPCS=[{28:'P'},{4:'P'},0,0,0,0,1,1,1],BLIT=[[],[4],[],[],[],[],[],[],[]],BEXP=[.5,0,0,0,0,0,0,0,0],BALL=[0,0,0,0,0,0,0,0,1];
    const ROOTS=[G.base,G.led,G.reed,G.top,G.pcs,G.phone];
    const instSave=new Map([reedTube,reedLead,diode,band,dLead,stripPc,ledBody,ledMesh].map(im=>[im,im.instanceMatrix.array.slice()]));
    function restoreInst(){instSave.forEach((a,im)=>{im.instanceMatrix.array.set(a);im.instanceMatrix.needsUpdate=true;im.boundingSphere=null;im.userData.hiddenInst=null})}
    const bmHL=new THREE.Group();scene.add(bmHL);
    const EC=new Map(),edgesOf=g=>{let e=EC.get(g);if(!e){e=new THREE.EdgesGeometry(g,35);EC.set(g,e)}return e};
    function clearBM(){while(bmHL.children.length){const c=bmHL.children.pop();if(c.userData.own)c.geometry.dispose()}}
    function clearHL(){while(hl.children.length){const c=hl.children.pop();if(c.material&&c.material!==HL_EDGE)c.material.dispose()}}
    const ZERO=new THREE.Matrix4().makeScale(0,0,0);
    let bmOn=false,bmBox=new THREE.Box3();
    function bmApply(n){
      clearBM();restoreInst();
      timers.forEach(id=>clearInterval(id));timers=[];flashCol=null;blinkOn=true;
      const pp=BPCS[n];let b=Array(64).fill('');
      if(pp===1)b=parse(SCENES.start.fen).b;else if(pp)for(const k in pp)b[k]=pp[k];
      placePieces(b,-1);
      V3.explode=BEXP[n];setExplode(V3.explode);
      magDrop=n===0?-2.0:null;layPieces();
      lights=Array(64).fill('');BLIT[n].forEach(i=>lights[i]='go');paint();
      ROOTS.forEach(g=>g.traverse(o=>{if(!o.material)return;if(o.userData.m0===undefined)o.userData.m0=o.material;o.material=o.userData.m0;if(o.userData.cs===undefined)o.userData.cs=o.castShadow;o.castShadow=false;o.visible=false}));
      tileG.visible=true;
      const st={};
      for(let i=0;i<=n;i++)BITEMS[i].forEach(it=>{if(it.only&&i!==n)return;st[it.k]={cur:i===n,sq:it.sq||null}});
      scene.updateMatrixWorld(true);
      const cur=new THREE.Box3(),all=new THREE.Box3(),bb=new THREE.Box3(),m4=new THREE.Matrix4(),v=new THREE.Vector3();
      for(const k in st){
        const isCur=st[k].cur,sq=st[k].sq;
        BO[k].forEach(root=>root.traverse(o=>{
          if(!o.material)return;
          o.visible=true;o.castShadow=isCur&&o.userData.cs;
          if(o===glow){if(!isCur)o.material=PAST_M;return}
          if(o.isInstancedMesh){
            if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
            const idx=sq||[...Array(o.count).keys()],ib=new THREE.Box3();
            const e=isCur?edgesOf(o.geometry).attributes.position:null,arr=[];
            idx.forEach(i=>{o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);ib.copy(o.geometry.boundingBox).applyMatrix4(m4);all.union(ib);if(isCur){cur.union(ib);for(let j=0;j<e.count;j++){v.fromBufferAttribute(e,j).applyMatrix4(m4);arr.push(v.x,v.y,v.z)}}});
            if(isCur&&arr.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));const L=new THREE.LineSegments(g,HL_EDGE);L.userData.own=true;bmHL.add(L)}
            if(sq){const keep=new Set(sq),hid=new Set();for(let i=0;i<o.count;i++)if(!keep.has(i)){o.setMatrixAt(i,ZERO);hid.add(i)}o.instanceMatrix.needsUpdate=true;o.boundingSphere=null;o.userData.hiddenInst=hid}
            if(!isCur)o.material=PAST_M;
            return;
          }
          if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
          bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);all.union(bb);if(isCur)cur.union(bb);
          if(o.isLine){o.material=isCur?HL_EDGE:PAST_L;return}
          if(!isCur){o.material=PAST_M;return}
          if(!o.children.some(c=>c.isLineSegments)){const L=new THREE.LineSegments(edgesOf(o.geometry),HL_EDGE);L.matrixAutoUpdate=false;L.matrix.copy(o.matrixWorld);bmHL.add(L)}
        }));
      }
      phoneContact.visible=!!(st.phone&&st.phone.cur);boardContact.visible=!!(st.base&&st.base.cur)||!!(st.sheet&&st.sheet.cur);
      redoShadows();bmHL.updateMatrixWorld(true);
      bmBox=(BALL[n]||cur.isEmpty()?all:cur).clone();
      const c=bmBox.getCenter(new THREE.Vector3()),sz3=bmBox.getSize(new THREE.Vector3());
      ['x','y','z'].forEach(a=>{if(sz3[a]<10){bmBox.min[a]=c[a]-5;bmBox.max[a]=c[a]+5}});
      req();
    }
    function bmFrame(instant){
      if(bmBox.isEmpty())return;                       // nothing laid out yet, build() will frame it
      measure();moved=false;
      const pts=[];for(const x of[bmBox.min.x,bmBox.max.x])for(const y of[bmBox.min.y,bmBox.max.y])for(const z of[bmBox.min.z,bmBox.max.z])pts.push(V(x,y,z));
      const[p,t]=fitPts(pts,bmBox.getCenter(new THREE.Vector3()),homeDir(),0);
      flyTo(p,t,instant);
    }
    function build(n){
      if(n>=0){
        if(!bmOn){bmOn=true;setFade(false);clearHL()}
        bmApply(n);bmFrame(false);return;
      }
      if(!bmOn)return;
      bmOn=false;clearBM();restoreInst();
      ROOTS.forEach(g=>g.traverse(o=>{if(!o.material)return;if(o.userData.m0!==undefined)o.material=o.userData.m0;if(o.userData.cs!==undefined)o.castShadow=o.userData.cs;o.visible=true}));
      redoShadows();
      tileG.visible=false;phoneContact.visible=boardContact.visible=true;
      setMode(V3.mode);moved=false;setExplode(V3.explode);focus(V3.sel,V3.sq,false);
    }
    function resetBuildView(){if(bmOn){bmFrame(false);return true}return false}

    redoShadows();
    return{setExplode,setMode,resetView:()=>{if(!resetBuildView())resetView()},focus,defaultPieceSq,setActive,build,
      inspect:()=>({THREE,scene,renderer,camera,controls,CHECK,WIRES,G,render:()=>renderer.render(scene,camera)})};
}
