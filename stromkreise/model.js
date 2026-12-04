'use strict';
// A small orthographic renderer. Positions and dimensions use the same world units.
let viewAngle=.16, freeParts=['B','L'], links=[], picked=null, hint='';
function modelScene(){
 const parts=[], edges=[];
 const part=(type,x,z,label,on=false,act='')=>{parts.push({type,x,z,label,on,act});return parts.length-1};
 const wire=(a,b)=>edges.push([a,b]);
 const battery=()=>part('B',0,72,'Batterie');
 battery();
 if(page===0){part('L',0,-55,'Lampe',wires.length===2);wires.forEach(([a,b])=>wire(a,b))}
 if(page===1||page===4){part(page===1?'L':'M',45,-50,page===1?'Lampe':'Spule',page===1?planSwitch:power);part('S',-100,0,'Schalter',page===1?planSwitch:power,page===1?'switch':'power');wire(0,4);wire(5,2);wire(3,1)}
 if(page===2){part('L',30,-80,'Lampe',[switches.every(Boolean),switches.some(Boolean),switches[0]===switches[1]][mode]);
 part(mode===2?'W':'S',-107,-8,'S1',switches[0],'s0');part(mode===2?'W':'S',94,10,'S2',switches[1],'s1');
 wire(0,4);wire(7,2);wire(3,1);
 if(mode===0)wire(5,6);if(mode===1){edges.length=0;[[0,4],[4,6],[5,7],[7,2],[3,1]].forEach(e=>wire(...e))}
 if(mode===2){wire(5,6);wire(100,101)}}
 if(page===3){for(let i=0;i<2;i++)part(lamps[i]?'L':'E',i?92:-92,-42,'L'+(i+1),lamps[i]&&(parallel||lamps.every(Boolean)),'l'+i);
 (parallel?[[0,2],[2,4],[1,3],[3,5]]:[[0,2],[3,4],[5,1]]).forEach(e=>wire(...e))}
 if(page===5){parts.length=0;const pos=[[0,83],[-95,-65],[91,-65],[-126,14],[124,23],[0,-137]];
 freeParts.forEach((v,i)=>part(v[0],...pos[i],v==='B'?'Batterie':(v[0]==='L'?'Lampe ':'Schalter ')+i,v==='S1',v[0]==='S'?'flip'+i:''));links.forEach(e=>wire(...e))}
 return {parts,edges};
}
function activeBulbs(parts,edges){
 const net=Array.from({length:parts.length*2},()=>[]), lit=new Set();
 const join=(a,b,l)=>{net[a].push([b,l]);net[b].push([a,l])};
 edges.forEach(([a,b])=>join(a,b,-1));parts.forEach((p,i)=>{if(p.type==='L'||(p.type==='S'&&p.on))join(i*2,i*2+1,p.type==='L'?i:-1)});
 let short=false;
 function walk(n,seen,loads){if(n===1){if(!loads.length)short=true;loads.forEach(i=>lit.add(i));return}
 for(const [next,l] of net[n])if(!seen.has(next)){seen.add(next);walk(next,seen,l<0?loads:[...loads,l]);seen.delete(next)}}
 walk(0,new Set([0]),[]);return {lit,short};
}
function showBench(){
 const {parts,edges}=modelScene();let outcome;
 if(page===5){outcome=activeBulbs(parts,edges);parts.forEach((p,i)=>{if(p.type==='L')p.on=!outcome.short&&outcome.lit.has(i)})}
 const c=Math.cos(viewAngle),s=Math.sin(viewAngle);
 const project=([x,y,z])=>[285+1.24*(c*x-s*z),174+.69*(s*x+c*z)-1.12*y];
 const coords=p=>project(p).map(v=>v.toFixed(1)).join(',');
 const poly=(pts,color)=>'<polygon points="'+pts.map(coords).join(' ')+'" fill="'+color+'" stroke="#354039" stroke-width="1"/>';
 const line=(pts,color,w)=>'<polyline points="'+pts.map(coords).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 function box(x,z,w,d,y,h,colors){const corner=(a,b,k)=>[x+a*w/2,k,z+b*d/2];let result='';
 for(const [a,b,u,v,t] of [[-1,-1,1,-1,2],[1,-1,1,1,1],[1,1,-1,1,2],[-1,1,-1,-1,1]].sort((a,b)=>(a[0]+a[2]-b[0]-b[2])*s+(a[1]+a[3]-b[1]-b[3])*c))
 result+=poly([corner(a,b,y),corner(u,v,y),corner(u,v,y+h),corner(a,b,y+h)],colors[t]);
 return result+poly([corner(-1,-1,y+h),corner(1,-1,y+h),corner(1,1,y+h),corner(-1,1,y+h)],colors[0])}
 const port=n=>{const extra=n>=100,i=extra?n-98:n>>1,p=parts[i];const side=extra?(i===2?1:-1):(n%2?1:-1);
 return [p.x+side*35,9,p.z+(p.type==='W'&&side===(i===2?1:-1)?(extra?16:-16):0)]};
 const available=page===0||page===5;
 function target(action,label,body){return '<g class="terminal" role="button" tabindex="0" aria-label="'+label+'" data-act="'+action+'">'+body+'</g>'}
 let art=box(0,0,350,312,-6,6,['#edf1e8','#94a18e','#bcc7b8']);
 edges.forEach(([a,b])=>{const p=port(a),q=port(b),dx=p[0]-(parts[a>=100?a-98:a>>1].x),du=q[0]-parts[b>=100?b-98:b>>1].x;
 art+=line([p,[p[0]+dx*.4,3,p[2]],[q[0]+du*.4,3,q[2]],q],a===0?'#ab532a':'#396b76',4)});
 const ordered=parts.map((p,i)=>i).sort((a,b)=>(parts[a].x-parts[b].x)*s+(parts[a].z-parts[b].z)*c);
 for(const i of ordered){const p=parts[i],{x,z}=p;let body=box(x,z,73,43,0,8,['#eee4cd','#ad9675','#c6b491']);
 if(p.type==='B'){body+=box(x,z,53,30,8,32,['#f9b164','#47574c','#35443d']);let [u,v]=project([x-17,41,z]);body+=txt(u,v,'+');[u,v]=project([x+17,41,z]);body+=txt(u,v,'−')}
 if(p.type==='L'){body+=box(x,z,24,21,8,9,['#aaa999','#8a897d','#676e64']);let [u,v]=project([x,32,z]);body+='<ellipse cx="'+u+'" cy="'+v+'" rx="20" ry="24" fill="url(#'+(p.on?'litGlass':'glass')+')" stroke="#68796b" stroke-width="2"/>'+line([[x-4,17,z],[x-8,34,z],[x,30,z],[x+8,34,z],[x+4,17,z]],'#997342',2)}
 if(p.type==='S'||p.type==='W'){const rev=p.type==='W'&&i===3?-1:1;
 body+=line([[x-30*rev,11,z],[x+30*rev,p.type==='W'||p.on?12:37,z+(p.type==='W'?(p.on?16:-16):0)]],'#be602d',9)}
 if(p.type==='M'){if(core)body+=box(x,z,69,11,14,12,['#a4aaa2','#566459','#78857c']);let coil=[];for(let t=0;t<=240;t++){let a=t*Math.PI/12;coil.push([x-28+t*56/240,22+12*Math.sin(a),z+12*Math.cos(a)])}body+=line(coil,'#b96331',3);for(let n=0;n<5;n++)body+=line([[x+n*8-18,power&&(core||n===2)?13:1,z+17],[x+n*8-13,power&&(core||n===2)?9:1,z+26]],'#53635c',4)}
 const [lx,ly]=project([x,0,z+40]);body+=txt(lx,ly,p.label);
 art+=p.act?target(p.act,p.label,body):body;
 const ports=[2*i,2*i+1];if(p.type==='W')ports.push(i+98);
 ports.forEach(n=>{const [u,v]=project(port(n));const active=(page===0?selected:picked)===n;const dot=circle(u,v,6,available&&active?'#ff8e31':'#d7e4dc');art+=available?target((page===0?'port':'pin')+n,p.label+' Anschluss '+(n%2+1),dot+'<circle cx="'+u+'" cy="'+v+'" r="17" fill="transparent"/>'):dot})
 }
 const gradients=['glass','litGlass'].map((id,i)=>'<radialGradient id="'+id+'" cx=".35" cy=".28"><stop stop-color="#fff"/><stop offset=".7" stop-color="'+(i?'#ffe098':'#dae5de')+'"/><stop offset="1" stop-color="'+(i?'#ffad38':'#a2b3aa')+'"/></radialGradient>').join('');
 const scene='<div class="drawing"><svg viewBox="0 0 570 315" aria-label="Räumlicher Versuchsaufbau"><defs>'+gradients+'</defs>'+art+'</svg></div>'+controls(button('rotate','Ansicht drehen'));
 if(page===5){lab.innerHTML=mission('Tippe zwei Anschlüsse an, um ein Kabel zu legen. Tippe auf einen Schalter, um ihn umzulegen.')+scene+controls(button('addL','Lampe ergänzen'),button('addS','Schalter ergänzen'),button('unwire','Letztes Kabel lösen'),button('clearLab','Neu aufbauen'))+status((hint?hint+' · ':'')+(outcome.short?'Kurzschluss! Löse das überbrückende Kabel.':outcome.lit.size?outcome.lit.size+' Lampe(n) leuchten.':'Alle Lampen sind aus.'));
 learn.innerHTML='<h2>Baue Schritt für Schritt aus</h2><ol><li>Verbinde Plus mit dem linken Anschluss der ersten Lampe. Verbinde ihren rechten Anschluss mit Minus.</li><li><b>Reihe:</b> Löse das letzte Kabel und ergänze eine Lampe. Verbinde den freien Anschluss der ersten Lampe mit der zweiten. Führe von dort ein Kabel zu Minus.</li><li><b>Parallel:</b> Starte neu und ergänze eine zweite Lampe. Verbinde bei jeder Lampe einen Anschluss mit Plus und den anderen mit Minus.</li><li><b>Einzeln schalten:</b> Löse das letzte Rückkabel. Ergänze einen Schalter zwischen der zweiten Lampe und Minus. Tippe auf ihn. Welche Lampe reagiert?</li></ol><details><summary>Originalsimulation von PhET öffnen</summary><div id="framebox">'+button('load','PhET starten')+' <a href="'+phet+'" target="_blank" rel="noopener">In eigenem Fenster öffnen</a></div></details>'}
 else if(page<=4&&!(page===1&&plan))lab.querySelector('.drawing').outerHTML=scene;
}
function benchAction(a){
 if(a==='rotate'){viewAngle=viewAngle===.16?-.48:.16;return true}
 if(page!==5)return false;
 if(a.startsWith('pin')){const n=Number(a.slice(3));if(picked===null){picked=n;hint='Zweiten Anschluss wählen'}else{if(n!==picked&&!links.some(([x,y])=>(x===picked&&y===n)||(y===picked&&x===n)))links.push([picked,n]);picked=null;hint=''}return true}
 if(a.startsWith('flip')){const i=Number(a.slice(4));freeParts[i]=freeParts[i]==='S1'?'S0':'S1';return true}
 if(a==='addL'||a==='addS'){if(freeParts.length<6){freeParts.push(a==='addL'?'L':'S0');hint=''}else hint='Der Tisch hat sechs Plätze';return true}
 if(a==='unwire'){links.pop();picked=null;hint='';return true}
 if(a==='clearLab'){freeParts=['B','L'];links=[];picked=null;hint='';return true}return false
}
