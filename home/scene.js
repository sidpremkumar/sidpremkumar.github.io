/* ---------- scene ---------- */
const WORLD=400,H=128,cv=$("c"),g=cv.getContext("2d"),fgC=document.createElement("canvas");fgC.width=WORLD;fgC.height=H;const f=fgC.getContext("2d");
const SKY={day:["#5aa9e6","#7cc0ee","#a3d5f3","#c9e7f7"],dusk:["#3b2f6b","#7a3f7e","#c85a6e","#f08a5d","#f9c37b"],dawn:["#5b6aa8","#9a86b8","#e0a3a8","#f7cfa5"],night:["#0c1230","#131b42","#1c2654","#27336a"],grey:["#8593a3","#99a6b4","#b0bbc6","#c6ced6"],greyn:["#151a2c","#1d2438","#273047","#323c56"]};
const FAR={day:"#7f9fc0",dusk:"#5a3a68",dawn:"#8274a0",night:"#0a0f26"},WATER={day:["#3f82b8","#6aa7d3"],dusk:["#6a3c6e","#e58a68"],dawn:["#6f7bab","#dfa9a8"],night:["#0f1838","#31407c"]};
const ALT={day:"#8fadca",dusk:"#6a4675",dawn:"#9080a8",night:"#101737"};
const TINT={day:0,dusk:.24,dawn:.14,night:.46};
const SPOTS=[{x:8,y:32,w:58,h:76,to:44,n:"Films",say:"Now showing: short films and drone footage.",a:"films"},{x:70,y:50,w:62,h:58,to:100,n:"The bar",say:"Old Fashion Tracker: find and rate the best Old Fashioned.",a:"apps"},{x:268,y:62,w:26,h:46,to:282,n:"Side projects",say:"One of these always drops: open source and side projects.",a:"projects"},{x:300,y:64,w:46,h:44,to:324,n:"Newsstand",say:"Read all about it: blog posts, old and new.",a:"writing",href:"/blog/"},{x:356,y:76,w:36,h:32,to:366,n:"Subway to work",say:"Next stop: Vitalize, where I lead Platform.",a:"work"}];
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let scale=3,VW=400,cam=0,sx=205,dx=186,goal=205,face=1,dface=1,t=0,phase="day",weather="clear",live={weather:"clear",temp:null},seen=true;
const seed=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
const F3={B:"657576",A:"257555",R:"657555",S:"342216",U:"555557",W:"555775",Y:"555222",N:"577755",E:"743447",T:"722222"};
function txt(c,s,x,y,col){[...s].forEach((ch,i)=>{const d=F3[ch];if(d)[...d].forEach((n,j)=>{for(let k=0;k<3;k++)if(+n>>(2-k)&1)R(c,x+i*4+k,y+j,1,1,col)})})}
function box(x,y,w,h,col){R(f,x,y,w,h,"#2b1a12");R(f,x+1,y+1,w-2,h-2,col)}

