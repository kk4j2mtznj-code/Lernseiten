const root=document.querySelector('#app'),names=['','Der einfache Stromkreis','Leiter und Isolatoren','Schaltungen','Abschlusstest'],titles=[[],['Bauteile erkennen','Fehler finden','Kabel verbinden'],['Stoffe sortieren','Prüfkreis','Glühdraht'],['Pläne erkennen','Vorhersagen','Modellhaus']]
let unit=1,lv=0,s={},done={},bank,qs=[],ans=[],result=false,send='',locked=false
try{done=JSON.parse(localStorage.strom7||'{}')}catch{}
function save(){try{localStorage.strom7=JSON.stringify(done)}catch{}}
const btn=(name,action,cl='')=>'<button class="'+cl+'" onclick="'+action+'">'+name+'</button>',row=x=>'<div class="row">'+x+'</div>',tag=x=>'<span class="tag">'+x+'</span>',options=(a,f,sel=-1)=>a.map((v,i)=>btn(v,f+'('+i+')',sel===i?'sel':'')).join('')
function go(u,l=0){if(locked)return;unit=u;lv=u===4?3:l;history.replaceState(null,'','?kapitel='+u);s={idx:0,sel:-1,links:[],a:false,b:false,h:false,mode:0,chosen:-1,lit:false,msg:''};if(unit===3&&lv===2){s.a=s.b=true;s.mode=2}if(lv===3)quiz();render();window.scrollTo(0,0)}
function render(){
let cnt=[0,1,2,3].filter(i=>done[unit+'-'+i]).length
root.innerHTML='<header><nav><b class="brand"><img src="./favicon.svg" alt="">Stromlabor</b>'+['Stromkreis','Leiter','Schaltungen','Abschlusstest'].map((a,i)=>btn(a,'go('+(i+1)+')',unit===i+1?'sel':'')).join('')+'</nav></header><main><div class="top"><div>'+tag(unit===4?'Alle drei Kapitel':'Physik 7 &nbsp; / &nbsp; Kapitel 0'+unit)+'<h1>'+names[unit]+'</h1></div>'+(unit<4?'<div><small>'+cnt+' von 4 erledigt</small><progress max="4" value="'+cnt+'"></progress></div>':'')+'</div>'+(unit<4?'<div class="row tabs">'+[...titles[unit],'Exit-Ticket'].map((t,i)=>btn((done[unit+'-'+i]?'✓ ':'')+(i<3?'★'.repeat(i+1)+' ':'')+t,'go(unit,'+i+')',lv===i?'sel':'')).join('')+'</div>':'')+(lv===3?exam():activity())+'<footer>'+(unit<4?'<a target="_blank" rel="noopener" href="./loesung'+unit+'.pdf">Musterlösungen zum Arbeitsheft (PDF)</a>':'')+'<small>Dein Fortschritt bleibt auf diesem Gerät.</small></footer></main>'
}
const orange='#ff933f',mint='#7ce6cb',white='#e5ebf2'
const path=(d,col=white,w=4)=>'<path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" fill="none"/>',circle=(x,y,r=6,col=white,fill='#16181a')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+col+'" stroke-width="3" fill="'+fill+'"/>',txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>',svg=a=>'<svg viewBox="0 0 480 300" stroke-linecap="round" stroke-linejoin="round">'+a+'</svg>'
const hit=(x,y,i,name)=>'<g role="button" aria-label="'+name+'" tabindex="0" onclick="pick('+i+')" onkeydown="if(event.key===\'Enter\')pick('+i+')"><circle cx="'+x+'" cy="'+y+'" r="29" fill="transparent"/></g>'
const bulb=(x,y,on)=> (on?circle(x,y,45,'#ffb13a22','#ffb13a20')+circle(x,y,34,'#ffa32133','#ffa32144'):'')+circle(x,y,23,on?orange:white,on?'#ffc459':'#16181a')+path('M'+(x-16)+' '+(y-16)+'l32 32m-32 0l32 -32',on?'#38230d':white,3)
const bat=path('M60 52V139M37 139H83M47 155H73M60 155V250')+txt(24,141,'+')+txt(24,165,'–')
const sw=(x,y,on)=>path('M'+(x-27)+' '+y+'l54 '+(on?0:-26),on?mint:orange)+circle(x-27,y,5)+circle(x+27,y,5)
function base(on,light,gap=false){return bat+path('M60 52H213M267 52H418V250H60')+(gap?circle(213,52,7,orange)+circle(267,52,7,orange):sw(240,52,on))+bulb(418,150,light)}
const mats=['Kupfer','Glas','Graphit','Kunststoff','Trockenes Holz','Eisen'],conduct=[1,0,1,0,0,1],pins=[[60,139],[60,155],[213,52],[267,52],[418,127],[418,173]],parts=['Batterie','Schalter','Glühlampe','Leitung'],types=['UND','ODER','Reihe','Parallel']
function board(){
if(unit===1){
 if(!lv)return base(true,true)+[[60,147],[240,52],[418,150],[240,250]].map(([x,y],i)=>i===s.idx?circle(x,y,39,orange,'#ff932512')+txt(240,158,'Bauteil '+(i+1)+' / 4'):'').join('')
 if(lv===1)return bat+path('M60 52H213M267 52H418V250H60')+sw(240,52,s.a)+(s.b?'':path('M204 250H276','#16181a',10)+circle(204,250)+circle(276,250))+bulb(418,150,s.a&&s.b)+hit(240,52,0,'Schalter')+hit(240,250,1,'Kabel')
 let ends=[[60,110],[60,186],[183,52],[297,52],[418,98],[418,202]]
 return path('M60 110V139M37 139H83M47 155H73M60 155V186M183 52H213M267 52H297M418 98V202')+txt(25,139,'+')+txt(25,161,'–')+sw(240,52,s.a)+bulb(418,150,s.lit&&s.a)+s.links.map(([i,j])=>{let [x,y]=ends[i],[a,b]=ends[j];return path(i<2&&j>=4?'M'+x+' '+y+'H14V256H464V'+b+'H'+a:'M'+x+' '+y+'Q'+(i<2?95:394)+' 16 '+a+' '+b,mint,4)}).join('')+ends.map(([x,y],i)=>circle(x,y,10,orange,s.sel===i?orange:'#16181a')+hit(x,y,i,'Kontakt '+(i+1))).join('')+hit(240,52,6,'Schalter')
}
if(unit===2){
 if(lv===2){let pts=[[240,271],[195,213],[240,87],[300,195]]
 return path('M190 188C184 147 142 154 142 95C142 -12 338 -12 338 95C338 154 296 147 290 188Z','#c6d9e8')+path('M188 194H292V237H188ZM193 210L287 200M193 225L287 215M204 242L225 266H255L276 242','#909da9',5)+path('M240 269V175L195 115V87L208 75L221 95L234 75L247 95L260 75L273 95L285 86V119L269 150V195H300',s.idx===4?orange:white,4)+pts.map(([x,y],i)=>circle(x,y,14,s.links.includes(i)?mint:orange)+txt(x,y+6,'ABCD'[i])+hit(x,y,i,'Punkt '+'ABCD'[i])).join('')}
 return base(false,s.checked&&conduct[s.idx],true)+(s.checked?path('M213 52H267',conduct[s.idx]?mint:orange,9):'')+txt(240,145,mats[s.idx])+txt(240,177,s.checked?(conduct[s.idx]?'Lampe an':'Lampe aus'):'Probe '+(s.idx+1)+' / 6')
}
let m=s.mode,a=s.a,b=s.b,h=s.h,show=lv===2||s.checked
if(m<2)return bat+path('M60 250H418V52')+bulb(418,150,show&&(m?a||b:a&&b))+(m===0?path('M60 52H139M193 52H285M339 52H418')+sw(166,52,a)+sw(312,52,b)+txt(166,90,'A')+txt(312,90,'B'):path('M60 52H213M267 52H418M151 52V154H213M267 154H329V52')+sw(240,52,a)+sw(240,154,b)+circle(151,52)+circle(329,52)+txt(240,86,'A')+txt(240,190,'B'))
let main=lv===2?(path('M60 52H100M154 52H225')+sw(127,52,h)+txt(127,89,'H')):path('M60 52H225')
return bat+main+path('M225 52H418V250H60')+(m===3?path('M225 52V250')+circle(225,52)+circle(225,250):'')+bulb(225,m===3?151:52,show&&h&&a&&(m===3||b))+bulb(418,151,show&&h&&b&&(m===3||a))+txt(225,m===3?207:109,'L1')+txt(418,207,'L2')+(!a?txt(225,m===3?158:59,'×'):'')+(!b?txt(418,158,'×'):'')
}
function activity(){
let key=unit*10+lv,title,desc,controls='',hint='',i=s.idx
switch(key){
case 10:title='Was ist orange umkreist?';desc='Ordne die vier Bauteile im Schaltplan zu.';controls=row(options(parts,'pick'));break
case 11:title='Warum bleibt es dunkel?';desc='Finde beide Unterbrechungen. Tippe im Plan auf die Stellen oder nutze die Tasten.';controls=row(btn(s.a?'Schalter öffnen':'Schalter schließen','pick(0)')+btn(s.b?'Kabel lösen':'Kabel einsetzen','pick(1)'));break
case 12:title='Baue deinen Stromkreis';desc='Verbinde je zwei orange Kontakte durch Antippen. Nutze alle drei Bauteile. Schließe dann den Schalter.';controls=row(btn('Schalter betätigen','pick(6)')+btn('Kabel lösen','pick(7)'));break
case 20:case 21:title=lv?'Was zeigt die Prüflampe?':'Leiter oder Isolator?';desc=lv?'Sage erst das Ergebnis voraus. Prüfe dann die Probe im Modell.':'Ordne die sechs Proben ein. Wir betrachten trockene Stoffe und reinen Graphit.';controls=row(options(lv?['Lampe an','Lampe aus']:['Leiter','Isolator'],'pick',s.chosen))+(lv&&s.chosen>=0&&!s.checked?btn('Probe einsetzen','pick(2)','act'):'');break
case 22:title='Durch die Glühlampe';desc='Tippe die vier Punkte in der richtigen Reihenfolge an. Beginne am Fußkontakt und gehe über den Glühdraht zum Gewinde.';controls=row(options(['A','B','C','D'],'pick'))+'<p>Dein Weg &nbsp; '+s.links.map(x=>'ABCD'[x]).join(' · ')+'</p>';break
case 30:title='Welche Schaltung siehst du?';desc='Beachte, ob Schalter oder Lampen verbunden sind. Verfolge die Leitungen.';controls=row(options(types,'pick'));break
case 31:title=['UND · Beide Schalter','ODER · Zwei Wege','Reihe · L1 entfernt','Parallel · L1 entfernt'][i];desc=i<2?'Stelle die Schalter ein. Sage voraus, ob die Lampe leuchtet.':'Das kleine Kreuz markiert den Ausfall von L1. Leuchtet L2 noch?';controls=(!s.checked&&i<2?row(btn('A '+(s.a?'geschlossen':'offen'),'pick(2)')+btn('B '+(s.b?'geschlossen':'offen'),'pick(3)')):'')+row(options(['An','Aus'],'pick',s.chosen));break
case 32:title='Plane die Hausbeleuchtung';desc='L2 soll bei Ausfall von L1 weiterleuchten. H soll beide ausschalten. Wähle die Anordnung und teste beide Bedingungen.';controls=row(btn('Reihe','pick(2)',s.mode===2?'sel':'')+btn('Parallel','pick(3)',s.mode===3?'sel':''))+row(btn(s.h?'H öffnen':'H schließen','pick(0)')+btn(s.a?'L1 entfernen':'L1 einsetzen','pick(1)'));break
}
if(unit===3&&lv!==2&&!s.checked)hint='Planansicht · Leuchten noch ausgeblendet'
return '<div class="layout"><div class="figure">'+svg(board())+'<small>'+hint+'</small></div><div class="panel">'+tag('★'.repeat(lv+1)+' &nbsp; '+titles[unit][lv])+'<h2>'+title+'</h2><p>'+desc+'</p>'+controls+'<p role="status" class="'+(s.ok?'good':'warn')+'">'+s.msg+'</p>'+row(s.next?btn('Weiter','advance()','act'):s.finish?btn(lv===2?'Zum Exit-Ticket':'Nächste Stufe','go(unit,lv+1)','act'):'')+btn('Neu starten','go(unit,lv)')+'</div></div>'
}
function feedback(msg,yes=false,end=false){
 s.msg=msg;s.ok=yes;s.next=yes&&!end;s.finish=yes&&end
 if(s.finish){done[unit+'-'+lv]=1;save()}
}
function advance(){s.idx++;s.mode=s.idx;s.checked=false;s.next=false;s.msg='';s.chosen=-1;s.a=false;s.b=s.idx>=2;s.h=true;render()}
function pick(i){
let k=10*unit+lv,j=s.idx
if(s.next||s.finish&&![11,12,32].includes(k))return
switch(k){
case 10:feedback(i===j?['Die Batterie liefert die Spannung.','Der Schalter öffnet oder schließt den Weg.','Der Kreis mit Kreuz steht für die Glühlampe.','Die Leitung verbindet die Anschlüsse.'][j]:'Schau auf die Form des Zeichens. Versuche es noch einmal.',i===j,j===3);break
case 11:if(i)s.b=!s.b;else s.a=!s.a;feedback(s.a&&s.b?'Jetzt gibt es einen vollständigen Weg durch die Lampe.':'Der Weg ist noch unterbrochen. Verfolge beide Leitungen.',s.a&&s.b,true);break
case 12:
 if(i===7){s.links=[];s.sel=-1;s.lit=false;feedback('Alle Leitungen gelöst.');break}
 if(i===6)s.a=!s.a
 else if(s.links.flat().includes(i)){feedback('Dieser Anschluss ist bereits belegt.');break}
 else if(s.sel<0){s.sel=i;feedback('Tippe auf den Anschluss eines anderen Bauteils.');break}
 else{
 let a=s.sel;s.sel=-1
 if(Math.floor(a/2)===Math.floor(i/2)||s.links.some(pair=>pair.map(n=>Math.floor(n/2)).sort().join()===[a,i].map(n=>Math.floor(n/2)).sort().join())){feedback('Verwende einen freien Weg zu einem anderen Bauteil.');break}
 s.links.push([a,i].sort((a,b)=>a-b));s.lit=s.links.length===3
 }
 feedback(s.lit?(s.a?'Geschlossen! Alle drei Bauteile sind verbunden.':'Die Kabel sitzen. Was fehlt am Schalter?'):s.links.length+' von 3 Kabeln verbunden.',s.lit&&s.a,true);break
case 20:case 21:
 if(i<2){s.chosen=i;s.checked=false;if(lv){feedback('Prüfe deine Vorhersage.');break}}
 s.checked=!!lv;let ok=s.chosen===1-conduct[j]
 feedback(ok?(conduct[j]?'Richtig. Diese Probe lässt genug Strom fließen.':'Richtig. Diese Probe isoliert unter den gewählten Bedingungen.'):(lv?'Vergleiche das Ergebnis mit deiner Vorhersage und korrigiere sie.':'Tipp: Auch ein Nichtmetall kann leiten. Prüfe deine Zuordnung.'),ok,j===5);break
case 22:
 if([0,1,2,3][j]!==i){feedback('Folge der dünnen Leitung im Inneren.');break}
 s.links.push(i);s.idx++;s.msg=['Fußkontakt gefunden.','Weiter zum dünnen Glühdraht.','Jetzt zum Seitenkontakt.','Der Weg führt durch den Glühdraht zum Gewinde.'][j];s.ok=true;if(j===3)feedback(s.msg,true,true);break
case 30:feedback(i===j?['Beide Schalter liegen hintereinander.','Jeder Schalter hat einen eigenen Zweig.','Beide Lampen teilen sich einen Weg.','Jede Lampe hat einen eigenen Zweig.'][j]:'Zähle die Wege und prüfe die Bauteile.',i===j,j===3);break
case 31:
 if(i>1){if(i===2)s.a=!s.a;else s.b=!s.b;break}
 s.checked=true;s.chosen=i;let correct=(i===0)===[s.a&&s.b,s.a||s.b,false,true][j]
 feedback((correct?'Richtig. ':'Prüfe deine Wahl. ')+['Beide Schalter müssen geschlossen sein.','Ein geschlossener Schalter genügt.','Der einzige Weg ist unterbrochen.','L2 hat einen eigenen Weg.'][j],correct,j===3);break
case 32:
 if(i>=2){s.mode=i;s.h=false;s.a=true;s.proof=false}
 if(i===0)s.h=!s.h;if(i===1)s.a=!s.a
 if(s.mode===3&&s.h&&!s.a)s.proof=true
 let pass=!!s.proof&&s.a&&!s.h;
 feedback(pass?'Beide Bedingungen erfüllt. H liegt im gemeinsamen Weg.':s.proof?'Setze L1 wieder ein und öffne H.':!s.h?'Schließe H.':s.a?'Entferne jetzt L1.':'L2 ist ebenfalls aus. Ändere die Anordnung.',pass,true);break
}
render()
}
function shuffle(a){for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function quiz(){
 let v=done['v'+unit]===1?2:1;done['v'+unit]=v;save()
 let ids=unit===4?[0,6,12].flatMap(n=>shuffle([0,1,2,3,4,5]).slice(0,4).map(i=>n+i)):[0,1,2,3,4,5].map(i=>i+6*(unit-1))
 qs=ids.map(i=>({i,v,q:bank[i][v],order:shuffle([1,2,3]),weight:unit===4||i%6<2?1:2}));ans=[];result=false;send=''
}
function choose(j,n){if(result||locked)return;ans[j]=n;let el=document.getElementById('q'+j);el.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.textContent===qs[j].q[n]));document.getElementById('count').textContent=ans.filter(Boolean).length+' / '+qs.length+' beantwortet'}
async function submitTest(){
 if(locked)return
 let idx=qs.findIndex((q,j)=>!ans[j]);if(idx>=0){document.getElementById('count').textContent='Beantworte noch Frage '+(idx+1)+'.';document.getElementById('q'+idx).scrollIntoView({block:'center'});return}
 locked=true;send='Wird übertragen …';result=true;render();window.scrollTo(0,0)
 try{
 const r=await fetch('https://stromlabor-physik-7.jnwbr.chatgpt.site/abgabe',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({unit,answers:qs.map(({i,v},j)=>[i,v,ans[j]])}),signal:AbortSignal.timeout(12000)})
 if(!(await r.json()).ok)throw Error()
 send='Anonym abgegeben.';done[unit+'-3']=1;save()
 }catch{send='Keine Bestätigung. Deine Auswertung ist lokal sichtbar.'}
 locked=false;render()
}
function exam(){
 const max=unit===4?12:10,points=qs.reduce((n,q,j)=>n+(ans[j]===1?q.weight:0),0)
 const weak=qs.filter((q,j)=>ans[j]!==1)
 return '<section class="item">'+tag(unit===4?'Abschlusstest':'Exit-Ticket')+'<h2>'+(result?points+' / '+max+' Punkte':qs.length+' Fragen · '+max+' Punkte')+'</h2>'+(result?'<p role="status">'+send+'</p><p>'+(weak.length?'Übe noch einmal: '+weak.map(q=>bank[q.i][0]).join(', ')+'.':'Alle Antworten stimmen!')+'</p>'+(!locked?row(btn('Neue Runde','go(unit,3)','act')+(send.startsWith('Keine')?btn('Erneut senden','submitTest()'):'')+(weak.length?btn('Passende Übung','go('+[Math.floor(weak[0].i/6)+1,[2,1,1,0,0,2,0,0,1,1,2,0,1,1,1,1,2,2][weak[0].i]].join(',')+')'):unit<4?btn(unit===3?'Abschlusstest':'Nächstes Kapitel','go(unit+1)'):'')): ''):'<p>Wähle pro Frage eine Antwort. Jede Abgabe zählt als eigener Versuch. Gespeichert werden nur Tageswerte pro Thema, ohne Namen.</p>')+'</section>'+qs.map(({q,i,weight,order},j)=>'<article class="item" id="q'+j+'">'+tag('Frage '+(j+1)+' · '+weight+(weight===1?' Punkt':' Punkte'))+'<h2>'+q[0]+'</h2>'+(result?'<p class="'+(ans[j]===1?'good':'warn')+'">'+(ans[j]===1?'Richtig':'Deine Wahl')+' · '+q[ans[j]]+'</p>'+(ans[j]===1?'':'<b>Richtig ist: '+q[1]+'</b>')+'<p>'+q[4]+'</p>':order.map(n=>btn(q[n],'choose('+j+','+n+')',ans[j]===n?'sel':'')).join(''))+'</article>').join('')+(result?'':'<div class="item"><p id="count">0 / '+qs.length+' beantwortet</p>'+btn('Anonym abgeben','submitTest()','act')+'</div>')
}
fetch('./fragen.json').then(r=>r.json()).then(data=>{bank=data;let n=Number(new URLSearchParams(location.search).get('kapitel'));go([1,2,3,4].includes(n)?n:1)}).catch(()=>root.innerHTML='<main><h2>Das Laden ist fehlgeschlagen.</h2><button onclick="location.reload()">Erneut laden</button></main>')
