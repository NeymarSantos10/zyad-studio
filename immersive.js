'use strict';
(() => {
const keys=['help','whoami','skills','projects','clear'];
const parse=s=>typeof s==='string'&&keys.includes(s.trim().toLowerCase())?s.trim().toLowerCase():null;
const scenarios=Object.freeze({
 routine:Object.freeze([0,1,0,1,0,0,1,0].map((deny,i)=>Object.freeze({t:i*8,deny,allow:3+(i%3)}))),
 spike:Object.freeze([0,1,1,4,3,2,0,1].map((deny,i)=>Object.freeze({t:i*8,deny,allow:i===3?1:3}))),
 boundary:Object.freeze([1,0,1,0,0,0,1,4].map((deny,i)=>Object.freeze({t:i===7?60:i*8,deny,allow:2})))
});
function snapshot(key,step){
 if(!Object.hasOwn(scenarios,key)||!Number.isInteger(step)||step<0||step>=scenarios[key].length)throw new RangeError('Invalid simulation state');
 const active=scenarios[key].slice(0,step+1);
 const denied=active.filter(e=>e.t<60).reduce((n,e)=>n+e.deny,0);
 return {active,denied,alert:denied>=3,time:active.at(-1).t};
}
if(typeof module!=='undefined')module.exports={parse,snapshot,scenarios};
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fr=document.documentElement.lang==='fr', L=(a,b)=>fr?a:b;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const domainTexts={
 security:[L('Défense et forensics','Defense and forensics'),L('Partir d’une trace, isoler les événements et vérifier les limites. Trace Lab illustre cette méthode sur des données fictives.','Start from a trace, isolate events and check the boundary. Trace Lab illustrates this with synthetic data.'),'#cyber-lab'],
 ai:[L('IA locale et agents','Local AI and agents'),L('Comparer une sortie de modèle à des tests déterministes, en gardant les permissions et les données sous contrôle.','Compare model output against deterministic tests while controlling permissions and data.'),'#carte'],
 quant:[L('Recherche quantitative','Quantitative research'),L('Contrôler coût, unités et arrondi dans une simulation avant de comparer les résultats.','Check costs, units and rounding in simulation before comparing outcomes.'),'#carte']
};
function selectDomain(key){
 if(!Object.hasOwn(domainTexts,key))return;
 const [title,text,link]=domainTexts[key];
 $$('.net-node').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.domain===key)));
 $$('.net-edges line').forEach(x=>x.classList.toggle('active',x.dataset.edge===key));
 $('#net-title').textContent=title;$('#net-copy').textContent=text;$('#net-link').setAttribute('href',link);
}
$$('.net-node').forEach(b=>b.addEventListener('click',()=>selectDomain(b.dataset.domain)));
selectDomain('security');

const consoleOutput=$('#terminal-output'), termInput=$('#terminal-input');
const outputs={
 help:'help · whoami · skills · projects · clear',
 whoami:L('Zyad · Étudiant en master de cybersécurité.','Zyad · Cybersecurity master’s student.'),
 skills:L('Défense réseau · analyse DNS · IA locale · Python et tests · simulation quantitative.','Network defense · DNS analysis · local AI · Python and testing · quantitative simulation.'),
 projects:L('ZYAD Studio · Trace Lab et Cyber Lab 2.0 (démos fictives).','ZYAD Studio · Trace Lab and Cyber Lab 2.0 (synthetic demos).')
};
const put=text=>{const p=document.createElement('p');p.textContent=text;consoleOutput.append(p);while(consoleOutput.childElementCount>22)consoleOutput.firstElementChild.remove();consoleOutput.scrollTop=consoleOutput.scrollHeight;};
function execute(s){
 const input=s.trim();if(!input)return;
 const key=parse(input);if(key==='clear'){consoleOutput.replaceChildren();return;}
 put('› '+input.slice(0,80));put(key?outputs[key]:L('Commande inconnue. Tape help.','Unknown command. Type help.'));
}
$('#terminal-form').addEventListener('submit',e=>{e.preventDefault();execute(termInput.value);termInput.value='';termInput.focus();});
$$('[data-terminal]').forEach(b=>b.addEventListener('click',()=>execute(b.dataset.terminal)));

const palette=$('#palette'), pInput=$('#palette-search');
let lastFocus=null;
function filterPalette(){
 let q=pInput.value.trim().toLowerCase();
 $$('#palette button[data-dest]').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q));
 $('#palette-empty').hidden=$$('#palette button[data-dest]:not([hidden])').length>0;
}
function openPalette(){
 if(palette.open)return;lastFocus=document.activeElement;pInput.value='';filterPalette();palette.showModal();pInput.focus();
}
$('#open-palette').addEventListener('click',openPalette);
$('#close-palette').addEventListener('click',()=>palette.close());
palette.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();});
function navigate(id,term){
 const target=document.getElementById(id);
 if(term)execute(term);palette.close();lastFocus=null;
 if(target){target.focus({preventScroll:true});target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});}
}
$$('#palette button[data-dest]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.dest,b.dataset.command)));
pInput.addEventListener('input',filterPalette);
pInput.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key==='ArrowDown'){
  const first=$('#palette button[data-dest]:not([hidden])');
  if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus();}
 }
});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(palette.open)palette.close();else openPalette();}
});

