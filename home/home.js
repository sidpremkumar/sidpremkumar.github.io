/* The homepage's own code. px.js has the drawing kit; page.js writes the HTML this runs on. */
const nice=(d,o={month:"short",day:"numeric"})=>new Date(d+"T12:00:00Z").toLocaleDateString("en-US",{timeZone:"UTC",...o}),num=n=>n.toLocaleString("en-US");
const WEEKS=[];ACT.days.forEach((c,i)=>{if(i%7===0)WEEKS.push({n:0,d:[]});const w=WEEKS[WEEKS.length-1];w.n+=c;w.d.push({c,d:new Date(Date.parse(ACT.start)+i*864e5).toISOString().slice(0,10)})});
const rnd=i=>{const v=Math.sin(i*91.7+5.1)*43758.5;return v-Math.floor(v)};
icons();

/* ---------- app tiles ---------- */
const bands=(g,W,cols,h)=>cols.forEach((c,i)=>px(g,0,i*h,W,h,c));
stage($("a-old"),58,(g,t,W)=>{ // pour, stir, rate
 const c=t%90,m=Math.floor(W/2);px(g,0,0,W,58,"#3a1f1a");for(let x=0;x<W;x+=12)px(g,x,0,1,42,"#321915");
 px(g,0,15,W,2,"#6e3d24");px(g,0,17,W,1,"#2b1a12");for(let i=0;i*9<W;i++){const h=8+(i*5)%4,b=["#4f7d5a","#b5652a","#7a2f3a","#c9a24a"][i%4];px(g,i*9+3,15-h,5,h,b);px(g,i*9+4,13-h,3,2,b);px(g,i*9+4,19-h,3,2,"#f4e9cf")}
 px(g,0,46,W,12,"#8a4f2a");px(g,0,46,W,1,"#c47a42");px(g,0,45,W,1,"#2b1a12");
 const x=m-11,y=26,f=c<8?0:Math.min(12,Math.floor((c-8)/2.2));
 px(g,x-1,y,24,20,"#2b1a12");px(g,x,y,22,19,"#cfe3ea");px(g,x+1,y,20,17,"#e6f2f5");
 if(f){px(g,x+1,y+17-f,20,f,"#d9822b");px(g,x+1,y+17-f,20,1,"#ffc061")}
 const iy=y+17-Math.max(10,Math.min(f+3,14))+(c>40&&t%8<4?1:0);px(g,x+5,iy,10,10,"#2b1a12");px(g,x+6,iy+1,8,8,"#fff");px(g,x+6,iy+6,8,3,f>5?"#ffd9a0":"#d5e9f2");
 if(c>=8&&c<36){px(g,m+4,y-12,2,29-f,"#e8983a");px(g,m+3,y-17,4,6,"#2b1a12");px(g,m+4,y-24,14,9,"#2b1a12");px(g,m+5,y-23,12,7,"#7a3d1c");px(g,m+8,y-22,6,5,"#f4e9cf")}
 if(c>=40){px(g,x+16,y-4,3,9,"#2b1a12");px(g,x+17,y-3,1,7,"#ff9a3a");px(g,x+18,y-4,3,3,"#ff9a3a")}
 const st=c<46?0:Math.min(5,Math.floor((c-46)/5)+1);for(let i=0;i<5;i++){const X=m-19+i*8,l=i<st?"#ffd257":"#5a3223";px(g,X+2,49,1,1,l);px(g,X,50,5,1,l);px(g,X+1,51,3,1,l);px(g,X+1,52,1,1,l);px(g,X+3,52,1,1,l)}
},{still:80});
stage($("a-naval"),58,(g,t,W)=>{ // conjugate to fire
 const c=t%70,v=["HABLO","COMES","VIVE","FUIMOS"][Math.floor(t/70)%4],bob=t%16<8?0:1,sx=W-40,sy=27+bob;bands(g,W,["#f9c37b","#f7a565","#ee8663"],11);px(g,W/2-8,20,16,13,"#ffe7a8");px(g,W/2-6,18,12,2,"#ffe7a8");
 px(g,0,33,W,25,"#2f6fa3");
 const hit=c>=40&&c<56;px(g,sx,sy+4,34,8,"#2b1a12");px(g,sx+1,sy+5,32,4,"#8b95a8");px(g,sx+3,sy+9,28,2,"#a8463b");px(g,sx+8,sy-3,16,8,"#2b1a12");px(g,sx+9,sy-2,14,6,"#b8c0cf");px(g,sx+13,sy-9,5,7,"#2b1a12");px(g,sx+14,sy-8,3,6,"#d8453a");for(let i=0;i<3;i++)px(g,sx+11+i*4,sy,2,2,"#ffd257");px(g,sx-4,sy+2,8,2,"#2b1a12");
 for(let i=0;i<14;i++)px(g,(i*23+(i%2?t:-t)*.4+W*50)%W,38+(i*7)%18,4+i%4,1,i%2?"#5a9ccb":"#255b88");
 if(c<26){const n=Math.min(v.length,Math.floor(c/3)+1);const bw=v.length*4+5;px(g,4,4,bw+2,13,"#2b1a12");px(g,5,5,bw,11,"#fff8e6");tiny(g,v.slice(0,n),8,8,"#2b1a12")}
 if(c>=24&&c<40){const u=(c-24)/16,X=6+u*(sx+8),Y=44-Math.sin(u*Math.PI)*34-u*14;px(g,X-1,Y-1,5,5,"#2b1a12");px(g,X,Y,3,3,"#ffd257")}
 if(hit){const r=Math.min(9,(c-39)*2),X=sx+16,Y=sy;for(let a=0;a<10;a++)px(g,X+Math.cos(a*.63)*r,Y+Math.sin(a*.63)*r,3,3,a%2?"#ff7040":"#ffd257");px(g,X-3,Y-3,8,8,"#fff3b0");tiny(g,"!",X,Y-14,"#a8271d")}
},{still:22});

