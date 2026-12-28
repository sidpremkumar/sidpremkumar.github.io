const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* ---------- sprites ---------- */
const PAL={O:"#2b1a12",H:"#2a1c18",S:"#b9794f",E:"#1a100c",T:"#ecdcc8",t:"#cf9a72",J:"#3b5b8c",W:"#fff6e6",K:"#22242c",B:"#c07a3e",P:"#e88a8a",Y:"#ffd257",A:"#d9822b",G:"#9fd4e8",R:"#d8453a",g:"#3f7d55",M:"#ef6fa0",b:"#4a86c8",c:"#f4e9cf"};
const SID=["..HHHHH...",".HHHHHHH..","HHHHHSSSS.","HHHSSESES.",".H.SSSSSS.","...SSSWWS.","....SSSS..","..TTTTTT..",".TTtTTtTT.",".TTTtTTTT.",".STTTTtTS.",".STtTTTTS.",".S.TTTT.K.",".S.JJJJ.S.","...JJJJ...","...JJJJ..."];
const LEGS=[["...JJJJ...","...JJ.JJ..","...JJ.JJ..","...WWWWWW."],["...JJJJ...","..JJ..JJ..",".JJ....JJ.",".WW....WWW"]];
const DOG=[".........BB...","........BWWW..",".......BBWEWW.","........WWWWWE",".WWWWWWWWWWP..",".WWWBBWWWW....",".WWWWWWWWW...."];
const DL=[[".W.W...W.W....",".W.W...W.W...."],["W..W...W..W...","W...W.W...W..."]];
function outlined(rows){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),at=(x,y)=>rows[y]&&rows[y][x]&&rows[y][x]!=="."?rows[y][x]:null,o=[];
 for(let y=-1;y<=h;y++){let s="";for(let x=-1;x<=w;x++)s+=at(x,y)||(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)?"O":".");o.push(s)}return o}
function sprite(rows){const r=outlined(rows),c=document.createElement("canvas");c.width=r[0].length;c.height=r.length;const x=c.getContext("2d");r.forEach((l,j)=>[...l].forEach((k,i)=>{if(k!=="."){x.fillStyle=PAL[k];x.fillRect(i,j,1,1)}}));return c}
const sid=LEGS.map(l=>sprite([...SID.slice(0,15),...l])),dog=[];
for(const tail of ["W.............",".............."])for(const l of DL){const d=[...DOG];d[3]=tail==="W............."?"W"+d[3].slice(1):d[3];if(tail[0]===".")d[4]="W"+d[4].slice(1);dog.push(sprite([...d,...l]))}


/* ---------- shared kit ---------- */
const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
const cache={};
function grid2canvas(rows,pal){const c=document.createElement("canvas");c.width=rows[0].length;c.height=rows.length;const x=c.getContext("2d");rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(k!=="."){x.fillStyle=pal[k]||"#f0f";x.fillRect(i,j,1,1)}}));return c}
function art(id){if(cache[id])return cache[id];const[s,n]=id.split("/");return cache[id]=grid2canvas(SP[s].art[n],SP[s].pal)}
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const F5={A:"25755",B:"65656",C:"34443",D:"65556",E:"74647",F:"74644",G:"34553",H:"55755",I:"72227",J:"11152",K:"55655",L:"44447",M:"57755",N:"65555",O:"25552",P:"65644",Q:"25563",R:"65655",S:"34216",T:"72222",U:"55557",V:"55552",W:"55775",X:"55255",Y:"55222",Z:"71247",0:"75557",1:"26227",2:"61247",3:"61216",4:"55711",5:"74616",6:"34652",7:"71222",8:"25252",9:"25316",".":"00002",",":"00024","!":"22202","+":"02720","-":"00700","%":"51245",":":"02020","/":"11244"};
function tiny(g,s,x,y,c){[...String(s).toUpperCase()].forEach((ch,i)=>{const d=F5[ch];if(d)[...d].forEach((n,j)=>{for(let k=0;k<3;k++)if(+n>>(2-k)&1)px(g,x+i*4+k,y+j,1,1,c)})})}
const blit=(g,s,x,y,flip)=>{x=Math.round(x);y=Math.round(y);if(flip){g.save();g.translate(x+s.width,y);g.scale(-1,1);g.drawImage(s,0,0);g.restore()}else g.drawImage(s,x,y)};
/* A crisp responsive canvas: whole-number scale, art width follows the element. */
const stages=[];
function stage(el,h,draw,opt={}){const c=el.querySelector("canvas")||el.appendChild(document.createElement("canvas")),g=c.getContext("2d"),st={on:true,t:opt.still||0,W:0,k:3,el};
 st.paint=()=>{if(st.W){g.clearRect(0,0,st.W,h);draw(g,st.t,st.W,st)}};
 st.fit=()=>{const w=el.clientWidth;if(!w)return;st.k=opt.k||(innerWidth<760&&!opt.big?2:3);st.W=Math.ceil(w/st.k);c.width=st.W;c.height=h;c.style.width=st.W*st.k+"px";c.style.height=h*st.k+"px";el.style.height=h*st.k+el.offsetHeight-el.clientHeight+"px";st.paint()};
 new ResizeObserver(st.fit).observe(el);new IntersectionObserver(e=>st.on=e[0].isIntersecting).observe(el);st.fit();stages.push(st);return st}
if(!reduced)setInterval(()=>{if(!document.hidden)for(const s of stages)if(s.on){s.t++;s.paint()}},100);
function icons(root=document){root.querySelectorAll("[data-art]").forEach(c=>{const s=art(c.dataset.art);c.width=s.width;c.height=s.height;const k=+(c.dataset.k||2);c.style.width=s.width*k+"px";c.style.height=s.height*k+"px";c.getContext("2d").drawImage(s,0,0)})}
const ico=(id,k=2)=>`<canvas class="ico" aria-hidden="true" data-art="${id}" data-k="${k}"></canvas>`;
const PLANE=sprite(["W....W.....",".WW..WW....",".WWWWWWWWW.",".WWWWWWWbWW","....WWW....","....WW.....","...WW......"]);
const sleepDog=sprite(["....WWWWWW....","..WWWWWWWWBB..",".WWWBBWWWBBWW.",".WWWWWWWWWWEW.","WWWWWWWWWWWWWE"]);