function foreground(){f.clearRect(0,0,WORLD,H);
 // sidewalk + railing
 R(f,0,104,WORLD,24,weather==="snow"?"#e9eef4":"#b9ae9b");R(f,0,104,WORLD,1,"#2b1a12");R(f,0,105,WORLD,2,weather==="snow"?"#fff":"#cfc5b2");R(f,0,122,WORLD,6,weather==="snow"?"#cfd8e3":"#8f8678");
 for(let x=14;x<WORLD;x+=34)R(f,x,107,1,15,weather==="snow"?"#d3dbe5":"#a2977f");
 R(f,132,91,136,2,"#2f4a3f");R(f,132,102,136,1,"#2f4a3f");for(let x=134;x<268;x+=5)R(f,x,93,1,11,"#2f4a3f");
 // brownstone
 box(8,36,58,72,"#8f4e3a");R(f,6,32,62,5,"#2b1a12");R(f,7,33,60,3,"#b06a50");
 for(let y=44;y<104;y+=6)R(f,9,y,56,1,"#7f4433");
 for(const y of [42])for(const x of [14,31,48]){box(x,y,11,17,"#33435e");R(f,x+5,y+1,1,15,"#2b1a12");R(f,x-1,y+17,13,2,"#c98a6d")}
 box(12,68,30,24,"#33435e");R(f,10,92,34,2,"#c98a6d");
 box(48,74,13,34,"#2f5d50");R(f,51,78,7,9,"#33435e");R(f,57,92,1,2,"#ffd257");box(45,104,19,5,"#b06a50");
 // bar
 box(70,54,62,54,"#24433a");R(f,68,50,66,5,"#2b1a12");R(f,69,51,64,3,"#d9822b");
 box(75,58,52,11,"#16291f");
 for(let i=0;i<13;i++)R(f,72+i*4.5,70,5,5,i%2?"#f4e9cf":"#b8352c");R(f,72,75,58,1,"#2b1a12");
 box(75,78,30,20,"#33435e");box(110,78,15,30,"#5a3320");R(f,113,82,9,10,"#33435e");R(f,121,95,1,2,"#ffd257");
 // bench
 R(f,184,98,36,2,"#7a4a2c");R(f,184,102,36,3,"#925a36");R(f,184,105,36,1,"#2b1a12");R(f,187,105,2,6,"#2b1a12");R(f,215,105,2,6,"#2b1a12");
 // lamps
 for(const x of [146,254]){R(f,x,66,2,43,"#22352e");R(f,x-2,107,6,3,"#22352e");box(x-3,57,8,10,"#e8e2cf")}
 // claw machine
 box(268,64,26,44,"#e4588f");R(f,269,65,24,5,"#ffd257");box(271,71,20,20,"#bfe6f2");R(f,271,95,8,3,"#2b1a12");R(f,274,92,1,3,"#2b1a12");R(f,273,91,3,2,"#d8453a");box(282,95,9,9,"#5b1f3b");
 // newsstand
 box(302,72,42,36,"#3f7d55");R(f,300,66,46,8,"#2b1a12");for(let i=0;i<11;i++)R(f,301+i*4,67,4,6,i%2?"#f4e9cf":"#3f7d55");
 box(305,76,36,18,"#1f3f2c");for(let i=0;i<4;i++)for(let j=0;j<2;j++){R(f,307+i*8.5,78+j*8,7,6,["#f4e9cf","#f7b05c","#9fd4e8","#ef9ab5"][(i+j*3)%4]);R(f,308+i*8.5,79+j*8,5,1,"#2b1a12")}
 for(let i=0;i<3;i++){R(f,306+i*12,99,10,5,"#f4e9cf");R(f,307+i*12,100,8,1,"#5f4d42");R(f,307+i*12,102,6,1,"#5f4d42")}
 // subway entrance
 R(f,362,94,28,15,"#1a1512");for(let i=0;i<4;i++)R(f,364+i*5,96+i*3,26-i*5,1,"#8f8678");
 R(f,358,90,34,2,"#2f6b4b");R(f,358,107,34,2,"#2f6b4b");for(let x=358;x<393;x+=4)R(f,x,91,1,18,"#2f6b4b");
 R(f,358,82,2,28,"#22352e");R(f,390,82,2,28,"#22352e");box(361,78,29,9,"#1a1512");txt(f,"SUBWAY",364,80,"#fff6e6");box(355,75,8,8,"#58c07a");
 if(weather==="snow"){R(f,7,31,60,2,"#fff");R(f,69,49,64,2,"#fff");R(f,268,62,26,2,"#fff");R(f,300,65,46,2,"#fff");R(f,184,96,36,2,"#fff")}
 const a=Math.max(TINT[phase],weather!=="clear"&&phase==="day"?.1:0);if(a){f.globalCompositeOperation="source-atop";R(f,0,0,WORLD,H,`rgba(16,18,64,${a})`);f.globalCompositeOperation="source-over"}
 const lit=phase!=="day"||weather==="rain";
 // lit things sit on top of the tint
 txt(f,"SUBWAY",364,80,"#fff6e6");
 txt(f,"BAR",80,61,lit?"#ff9a5a":"#ffd257");R(f,104,60,8,7,lit?"#ffe9b0":"#e8d9b0");R(f,105,63,6,3,"#d9822b");R(f,107,61,2,4,"#fff6e6");
 if(lit){R(f,76,79,28,18,"#ffb54d");R(f,76,91,28,2,"#8a4a22");for(const x of [80,86,95])R(f,x,86,3,5,"#a4501f");R(f,114,83,7,8,"#ffb54d");R(f,49,43,4,15,"#ffd98a");R(f,54,43,4,15,"#ffd98a");
  for(const x of [146,254]){R(f,x-2,58,6,8,"#ffe9a8");f.globalAlpha=.13;R(f,x-9,67,20,42,"#ffe9a8");R(f,x-5,67,12,42,"#ffe9a8");f.globalAlpha=1}
  R(f,356,76,6,6,"#8dfaae");R(f,272,72,18,18,"#d5f4ff");R(f,269,65,24,5,"#ffe27a")}
}
function background(){const wet=weather!=="clear",sky=wet?(phase==="night"?SKY.greyn:phase==="day"?SKY.grey:SKY[phase]):SKY[phase],bh=Math.ceil(80/sky.length);
 sky.forEach((c,i)=>R(g,0,i*bh,VW,bh,c));const p=cam*.35;
 if(phase==="night"&&!wet)for(let i=0;i<46;i++)if(still||(t+i*7)%60>4)R(g,seed(i)*VW,seed(i+90)*52,1,1,i%5?"#aeb8e6":"#fff6d0");
 if(!wet){const mx=VW*.72,my=phase==="day"?12:phase==="night"?10:44;const c=phase==="night"?"#f3efd8":phase==="day"?"#ffe27a":"#ffd08a";R(g,mx+2,my,10,14,c);R(g,mx,my+2,14,10,c);if(phase==="night"){R(g,mx+4,my+4,3,2,"#d5cfb2");R(g,mx+8,my+8,2,2,"#d5cfb2")}}
 const cc=phase==="night"?"#3a4568":phase==="day"?"#fff":"#f6c9b8";for(let i=0;i<(wet?7:3);i++){const x=((seed(i+5)*560+(still?0:Math.floor(t/9)))%(VW+60))-50,y=6+seed(i+20)*26;R(g,x+6,y,16,4,wet&&phase==="day"?"#dbe1e7":cc);R(g,x,y+4,32,4,wet&&phase==="day"?"#dbe1e7":cc)}
 // Manhattan is a year of commits: one tower per week, newest on the right
 const far=FAR[phase],alt=ALT[phase],SW=WEEKS.length*7,x0=VW>=SW?Math.floor((VW-SW)/2):-Math.round(cam*(SW-VW)/Math.max(1,WORLD-VW)),mw=Math.max(...WEEKS.map(w=>w.n));
 R(g,0,74,VW,6,far);
 WEEKS.forEach((w,i)=>{const h=8+Math.round(56*Math.sqrt(w.n/mw)),x=x0+i*7;if(x<-8||x>VW)return;R(g,x,80-h,7,h,i%2?far:alt);if(w.n===mw){R(g,x+2,80-h-4,3,4,far);R(g,x+3,80-h-11,1,8,far);if(phase!=="day"&&t%16<8)R(g,x+3,80-h-12,1,1,"#ff5a4f")}
  for(let a=0;a<Math.floor(h/3)-1;a++)for(let b=0;b<2;b++)if(seed(i*31+a*5+b)<Math.min(.85,.2+w.n/500))R(g,x+2+b*2,80-h+3+a*3,1,1,phase==="day"?"#c4dbee":"#ffd98a")});
 const wa=WATER[phase];R(g,0,80,VW,26,wa[0]);for(let i=0;i<60;i++){const x=(seed(i)*VW+(still?0:Math.floor(t/6)*(i%2?1:-1))+VW*20)%VW;R(g,x,82+Math.floor(seed(i+7)*20),3+i%5,1,wa[1])}
 // Brooklyn Bridge
 const b=cam*.6,br=phase==="night"?"#2a2747":phase==="day"?"#a88a72":"#6d4658",tw=[150-b,268-b];
 for(let x=-60;x<VW+60;x++){const wx=x+b;let y;if(wx<150)y=46+Math.pow((150-wx)/110,1.2)*28;else if(wx<268){const u=(wx-209)/59;y=70-24*u*u}else y=46+Math.pow((wx-268)/110,1.2)*28;if(y<74){R(g,x,y,1,1,br);if((Math.round(wx)%6)===0)R(g,x,y,1,74-y,br)}}
 R(g,0,74,VW,3,br);R(g,0,73,VW,1,phase==="day"?"#c9ab90":"#4b3a5c");
 for(const x of tw){R(g,x-8,44,17,44,br);R(g,x-9,42,19,3,br);for(const o of [-5,2]){R(g,x+o,52,4,21,sky[sky.length-1]);R(g,x+o+1,50,2,2,sky[sky.length-1])}}
}
function frame(){t++;const dist=goal-sx,walking=Math.abs(dist)>1;
 if(walking){face=Math.sign(dist);sx+=face*Math.min(still?999:2,Math.abs(dist));}
 const dg=sx-face*20,dd=dg-dx,dw=Math.abs(dd)>2;if(dw){dface=Math.sign(dd);dx+=dface*Math.min(still?999:2.4,Math.abs(dd))}else dface=face;
 cam=Math.max(0,Math.min(WORLD-VW,Math.round(sx-VW/2)));
 g.clearRect(0,0,VW,H);background();g.drawImage(fgC,-cam,0);
 // TV + claw + plushes
 const X=x=>x-cam,ch=Math.floor(t/14)%4,on=[["#7cc0ee","#5d9e54"],["#f08a5d","#7a3f7e"],["#c9e7f7","#4a86c8"],["#f9c37b","#8a4a22"]][still?0:ch];
 R(g,X(15),71,24,17,"#22242c");R(g,X(17),73,20,8,on[0]);R(g,X(17),81,20,5,on[1]);R(g,X(20+(still?4:t%14)),75,3,2,"#fff6e6");
 const cx=276+(still?4:Math.round(5+5*Math.sin(t/16))),cy=still?0:Math.max(0,Math.round(5*Math.sin(t/11)));R(g,X(cx),72,1,4+cy,"#2b1a12");R(g,X(cx-2),76+cy,5,1,"#2b1a12");R(g,X(cx-2),77+cy,1,2,"#2b1a12");R(g,X(cx+2),77+cy,1,2,"#2b1a12");
 [["#d8453a",273],["#ffd257",278],["#4a86c8",283],["#58c07a",287]].forEach(([c,x],i)=>R(g,X(x),86-i%2,4,4+i%2,c));
 const step=Math.floor(t/2)%2,put=(s,x,y,fl)=>{g.save();g.translate(Math.round(X(x)),y);if(fl<0)g.scale(-1,1);g.drawImage(s,-Math.floor(s.width/2),-s.height);g.restore()};
 g.fillStyle="rgba(20,14,30,.25)";g.fillRect(X(sx)-6,118,12,2);g.fillRect(X(dx)-7,119,13,2);
 put(sid[walking&&!still?step:0],sx,120,face);put(dog[(dw&&!still?step:0)+(!still&&t%8<4?2:0)],dx,121,dface);
 if(weather==="rain"){const ux=X(sx)+face*3,uy=88;[[-3,7],[-6,13],[-8,17],[-9,19]].forEach(([o,w],i)=>{px(g,ux+o-1,uy+i-1,w+2,3,"#2b1a12")});[[-3,7],[-6,13],[-8,17],[-9,19]].forEach(([o,w],i)=>{px(g,ux+o,uy+i,w,1,"#d8453a");px(g,ux-2,uy+i,5,1,"#ff8a7a")});px(g,ux,uy+4,1,17,"#2b1a12")}
 if(weather==="rain")for(let i=0;i<70;i++){const y=(seed(i)*H+(still?0:t*9))%H;R(g,(seed(i+50)*VW+(still?0:VW*50-t*2))%VW,y,1,4,phase==="night"?"#7f93c9":"#e4f0fa")}
 if(weather==="snow")for(let i=0;i<80;i++){const y=(seed(i)*H+(still?0:t*(1+i%2)))%H;R(g,(seed(i+50)*VW+(still?0:Math.sin((t+i*9)/14)*4)+VW)%VW,y,1+(i%6===0),1+(i%6===0),"#fff")}
 for(const s of SPOTS)s.el.style.left=(s.x-cam)*scale+"px";
}
function apply(){phase=FORCE.t||sun();weather=FORCE.w||live.weather;document.documentElement.toggleAttribute("data-dark",phase==="night");
 const now=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit"}).format(new Date());const forced=FORCE.t||FORCE.w,W={clear:phase==="night"?["clearNight","Clear"]:["clearDay","Clear"],cloud:["cloudy","Cloudy"],rain:["rain","Raining"],snow:["snow","Snowing"]}[weather];
 $("wx").innerHTML=forced?"Previewing: "+W[1].toLowerCase()+", "+phase:live.temp==null?"Brooklyn, "+now:ico("wx/"+W[0],1.5)+`<span>${W[1]} in Brooklyn right now, ${Math.round(live.temp)}°F, ${now}. The scene follows the real weather.</span>`;icons($("wx"));foreground();frame()}
