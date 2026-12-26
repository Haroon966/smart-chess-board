/* Staunton pieces. Heights and base widths in cm; the 7.7 king comes from the listed set, the rest are Staunton proportions. */
import {KNIGHT,BISHOP} from './sculpted-heads.js';
export const PIECE={ // total height, base radius
  k:[7.7,1.65],q:[6.7,1.58],b:[5.7,1.42],n:[5.0,1.42],r:[4.5,1.42],p:[4.0,1.26]};
export const FELT=.08,MAG_R=.5,MAG_H=.3,MAG_Y=FELT+MAG_H/2; // plan: disc about 10 x 3 mm
export function makePieces(THREE,G,seg=48){
  const bez=(a,b,c,d,n=9)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
  const arc=(cr,cy,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[Math.max(0,cr+r*Math.cos(t)),cy+r*Math.sin(t)]});
  /* foot: pocket for the magnet, lip, rounded moulding, small step */
  const foot=R=>[[0,.40],[MAG_R+.03,.40],[MAG_R+.03,FELT],[R-.05,FELT],[R-.015,FELT+.015],[R,FELT+.05],[R,.27],[R-.015,.30],[R-.05,.32],
    ...bez([R-.05,.32],[R+.02,.52],[R-.12,.70],[R-.30,.72],8),[R-.31,.74],[R-.31,.80],[R-.33,.82]];
  /* collar ring: thin disc with rounded rim */
  const ring=(ri,ro,y,h)=>[[ri,y],[ro-h*.6,y+h*.12],...arc(ro-h*.5,y+h*.5,h*.5,-70,70,6),[ro-h*.6,y+h*.88],[ri,y+h]];
  const geo={};
  {const R=PIECE.p[1];geo.p=G.lathe([...foot(R),...bez([R-.33,.82],[.62,.98],[.42,1.55],[.39,2.38],12),...ring(.42,.80,2.42,.17),[.44,2.63],[.42,2.70],
    ...arc(0,3.36,.64,-46,90,14)],seg)}
  {const R=PIECE.r[1];const body=G.lathe([...foot(R),...bez([R-.33,.82],[.92,1.0],[.76,1.7],[.76,2.95],12),...ring(.78,1.0,3.0,.15),[.80,3.18],
    ...bez([.80,3.18],[.84,3.36],[1.0,3.40],[1.08,3.52],6),[1.10,3.56],[1.10,4.02],[.74,4.02],[.74,3.92],[0,3.92]],seg);
    const m=[];for(let i=0;i<6;i++){const a=i*Math.PI/3,h=.40,s=new THREE.Shape();s.absarc(0,0,1.10,a-h,a+h,false);s.absarc(0,0,.74,a+h,a-h,true);
      const g=G.extrude(s,.50,0,.025,6);g.rotateX(-Math.PI/2);g.translate(0,4.0,0);m.push(g)}
    geo.r=G.merge([body,...m])}
  {const R=PIECE.b[1];geo.b=G.merge([G.lathe([...foot(R),...bez([R-.33,.82],[.70,1.05],[.46,1.9],[.41,3.24],13),...ring(.44,.90,3.28,.16),[.46,3.50],...ring(.46,.68,3.56,.12),
      [.44,3.74],[.44,3.86],[.52,3.94],[0,3.96]],seg),G.unpack(BISHOP,0,3.92,0),G.lathe(arc(0,5.555,.145,-90,90,8),20)])}
  {const R=PIECE.q[1];geo.q=G.merge([G.lathe([...foot(R),...bez([R-.33,.82],[.80,1.1],[.50,2.2],[.45,4.02],14),...ring(.48,1.02,4.06,.18),[.50,4.30],...ring(.50,.76,4.36,.13),
      [.50,4.55],...bez([.50,4.55],[.54,5.1],[.74,5.55],[.92,5.86],10).map(p=>[...p,Math.max(0,(p[1]-5.5)/.36)]),[.955,5.92,1],[.955,5.96,1],[.92,5.985,1],[.80,5.95,.9],[.74,5.84,.2],
      ...bez([.74,5.84],[.62,6.10],[.36,6.26],[.17,6.30],7)],Math.max(seg,72),{waves:9,depth:.17}),G.lathe(arc(0,6.50,.20,-80,90,9),24)])}
  {const R=PIECE.k[1];
    const h=.95,w=.42,c=.105,s=G.poly([[-c*1.9,0],[c*1.9,0],[c,.36],[w,.24],[w,.62],[c,.52],[c*1.7,h],[-c*1.7,h],[-c,.52],[-w,.62],[-w,.24],[-c,.36]]);
    const cross=G.extrude(s,.26,-.13,.035);cross.translate(0,6.75,0);
    geo.k=G.merge([G.lathe([...foot(R),...bez([R-.33,.82],[.86,1.15],[.54,2.4],[.49,4.46],14),...ring(.52,1.10,4.50,.20),[.54,4.76],...ring(.54,.82,4.82,.14),
      [.54,5.02],...bez([.54,5.02],[.58,5.6],[.76,6.0],[.95,6.26],9),[.98,6.31],[.98,6.36],[.94,6.39],[.86,6.39],...bez([.86,6.39],[.66,6.58],[.42,6.64],[.26,6.68],7),[.25,6.72],[.21,6.76],[0,6.77]],seg),cross])}
  {const R=PIECE.n[1];geo.n=G.merge([G.lathe([...foot(R),[1.09,.82],[1.09,.86],...bez([1.09,.86],[1.08,.95],[1.02,.99],[.90,1.0],5),[0,1.0]],seg),G.unpack(KNIGHT)])}
  return geo;
}