/* ---------- a year of commits ---------- */
// Lifted a little from GitHub's colors so they read as lit windows at night.
const GLOW={TypeScript:"#4a9bff",Swift:"#ff7040","Objective-C":"#b48cff",Python:"#ffd257",Shell:"#8be06a",Rust:"#d99a6c",C:"#e4e8f4",Go:"#4fe0e0",Other:"#8a90b8"};
const LANGS=ACT.languages.map(l=>({...l,c:GLOW[l.name]||l.color})),SHARE=LANGS.reduce((n,l)=>n+l.pct,0);
const langAt=u=>{let a=0;for(let i=0;i<LANGS.length;i++)if((a+=LANGS[i].pct/SHARE)>u)return i;return LANGS.length-1};
let pick=-1,lang=-1,cityT=reduced?999:-1;
const top1=WEEKS.reduce((a,b)=>b.n>a.n?b:a),NW=WEEKS.length,GROUND=80,RAIL=112;
const plan=W=>{const bw=Math.max(3,Math.floor((W-4)/NW));return{bw,x0:Math.floor((W-NW*bw)/2)}};
const cars=W=>{let x=3;const room=W-3-24;return LANGS.map((l,i)=>i).reverse().map(i=>{const w=Math.max(3,Math.round(room*LANGS[i].pct/SHARE)),c={i,x,w:w-1};x+=w;return c})};
const city=stage($("city"),118,(g,t,W)=>{const{bw,x0}=plan(W),G=GROUND,age=cityT<0?0:reduced?999:t-cityT;
 bands(g,W,["#0c1230","#121a40","#1a2351","#242f66","#33407c"],17);
 for(let i=0;i<W/6;i++)if((t+i*11)%70>5)px(g,rnd(i)*W,rnd(i+200)*46,1,1,i%4?"#8e9ad0":"#fff6d0");
 blit(g,art("pix/moon"),Math.floor(W*.3),6);
 const plane=(t*1.2)%(W+260)-20;px(g,plane,14,7,2,"#c9d1ea");px(g,plane+2,12,2,6,"#c9d1ea");px(g,plane-1,12,2,2,"#c9d1ea");if(t%10<5)px(g,plane+3,17,1,1,"#ff5a4f");
 WEEKS.forEach((w,i)=>{const full=8+Math.round(56*Math.sqrt(w.n/top1.n)),u=Math.max(0,Math.min(1,(age-i*.45)/9)),h=Math.round(full*(1-(1-u)**3)),x=x0+i*bw,sel=pick===i;if(!h)return;
  px(g,x,G-h-1,bw,h+1,"#070a1c");px(g,x+1,G-h,bw-1,h,sel?"#6a78c8":["#29325f","#303463","#262f58"][i%3]);px(g,x+1,G-h,bw-1,1,sel?"#fff3b0":"#6f7bbb");
  // Each floor is one day: more commits, more lights on. Colors are dealt out by the year's language split.
  for(let f=0,y=G-3;y>G-h+1;f++,y-=3){const c=w.d[f%w.d.length].c;if(!c)continue;const lit=Math.min(.95,.35+c/90);
   for(let k=bw<5?1:2;k<bw-(bw<5?0:1);k+=2){const s=i*77+f*13+k;if(rnd(s+Math.floor((t+i*17)/90)*.37)>lit)continue;const L=langAt(rnd(s*1.7+9));px(g,x+k,y,1,1,lang<0||L===lang?LANGS[L].c:"#3d4678")}}
  if(w===top1&&u===1){px(g,x+(bw>>1),G-h-8,1,7,"#8f9bd6");if(t%14<7)px(g,x+(bw>>1),G-h-9,1,1,"#ff5a4f");
   const b=(age-40)%60;if(age>40&&b<18&&!reduced)for(let k=0;k<3;k++){const cx=x+(k-1)*17+(bw>>1),cy=Math.max(5,G-h-10)+k%2*6,q=b-k*4;if(q>0&&q<10)for(let a=0;a<10;a++)px(g,cx+Math.cos(a*.628)*q*1.1,cy+Math.sin(a*.628)*q*1.1+q*q*.05,1,1,LANGS[(a+k)%LANGS.length].c)}}
  if(i===NW-1&&u===1){const y=G-h,l=3+Math.round(2*Math.sin(t/9)),cx=x-10+Math.round(4+4*Math.sin(t/18));px(g,x+1,y-12,1,12,"#ffd257");px(g,x-12,y-12,16,1,"#ffd257");px(g,cx,y-11,1,l,"#cdd3e2");px(g,cx-1,y-11+l,3,2,"#d8453a")}});
 px(g,0,G,W,38,"#151b3d");px(g,0,G,W,1,"#070a1c");
 let lastX=-99;WEEKS.forEach((w,i)=>{const x=x0+i*bw;if(new Date(w.d[0].d).getUTCDate()<=7&&x+11<W&&x-lastX>15)lastX=x,tiny(g,nice(w.d[0].d,{month:"short"}),x+1,G+4,"#a9b4e6")});
 // The commit train: every car is a language, as long as its share of the year.
 for(let x=0;x<W;x+=6)px(g,x,RAIL+2,3,2,"#4a3a3a");px(g,0,RAIL,W,1,"#8b95a8");
 const v=Math.max(0,1-age/34),off=-Math.round(W*1.05*v*v),bump=(k)=>v>0&&(t+k)%4<2?1:0,Y=RAIL-15;
 for(const c of cars(W)){const l=LANGS[c.i],x=c.x+off,y=Y+bump(c.i)-(lang===c.i?2:0),dim=lang>=0&&lang!==c.i;px(g,x,y,c.w,13,"#070a1c");if(c.w>2)px(g,x+1,y+1,c.w-2,11,dim?"#3d4678":l.c);
  if(c.w>6){px(g,x+1,y+10,c.w-2,2,"rgba(7,10,28,.28)");for(let k=x+2;k<x+c.w-3;k+=Math.max(5,c.w-7)){px(g,k,RAIL-3,3,3,"#070a1c");px(g,k+1,RAIL-2,1,1,"#8b95a8")}}
  const n=l.name.toUpperCase();if(n.length*4+3<c.w)tiny(g,n,x+Math.floor((c.w-n.length*4+1)/2),y+4,dim?"#8f9bd6":"#070a1c")}
 const ex=W-23+off,ey=Y+bump(1);px(g,ex,ey-3,9,16,"#070a1c");px(g,ex+1,ey-2,7,14,"#d8453a");px(g,ex+2,ey,5,4,"#ffe9a8");px(g,ex+9,ey+3,11,10,"#070a1c");px(g,ex+9,ey+4,10,8,"#a8271d");px(g,ex+14,ey-2,4,6,"#070a1c");px(g,ex+13,ey-3,6,2,"#070a1c");px(g,ex+18,ey+6,2,2,"#ffd257");
 for(const k of [1,8,14]){px(g,ex+k,RAIL-4,4,4,"#070a1c");px(g,ex+k+1,RAIL-3,2,2,"#8b95a8")}
 if(!reduced)for(let i=0;i<3;i++){const q=(t+i*7)%21;px(g,ex+14-q*.5-v*q,ey-4-q*.45,2+(q>9),2+(q>9),q>14?"#4a5384":"#8f9bd6")}
},{still:80});
if(!reduced)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){cityT=city.t;o.disconnect()}},{threshold:.35}).observe($("city"));
const told=()=>{const w=WEEKS[pick],l=LANGS[lang];$("wk").textContent=w?`Week of ${nice(w.d[0].d)}: ${num(w.n)} contributions`:l?`${l.name}: ${l.pct}% of the year, about ${num(Math.round(ACT.total*l.pct/1000)*10)}`:"One building per week. Point at one, or at the train."};
const show=(w,l)=>{if(w===pick&&l===lang)return;pick=w;lang=l;langBtns.forEach((b,i)=>b.setAttribute("aria-pressed",i===l));told();city.paint()};
const langBtns=[...document.querySelectorAll("#langs button")];let held=-1;
langBtns.forEach((b,i)=>{b.querySelector("i").style.background=LANGS[i].c;b.onclick=()=>{held=held===i?-1:i;show(-1,held)};b.onpointerenter=e=>{if(e.pointerType==="mouse")show(-1,i)};b.onpointerleave=e=>{if(e.pointerType==="mouse")show(-1,held)}});
$("city").onpointermove=$("city").onpointerdown=e=>{const r=$("city").getBoundingClientRect(),x=(e.clientX-r.left-3)/city.k,y=(e.clientY-r.top-3)/city.k,{bw,x0}=plan(city.W);
 if(y>GROUND+13){const c=cars(city.W).find(c=>x>=c.x&&x<=c.x+c.w);show(-1,c?c.i:held)}else{const i=Math.floor((x-x0)/bw);show(i>=0&&i<NW?i:-1,held)}};