function size(){const w=$("scene").clientWidth;scale=w<760?2:3;VW=Math.min(WORLD,Math.ceil(w/scale));if(VW*scale<w)scale=w/VW;cv.width=VW;cv.height=H;cv.style.width=VW*scale+"px";cv.style.height=H*scale+"px";$("scene").style.height=H*scale+6+"px";
 for(const s of SPOTS)Object.assign(s.el.style,{top:s.y*scale+"px",width:s.w*scale+"px",height:s.h*scale+"px"});apply()}
for(const s of SPOTS){const b=document.createElement("button");b.className="spot";b.innerHTML=`<span>${s.n}</span>`;b.onclick=e=>{e.stopPropagation();goal=s.to;$("say").innerHTML=`${esc(s.say)} <a href="${s.href||"#"+s.a}">${s.href?"Read the blog →":`See ${s.a==="work"?"where I've worked":s.a} ↓`}</a>`;if(still)frame()};s.el=b;$("scene").append(b)}
$("scene").onclick=e=>{goal=Math.max(12,Math.min(388,(e.clientX-$("scene").getBoundingClientRect().left)/scale+cam));if(still)frame()};
new ResizeObserver(size).observe($("scene"));size();
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($("scene"));
if(!still)setInterval(()=>{if(seen&&!document.hidden)frame()},80);setInterval(apply,60000);
fetch("https://api.open-meteo.com/v1/forecast?latitude=40.69&longitude=-73.99&current=temperature_2m,weather_code&temperature_unit=fahrenheit").then(r=>r.json()).then(j=>{const c=j.current.weather_code;live={temp:j.current.temperature_2m,weather:c<=2?"clear":c<=48?"cloud":(c>=71&&c<=77)||c===85||c===86?"snow":"rain"};apply()}).catch(()=>{});
