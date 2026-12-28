/* Inlined in <head>: picks day or night in New York before the first paint. ?t=night&w=snow previews. */
const Q=new URLSearchParams(location.search),FORCE={t:["dawn","day","dusk","night"].find(x=>x===Q.get("t")),w:["clear","cloud","rain","snow"].find(x=>x===Q.get("w"))};
function sun(){ // rough NYC sunrise / sunset, in local clock hours
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"numeric",month:"numeric",day:"numeric",hourCycle:"h23",timeZoneName:"shortOffset"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const n=(p.month-1)*30.4+ +p.day,off=+(p.timeZoneName.match(/-\d+/)||[-5])[0],de=-.4093*Math.cos(2*Math.PI*(n+10)/365),la=.7101,half=Math.acos(-Math.tan(la)*Math.tan(de))*12/Math.PI,B=2*Math.PI*(n-81)/364,eq=(9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B))/60,noon=12-eq+(73.97/15)+off,h=+p.hour+p.minute/60;
 return h<noon-half-.7||h>noon+half+.7?"night":h<noon-half+.7?"dawn":h>noon+half-.7?"dusk":"day"}
if((FORCE.t||sun())==="night")document.documentElement.setAttribute("data-dark","");
