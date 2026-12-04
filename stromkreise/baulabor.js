'use strict';
const spots=[[115,185],[335,75],[500,190],[100,65],[300,205],[515,65]];
const names2D={B:'Batterie',L:'Lampe',S:'Schalter',M:'Motor'};
let parts2D=[], cables=[], firstPin=null, feedback='', dragging=null;
function resetTable(){parts2D=[];cables=[];firstPin=null;feedback='';addPart('B');addPart('L')}
function addPart(type){
 if(parts2D.length>=spots.length){feedback='Alle sechs Plätze sind belegt.';return}
 const [x,y]=spots.reduce((best,p)=>clearance(p)>clearance(best)?p:best,spots[0]);
 function clearance([u,v]){return Math.min(...parts2D.map(p=>Math.hypot(u-p.x,v-p.y)))}
 parts2D.push({type,x,y,on:false});
}
resetTable();
// Merge ideal conductors, then solve the unit-resistance loads at a unit voltage.
function powered(){
 const roots=parts2D.flatMap((_,i)=>[2*i,2*i+1]);
 const root=n=>roots[n]===n?n:root(roots[n]);
 const join=(a,b)=>{roots[root(a)]=root(b)};
 cables.forEach(([a,b])=>join(a,b));parts2D.forEach((p,i)=>{if(p.type==='S'&&p.on)join(2*i,2*i+1)});
 const plus=root(0),minus=root(1),lit=new Set();
 if(plus===minus)return {short:true,lit};
 const loads=parts2D.flatMap((p,i)=>['L','M'].includes(p.type)?[[root(2*i),root(2*i+1),i]]:[]);
 const reached=new Set([plus,minus]);
 for(let i=0;i<roots.length;i++)for(const [a,b] of loads)if(reached.has(a)||reached.has(b)){reached.add(a);reached.add(b)}
 const nodes=[...reached].filter(n=>n!==plus&&n!==minus),N=nodes.length;
 const matrix=nodes.map(()=>Array(N+1).fill(0));
 for(const [a,b] of loads){if(a===b)continue;for(const [u,v] of [[a,b],[b,a]]){let i=nodes.indexOf(u),j=nodes.indexOf(v);if(i<0)continue;matrix[i][i]++;if(j>=0)matrix[i][j]--;if(v===plus)matrix[i][N]++}}
 for(let i=0;i<N;i++){const pivot=matrix[i][i];for(let j=i;j<=N;j++)matrix[i][j]/=pivot;for(let k=0;k<N;k++){if(k===i)continue;const f=matrix[k][i];for(let j=i;j<=N;j++)matrix[k][j]-=f*matrix[i][j]}}
 const voltage=n=>n===plus?1:n===minus?0:matrix[nodes.indexOf(n)]?.[N]||0;
 for(const [a,b,i] of loads)if(Math.abs(voltage(a)-voltage(b))>1e-7)lit.add(i);
 return {short:false,lit}
}
function pinXY(n){const p=parts2D[n>>1];return [p.x+(n%2?54:-54),p.y]}
function cablePath(a,b){const [x,y]=pinXY(a),[u,v]=pinXY(b);return 'M'+x+' '+y+' C'+(x+(a%2?30:-30))+' '+(y+22)+' '+(u+(b%2?30:-30))+' '+(v+22)+' '+u+' '+v}
function renderParts(){
 const {lit,short}=powered();
 let art=cables.map(([a,b],i)=>'<path data-wire="'+i+'" d="'+cablePath(a,b)+'" fill="none" stroke="'+(a===0||b===0?'#ab532a':'#396b76')+'" stroke-width="5"/>').join('');
 parts2D.forEach(({type,x,y,on},i)=>{
 let body=path('M-54 0h32m44 0h32');
 if(type==='B')body+='<rect x="-32" y="-19" width="64" height="38" rx="6" fill="#ffb16e" stroke="#39463d"/>'+txt(-19,6,'+')+txt(19,6,'−');
 if(type==='L')body+=lamp(0,0,lit.has(i));
 if(type==='S')body+=lever(-24,0,on);
 if(type==='M'){body+=circle(0,0,24,'#e1e9e3')+'<g>'+[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 0 Q-16 -10 -6 -20 Q6 -23 4 -8Z" fill="#3b716f"/>').join('')+(lit.has(i)?'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.85s" repeatCount="indefinite"/>':'')+'</g>'+circle(0,0,3,'#33483e')}
 art+='<g transform="translate('+x+' '+y+')" data-item="'+i+'" style="cursor:grab"><rect x="-36" y="-28" width="72" height="75" fill="transparent"/>'+body+txt(0,43,names2D[type]+(type==='B'?'':' '+i))+'</g>';
 for(const n of [2*i,2*i+1]){const [u,v]=pinXY(n);art+='<g class="terminal" role="button" tabindex="0" data-act="pin'+n+'" aria-label="'+names2D[type]+' '+i+', Anschluss '+(n%2+1)+'">'+circle(u,v,8,n===firstPin?'#ff9b45':'white')+'<circle cx="'+u+'" cy="'+v+'" r="17" fill="transparent"/></g>'}
 });
 return {art,state:short?'Kurzschluss · Löse das überbrückende Kabel.':parts2D.flatMap((p,i)=>p.type==='M'?['Motor '+i+(lit.has(i)?' dreht sich':' steht')]:p.type==='L'?['Lampe '+i+(lit.has(i)?' leuchtet':' ist aus')]:[]).join(' · ')};
}
function showBench(){
 const {art,state}=renderParts();
 lab.innerHTML=mission('Ziehe ein Bauteil am Gehäuse. Tippe zwei Anschlüsse an, um ein Kabel zu legen. Tippe einen Schalter zum Umschalten oder ein Kabel zum Lösen an.')+'<div class="drawing"><svg id="worktop" style="touch-action:none;user-select:none;max-height:420px" viewBox="0 0 640 285" aria-label="Verschiebbare Bauteile">'+art+'</svg></div>'+controls(button('addL','Lampe ergänzen'),button('addS','Schalter ergänzen'),button('addM','Motor ergänzen'),button('unwire','Letztes Kabel lösen'),button('clearLab','Neu aufbauen'))+status((feedback?feedback+' · ':'')+state);
 learn.innerHTML='<h2>Baue Schritt für Schritt aus</h2><ol><li>Verbinde Plus mit einem Anschluss der Lampe. Verbinde den anderen mit Minus.</li><li><b>Reihe:</b> Löse das Rückkabel. Ergänze eine zweite Lampe zwischen der ersten Lampe und Minus.</li><li><b>Parallel:</b> Baue neu auf. Verbinde jede der beiden Lampen einzeln mit Plus und Minus.</li><li><b>Schalten:</b> Setze einen Schalter in den Rückweg der zweiten Lampe. Teste, welche Lampe reagiert.</li><li><b>Ventilator:</b> Starte neu und ergänze einen Motor und einen Schalter. Verbinde Plus mit dem Schalter, den Schalter mit dem Motor und den Motor mit Minus. Tippe den Schalter an. Ergänze die Lampe parallel zum Motor. Wann laufen Licht und Lüfter zusammen?</li></ol><details><summary>Originalsimulation von PhET öffnen</summary><div id="framebox"><a href="'+phet+'" target="_blank" rel="noopener">PhET in eigenem Fenster öffnen ↗</a></div></details>';
 const surface=document.querySelector('#worktop');
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(surface.getScreenCTM().inverse());
 surface.onpointerdown=e=>{if(dragging)return;const el=e.target.closest('[data-item]');if(!el)return;const i=Number(el.dataset.item),q=point(e);dragging={i,id:e.pointerId,x:q.x,y:q.y,startX:parts2D[i].x,startY:parts2D[i].y,moved:false};surface.setPointerCapture(e.pointerId)};
 surface.onpointermove=e=>{if(!dragging||dragging.id!==e.pointerId)return;const d=dragging,q=point(e),dx=q.x-d.x,dy=q.y-d.y;if(Math.hypot(dx,dy)>4)d.moved=true;if(!d.moved)return;const p=parts2D[d.i];p.x=Math.max(68,Math.min(572,d.startX+dx));p.y=Math.max(36,Math.min(235,d.startY+dy));surface.innerHTML=renderParts().art};
 surface.onpointerup=e=>{if(!dragging||dragging.id!==e.pointerId)return;const d=dragging;dragging=null;const p=parts2D[d.i];if(!d.moved&&p.type==='S')p.on=!p.on;showBench()};
 surface.onpointercancel=()=>{dragging=null};
 surface.onclick=e=>{if(e.target.hasAttribute('data-wire')){cables.splice(Number(e.target.dataset.wire),1);firstPin=null;feedback='Kabel gelöst';showBench()}};
}
function benchAction(a){if(page!==5)return false;feedback='';
 if(a.startsWith('pin')){const n=Number(a.slice(3));if(firstPin===null){firstPin=n;feedback='Zweiten Anschluss wählen'}else{if(n!==firstPin&&!cables.some(([u,v])=>(u===firstPin&&v===n)||(v===firstPin&&u===n)))cables.push([firstPin,n]);firstPin=null}}
 else if(['addL','addS','addM'].includes(a))addPart(a.slice(-1));
 else if(a==='unwire'){cables.pop();firstPin=null}
 else if(a==='clearLab')resetTable();else return false;return true}
