/* ---------- where I'm from ---------- */
// Day and night follow the real sun.
const EARTH=(()=>{const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),o=new Uint8Array(256*128);let i=0;for(const v of b(MAP.rle)){o.fill(v>>4,i,i+(v&15)+1);i+=(v&15)+1}
 const L=new Uint8Array(256*128),c=b(MAP.cities),dv=new DataView(c.buffer);for(let k=0;k+5<=c.length;k+=5){const la=dv.getInt16(k,true)/100,lo=dv.getInt16(k+2,true)/100;if(c[k+4]>95)L[Math.min(127,Math.floor((90-la)*128/180))*256+Math.floor((lo+180)*256/360)%256]=c[k+4]}return{o,L}})();
const RAMP=MAP.ramps.map(r=>r.map(h=>parseInt(h.slice(1),16))),BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),rad=Math.PI/180;
const vec=(la,lo)=>[Math.cos(la*rad)*Math.cos(lo*rad),Math.cos(la*rad)*Math.sin(lo*rad),Math.sin(la*rad)],ll=v=>[Math.asin(v[2]/Math.hypot(...v))/rad,Math.atan2(v[1],v[0])/rad];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],slerp=(a,b,u)=>{const w=Math.acos(Math.min(1,dot(a,b)));if(w<1e-4)return a;const s=Math.sin(w),p=Math.sin((1-u)*w)/s,q=Math.sin(u*w)/s;return a.map((v,i)=>v*p+b[i]*q)};
const MARK={delhi:["..cccccccc..",".cccccccccc.","cccccccccccc",".cBccccccBc.",".cccBBBBccc.",".ccBddddBcc.",".ccBddddBcc.",".ccBddddBcc.",".ccBddddBcc.",".ccBddddBcc.","cccBddddBccc"],
mumbai:[".B........B.","BBB..BB..BBB","AAA.AAAA.AAA","AAAAAAAAAAAA","AcAAcAAcAAcA","AAABBBBBBAAA","AAABddddBAAA","AcABddddBAcA","AAABddddBAAA","AAABddddBAAA"],
boston:null,ny:[".....K.....",".....K.....","....GGG....","....GYG....","...GGGGG...","...GYGYG...","...GGGGG...","...GYGYG...","...GGGGG...",".GGGYGYGGG.",".GYGGGGGYG.",".GGGYGYGGG.",".GYGGGGGYG.",".GGGYGYGGG."],
sf:["...R......R...","...R......R...","..RR......RR..","..R.R....R.R..","..RRR....RRR..",".RR..R..R..RR.",".RR...RR...RR.","R.R........R.R","RRRRRRRRRRRRRR","..R........R..","..R........R..","bbbbbbbbbbbbbb"],
home:null};
PAL.d="#4a2f2a";
const pinArt={};for(const k in MARK)pinArt[k]=MARK[k]?sprite(MARK[k]):art(k==="boston"?"food/lobster":"ui/home");
const STOPS=[["delhi",28.61,77.21],["mumbai",19.08,72.88],["boston",42.36,-71.06],["ny",40.71,-74.01],["sf",37.77,-122.42],["home",40.71,-74.01]].map(s=>({k:s[0],v:vec(s[1],s[2])}));
const FLY=STOPS.map((s,i)=>i?Math.round(16+20*Math.acos(dot(STOPS[i-1].v,s.v))):26),DWELL=26;
const START=[];let TOTAL=0;STOPS.forEach((s,i)=>{START[i]=TOTAL;TOTAL+=FLY[i]+DWELL+(i===5?26:0)});
const zoomOf=i=>i===3?2.5:i===1?1.7:1.12;
const stopEls=[...document.querySelectorAll("#stops button")];stopEls.forEach((b,i)=>{const c=b.querySelector("canvas"),a=pinArt[STOPS[i].k];c.width=a.width;c.height=a.height;c.style.width=a.width*2+"px";c.style.height=a.height*2+"px";c.getContext("2d").drawImage(a,0,0)});
let gbuf,gimg,cur=-1;const SUNV=()=>{const d=new Date(),n=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5;return vec(-23.44*Math.cos(2*Math.PI*(n+10)/365),(12-d.getUTCHours()-d.getUTCMinutes()/60)*15)};
const globe=stage($("globe"),118,(g,t,W)=>{const H=118,T=t%TOTAL;let i=STOPS.length-1;while(START[i]>T)i--;
 const into=T-START[i],u=Math.min(1,into/FLY[i]),e=u*u*(3-2*u),from=STOPS[(i+5)%6].v,to=STOPS[i].v,here=slerp(from,to,e),land=u>=1;
 const z0=zoomOf((i+5)%6),z1=zoomOf(i),z=z0+(z1-z0)*e-(i===3||i===1?0:Math.sin(u*Math.PI)*.12),r=46*z;
 const[cla,clo]=ll(here),ca=Math.max(-55,Math.min(55,cla*.72)),F=vec(ca,clo),E=[-Math.sin(clo*rad),Math.cos(clo*rad),0],N=[F[1]*E[2]-F[2]*E[1],F[2]*E[0]-F[0]*E[2],F[0]*E[1]-F[1]*E[0]],cx=Math.floor(W/2),cy=62+Math.max(0,(z-1.12)*6);
 if(!gbuf||gbuf.width!==W){gbuf=document.createElement("canvas");gbuf.width=W;gbuf.height=H;gimg=gbuf.getContext("2d").createImageData(W,H)}
 const D32=new Uint32Array(gimg.data.buffer),sun=SUNV();D32.fill(0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=(x-cx+.5)/r,Y=(cy-y-.5)/r,q=X*X+Y*Y;if(q>1)continue;const Z=Math.sqrt(1-q),a=F[0]*Z+E[0]*X+N[0]*Y,b=F[1]*Z+E[1]*X+N[1]*Y,c=F[2]*Z+E[2]*X+N[2]*Y;
  const mx=Math.floor((Math.atan2(b,a)/rad+180)*256/360)&255,my=Math.min(127,Math.floor((90-Math.asin(c)/rad)*128/180)),k=my*256+mx,s=a*sun[0]+b*sun[1]+c*sun[2],th=BAY[(y&3)*4+(x&3)];
  let sh=1+Math.max(0,Math.min(3,Math.floor((s+.12)*5+th)));if(Z<.3&&sh>1)sh--;let col=RAMP[EARTH.o[k]][sh];if(sh===1&&EARTH.L[k])col=EARTH.L[k]>150?0xffeab0:0xf4ad4c;
  D32[y*W+x]=0xff000000|(col&255)<<16|(col&0xff00)|col>>16}
 bands(g,W,["#080b1e","#0b1029","#0f1634"],40);for(let j=0;j<W/4;j++)if((t+j*7)%50>4)px(g,rnd(j+40)*W,rnd(j+500)*H,1,1,j%5?"#7f8bc4":"#fff");
 for(let a=0;a<360;a+=.6){const X=cx+Math.cos(a*rad)*(r+1.5),Y=cy+Math.sin(a*rad)*(r+1.5);if(Y>-2&&Y<H+2)px(g,X,Y,2,2,"#3f6fc4")}
 gbuf.getContext("2d").putImageData(gimg,0,0);g.drawImage(gbuf,0,0);
 const P=(v,h=0)=>{const m=1+h,Z=dot(v,F);return[cx+dot(v,E)*r*m,cy-dot(v,N)*r*m,Z]};
 const arc=(a,b,upto,live)=>{const w=Math.acos(Math.min(1,dot(a,b))),n=Math.max(4,Math.round(w*r));for(let k=0;k<=n*upto;k++){if(!live&&k%3===2)continue;const v=slerp(a,b,k/n),[X,Y,Z]=P(v,Math.sin(k/n*Math.PI)*w*.07);if(Z>0)px(g,X,Y,live?2:1,live?2:1,live?"#ffd257":"#fff3b0")}return w};
 for(let k=1;k<i;k++)arc(STOPS[k-1].v,STOPS[k].v,1,false);
 if(i)arc(from,to,e,true);
 for(let k=0;k<=i;k++){if(k===i&&!land)break;const[X,Y,Z]=P(STOPS[k].v);if(Z>0){px(g,X-1,Y-1,4,4,"#2b1a12");px(g,X,Y,2,2,"#ff5a4f")}}
 if(!land&&i){const w=Math.acos(Math.min(1,dot(from,to))),p=P(here,Math.sin(e*Math.PI)*w*.07),q=P(slerp(from,to,Math.min(1,e+.04)),Math.sin(Math.min(1,e+.04)*Math.PI)*w*.07),L=q[0]<p[0];blit(g,PLANE,p[0]-PLANE.width/2,p[1]-PLANE.height/2-1,L)}
 if(land){const[X,Y]=P(to),a=pinArt[STOPS[i].k],up=Math.min(1,(into-FLY[i]+1)/4),h=Math.round(a.height*up),by=Math.round(Y)-4+(into-FLY[i]===5?-1:0);g.save();g.beginPath();g.rect(0,by-a.height-4,W,a.height+4);g.clip();blit(g,a,X-a.width/2+1,by-h);g.restore()}
 if(i!==cur){cur=i;stopEls.forEach((b,k)=>{b.toggleAttribute("aria-current",k===i);b.classList.toggle("been",k<i)})}
},{still:START[5]+FLY[5]+12});
stopEls.forEach((b,i)=>b.onclick=()=>{globe.t=reduced?START[i]+FLY[i]+12:START[i];globe.paint()});
if(!reduced)globe.t=FLY[0];globe.paint();