$("city").onpointerleave=e=>{if(e.pointerType==="mouse")show(-1,held)};
$("city").onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();show(Math.max(0,Math.min(NW-1,pick<0?(d<0?NW-1:0):pick+d)),held)}};told();

/* ---------- work line ---------- */
stage($("train"),24,(g,t,W)=>{const n=document.querySelectorAll(".stop").length,X=i=>Math.round((i+.5)*W/n),red=getComputedStyle(document.documentElement).getPropertyValue("--red");px(g,X(0),16,X(n-1)-X(0),4,red);
 for(let i=0;i<n;i++){px(g,X(i)-4,14,9,8,"#2b1a12");px(g,X(i)-3,13,7,10,"#2b1a12");px(g,X(i)-3,15,7,6,"#fff8e6");px(g,X(i)-2,14,5,8,"#fff8e6");if(i===n-1)px(g,X(i)-1,16,3,4,t%10<5?red:"#fff8e6")}
 const leg=30,stop=14,cyc=(leg+stop)*(n-1)+30,c=t%cyc,i=Math.min(n-1,Math.floor(c/(leg+stop))),u=i===n-1?0:Math.max(0,(c%(leg+stop)-stop)/leg),e=u*u*(3-2*u),x=X(i)+(i<n-1?(X(i+1)-X(i))*e:0)-15;
 px(g,x,2,30,10,"#2b1a12");px(g,x+1,3,28,8,"#cdd3e2");px(g,x+1,8,28,2,red);for(let k=0;k<5;k++)px(g,x+3+k*5,4,3,3,"#33435e");px(g,x+28,5,1,2,"#ffd257");px(g,x+4,12,4,1,"#2b1a12");px(g,x+22,12,4,1,"#2b1a12")
},{still:9999});