let key='routine', step=0, timer=null;
const stepBtn=$('#sim-step'),playBtn=$('#sim-play');
const ns='http://www.w3.org/2000/svg';
function dot(x,y,cl){
 const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','4');c.setAttribute('class',cl);return c;
}
function drawChart(events){
 const series=[['allow','ok-line'],['deny','deny-line']];
 const marks=$('#sim-marks');marks.replaceChildren();
 for(const [prop,cl] of series){
  const points=events.map(e=>[42+e.t*7.35,157-e[prop]*24]);
  $('#sim-'+prop).setAttribute('points',points.map(t=>t.join(',')).join(' '));
  points.forEach(([x,y])=>marks.append(dot(x,y,cl)));
 }
}
function render(){
 const s=snapshot(key,step),len=scenarios[key].length;
 $('#sim-time').textContent=s.time+' s';$('#sim-total').textContent=String(s.denied);
 $('#sim-verdict').textContent=s.alert?L('À vérifier','Review needed'):L('Pas d’alerte','No alert');
 $('#sim-verdict').classList.toggle('lit',s.alert);
 $('#sim-feed').replaceChildren(...[...s.active].reverse().map(e=>{
  const li=document.createElement('li');
  li.textContent=e.t+' s · '+e.allow+L(' autorisé(s) / ',' allowed / ')+e.deny+L(' refusé(s)',' denied')+(e.t>=60?L(' · hors fenêtre',' · outside window'):'');
  return li;
 }));
 drawChart(s.active);stepBtn.disabled=step===len-1;
 playBtn.textContent=timer?L('Pause','Pause'):L('Lire','Play');
 playBtn.setAttribute('aria-pressed',String(timer!==null));
}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
function advance(){if(step<scenarios[key].length-1)step++;if(step===scenarios[key].length-1)stop();render();}
playBtn.addEventListener('click',()=>{if(timer!==null){stop();render();return;}if(step===scenarios[key].length-1)step=0;timer=setInterval(advance,690);render();});
stepBtn.addEventListener('click',()=>{stop();advance();});
$('#sim-reset').addEventListener('click',()=>{stop();step=0;render();});
$('#sim-case').addEventListener('change',e=>{stop();key=e.target.value;step=0;render();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer!==null){stop();render();}});
render();

const canvas=$('#gold-particles'), host=$('.instrument'), pulse=$('#pulse-z');
const ctx=canvas.getContext('2d');
const particles=Array.from({length:70},(_,i)=>({a:i*2.399963,r:0.24+((i*37)%79)/300,z:((i%11)-5)/40,s:.55+(i%5)*.24}));
let frame=0,w=0,h=0,px=.5,py=.5,rx=0,ry=0,until=0,burst=0;
function paint(now){
 frame=0;if(!ctx||!w||!h)return;
 rx+=(px-.5-rx)*.18;ry+=(py-.5-ry)*.18;
 const active=!reduced.matches, decay=active?Math.max(0,(burst-now)/820):0;
 ctx.clearRect(0,0,w,h);
 const scale=Math.min(w,h);
 for(const p of particles){
  const a=p.a+decay*.5;
  const depth=active?1+p.z+rx*Math.sin(a)*.38:1+p.z;
  const r=p.r*scale*depth*(1+decay*.65);
  const x=w*.5+Math.cos(a)*r+(active?rx*p.z*scale*.8:0);
  const y=h*.5+Math.sin(a)*r*.72+(active?ry*p.z*scale*.8:0);
  const near=active?Math.max(0,1-Math.hypot(x/w-px,y/h-py)*4):0;
  ctx.beginPath();ctx.arc(x,y,p.s+near*1.35+decay*.8,0,Math.PI*2);
  ctx.fillStyle='rgba(244,205,135,'+(0.22+near*.53+decay*.16)+')';ctx.fill();
 }
 if(active&&now<until)frame=requestAnimationFrame(paint);
}
const queue=()=>{if(!frame)frame=requestAnimationFrame(paint);};
function fit(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;
 if(!ctx||!w||!h)return;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);queue();}
if(ctx){
 new ResizeObserver(fit).observe(canvas);
 host.addEventListener('pointermove',e=>{
  if(reduced.matches)return;const r=canvas.getBoundingClientRect();
  px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));py=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));until=performance.now()+380;queue();
 });
 host.addEventListener('pointerleave',()=>{px=py=.5;if(!reduced.matches)until=performance.now()+250;queue();});
 pulse.addEventListener('click',()=>{const t=performance.now();if(!reduced.matches){until=burst=t+820;queue();}$('#pulse-status').textContent=reduced.matches?L('Mouvement réduit actif.','Reduced motion is active.'):L('Impulsion envoyée.','Pulse sent.');});
 reduced.addEventListener('change',()=>{if(frame){cancelAnimationFrame(frame);frame=0;}until=burst=0;queue();});
}else pulse.disabled=true;
})();