/* ---------- good night ---------- */
stage($("end"),46,(g,t,W)=>{bands(g,W,["#141a3c","#1b2250","#252c63","#323876"],10);for(let i=0;i<W/7;i++)if((t+i*9)%60>5)px(g,rnd(i+9)*W,rnd(i+300)*26,1,1,"#cfd6ff");
 for(let x=0;x<W;x++){const h=Math.round(4+3*Math.sin(x/13)+1.5*Math.sin(x/5+2));px(g,x,36-h,1,h,"#1f4a4a")}px(g,0,36,W,10,"#2f6b52");for(let x=2;x<W;x+=7)px(g,x+x%3,38+x%5,2,1,"#47875f");
 const b=art("pix/bed_asleep"),x=Math.floor(W/2)-30;blit(g,b,x,44-b.height);blit(g,sleepDog,x+42,44-sleepDog.height+(t%20<10?0:0));
 for(let i=0;i<3;i++){const s=(Math.floor(t/4)+i*4)%12,X=x+13+Math.floor(s/2),Y=44-b.height-s;if(s<10){px(g,X,Y,4,1,"#fff");px(g,X+2,Y+1,1,1,"#fff");px(g,X+1,Y+2,1,1,"#fff");px(g,X,Y+3,4,1,"#fff")}}
});
/* ---------- accordions ---------- */
// One number per accordion, p, runs 0 (shut) to 1 (open) and everything follows it: height, items,
// the pixel effect and the dog. So a second click at any moment just turns it around.
const clamp=v=>Math.max(0,Math.min(1,v)),outCubic=u=>1-(1-u)**3;
const FX={
 // red theater curtains, for the films
 curtain(g,W,H,p){const half=Math.ceil(W/2),w=Math.round(half*(1-p*p*(3-2*p)));if(!w)return;const pleat=3+Math.round(5*w/half);
  for(const side of [0,1])for(let x=0;x<w;x++){const X=side?W-1-x:x,k=x%pleat/pleat,sway=Math.round(Math.sin(x/9+p*14)*1.5);px(g,X,0,1,H-2+sway,k<.2?"#7d1a16":k<.55?"#b8322a":k<.75?"#d8453a":"#a02720");px(g,X,H-5+sway,1,2,"#ffd257")}
  px(g,w-1,0,1,H,"#2b1a12");px(g,W-w,0,1,H,"#2b1a12");
  const v=Math.round(9*(1-p));for(let x=0;x<W;x++){const s=Math.round(3*Math.sin(x%16/16*Math.PI));px(g,x,0,1,Math.max(0,v+s-2),x%16<2?"#7d1a16":"#c93a2c");if(v>2)px(g,x,v+s-2,1,1,"#ffd257")}},
 // blocks that pop away in a wave, for the toolbox
 blocks(g,W,H,p){const S=8,C=["#8a4f2a","#a8623a","#96572f","#b06a3e"];for(let y=0;y<H;y+=S)for(let x=0;x<W;x+=S){const n=x/S+y/S*57,u=clamp((p*1.7-(x/W)*.55-rnd(n)*.15)*2.2-y/H*.3);if(u>=1)continue;const s=Math.max(1,Math.round(S*(1-u))),o=(S-s)>>1;px(g,x+o,y+o,s,s,"#2b1a12");if(s>2){px(g,x+o,y+o,s-1,s-1,C[Math.floor(rnd(n+7)*4)]);px(g,x+o,y+o,s-1,1,"#c98a5d")}}}
};
const folds=new Map();
document.querySelectorAll("details").forEach(d=>{const box=d.querySelector(".in"),pad=d.querySelector(".pad"),sum=d.querySelector("summary"),big=d.classList.contains("fold"),items=[...pad.querySelectorAll(".it")],draw=FX[d.dataset.fx];
 let p=d.open?1:0,to=p,raf=0,last=0,full=0,fx,runner,done=[];
 const paint=()=>{const h=Math.round(full*outCubic(clamp(p/(draw?.5:.9))));box.style.height=h+"px";
  items.forEach((el,i)=>el.classList.toggle("up",p>.15+.6*i/Math.max(items.length,4)));
  if(draw){const k=innerWidth<760?2:3,W=Math.ceil(box.clientWidth/k),H=Math.max(1,Math.ceil(h/k));if(!fx){fx=document.createElement("canvas");fx.className="fx";fx.setAttribute("aria-hidden","true");box.append(fx)}fx.width=W;fx.height=H;fx.style.width=W*k+"px";fx.style.height=H*k+"px";draw(fx.getContext("2d"),W,H,clamp((p-.25)/.75))}
  if(big){const s=dog[Math.floor(p*22)%2+(Math.floor(p*30)%2)*2];if(!runner){runner=document.createElement("canvas");runner.className="runner";runner.setAttribute("aria-hidden","true");sum.append(runner)}runner.width=s.width;runner.height=s.height;runner.style.width=s.width*2+"px";runner.style.height=s.height*2+"px";const c=runner.getContext("2d");if(!to){c.translate(s.width,0);c.scale(-1,1)}c.drawImage(s,0,0);runner.style.transform=`translateX(${Math.round(p*(sum.clientWidth-s.width*2)/2)*2}px)`}};
 const settle=()=>{raf=0;fx&&fx.remove();runner&&runner.remove();fx=runner=null;box.style.height=box.style.overflow="";d.classList.remove("moving","shut");d.open=!!to;done.splice(0).forEach(f=>f())};
 const tick=now=>{const dt=Math.max(0,Math.min(50,now-last));last=now;p=to?Math.min(1,p+dt/(big?1050:480)):Math.max(0,p-dt/(big?620:320));if(p===to)return settle();paint();raf=requestAnimationFrame(tick)};
 const go=open=>new Promise(res=>{to=open?1:0;if(p===to&&!raf)return res();done.push(res);if(reduced){p=to;return settle()}
  d.open=true;d.classList.toggle("shut",!open);d.classList.add("moving");box.style.overflow="hidden";full=pad.offsetHeight;paint();if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}});
 sum.addEventListener("click",e=>{e.preventDefault();go(!to)});
 // find-in-page and the like open <details> on their own
 d.addEventListener("toggle",()=>{if(!raf)p=to=d.open?1:0});
 folds.set(d,go)});
function openUp(el){const go=folds.get(el);if(go)go(true).then(()=>{if(Math.abs(el.getBoundingClientRect().top-12)>30)el.scrollIntoView()})}
const fromHash=h=>{if(h.length>1)openUp($(h.slice(1)))};
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(a)fromHash(a.hash)});addEventListener("hashchange",()=>fromHash(location.hash));

/* ---------- numbers count up when they come into view ---------- */
if(!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,n=+el.dataset.n,s=performance.now(),f=now=>{const u=clamp((now-s)/1300);el.textContent=num(Math.round(n*outCubic(u)));if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});document.querySelectorAll("[data-n]").forEach(e=>io.observe(e))}
