'use strict';
const stations=[
 ['Stromkreis bauen','Bring die Lampe zum Leuchten','Eine Batterie hat zwei Pole. Die Glühlampe hat zwei Anschlüsse. Mit Kabeln kannst du aus diesen Teilen einen geschlossenen Weg bauen.','Kabelwerkstatt','S. 98–99'],
 ['Schaltplan lesen','Vom Aufbau zum Schaltplan','Ein Schaltplan zeigt, welche Teile verbunden sind. Jedes Bauteil hat ein Zeichen. So kannst du denselben Stromkreis auch dann erkennen, wenn die Kabel ganz anders liegen.','Planwerkstatt','S. 98–99'],
 ['Zwei Schalter','Wann geht das Licht an?','Ein geschlossener Schalter verbindet zwei Kontakte. Ein offener Schalter lässt eine Lücke. Untersuche, was zwei Schalter zusammen bewirken.','Schalterlabor','S. 100–102'],
 ['Zwei Lampen','Eine Lampe fällt aus','Die beiden Glühlampen sind gleich. In der Reihenschaltung liegen sie hintereinander. In der Parallelschaltung hat jede Lampe einen eigenen Zweig.','Lampenvergleich','S. 103'],
 ['Elektromagnet','Ein Kran mit Magnetkraft','Ein aufgewickelter Draht heißt Spule. Fließt Strom durch die Spule, wirkt sie wie ein Magnet. Auf dem Schrottplatz kann ein Kran so Eisen anheben.','Magnetkran','S. 106–107'],
 ['Freies Labor','Baue deine eigene Schaltung','Jetzt entscheidest du selbst, wo Batterie, Lampen und Kabel liegen. Lege eigene Kabel, ergänze Bauteile und teste deine Idee.','2D-Baulabor','Freies Bauen'],
 ['Üben','Prüfe dein Wissen','Wähle ein Niveau. Löse die Aufgaben und prüfe deine Antworten.','Training','Drei Niveaus'],
 ['Exit-Ticket','Was kannst du schon?','Beantworte fünf Fragen. Jede richtige Antwort gibt einen Punkt. Du kannst das Ticket wiederholen.','Exit-Ticket','5 Punkte']
];
const $=s=>document.querySelector(s),lab=$('#lab'),learn=$('#learn');
let page=0, selected=null,wires=[],message='',plan=false,planSwitch=false,mode=0,switches=[false,false],parallel=false,lamps=[true,true],power=false,core=false,level=0;
const nav=$('#nav');
stations.forEach(([label],i)=>{const b=document.createElement('button');b.innerHTML='<i>'+String(i+1).padStart(2,'0')+'</i>'+label;b.onclick=()=>go(i);nav.append(b)});
function go(i,scroll=true){page=i;const s=stations[i];$('#step').textContent='Lernpfad Stromkreise  /  '+(i+1)+' von 8';$('#title').textContent=s[1];$('#intro').textContent=s[2];$('#labtitle').textContent=s[3];$('#book').textContent=s[4];[...nav.children].forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));$('#prev').hidden=!i;$('#next').hidden=i===7;draw();if(scroll) window.scrollTo(0,0)}
$('#prev').onclick=()=>go(page-1);$('#next').onclick=()=>go(page+1);
const path=(d,c='#39463d',w=4)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const circle=(x,y,r,fill,stroke='#39463d')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="3"/>';
const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>';
const svg=(body,label)=>'<div class="drawing"><svg viewBox="0 0 540 240" role="group" aria-label="'+label+'">'+body+'</svg></div>';
const lamp=(x,y,on)=>circle(x,y,24,on?'#ffc36b':'#f8faf5')+path('M'+(x-16)+' '+(y-16)+'l32 32m-32 0l32 -32');
function bulbPicture(x,y,on){
 const glow=on?'#ffd373':'#e5e9db';
 return '<g transform="translate('+x+' '+y+')">'+(on?circle(0,-8,37,'#ffe9b6','none'):'')+'<rect x="-32" y="12" width="64" height="13" rx="4" fill="#454f47"/><path d="M-10 10c0-7-13-10-13-24a23 23 0 1 1 46 0c0 14-13 17-13 24Z" fill="'+glow+'" stroke="#535d51" stroke-width="3"/>'+path('M-6 10l-4-20 8 5 5-5 5 3-3 17','#9e602b',2)+path('M-10 10h20m-20 5h20','#566456',3)+'</g>';
}
const cell=()=>path('M70 46V109m0 12v72M52 109h36M60 121h20')+txt(41,104,'+')+txt(42,138,'−');
const lever=(x,y,on)=>circle(x,y,3,'#39463d')+circle(x+48,y,3,'#39463d')+path('M'+x+' '+y+'l48 '+(on?0:-22),'#af571f');
const button=(id,label,active)=>'<button data-act="'+id+'" '+(active===undefined?'':'aria-pressed="'+active+'" class="'+(active?'on':'')+'"')+'>'+label+'</button>';
const mission=t=>'<p class="mission"><b>Auftrag</b> · '+t+'</p>';
const controls=(...buttons)=>'<div class="controls">'+buttons.join('')+'</div>';
const status=t=>'<p class="status" role="status">'+t+'</p>';
const tabs=(items,current)=>'<div class="tabs">'+items.map((name,i)=>button('tab'+i,name,i===current)).join('')+'</div>';
const note=(t,h='Merke')=>'<div class="note"><strong>'+h+'</strong>'+t+'</div>';
const points=[[105,175],[435,175],[180,80],[360,80]],names=['Pluspol','Minuspol','Anschluss A','Anschluss B'];
function terminal(i){let [x,y]=points[i];return '<g class="terminal" role="button" tabindex="0" data-act="port'+i+'" aria-label="'+names[i]+'" aria-pressed="'+(selected===i)+'"><circle cx="'+x+'" cy="'+y+'" r="23" fill="transparent"/>'+circle(x,y,10,selected===i?'#ffac60':'white')+'</g>'}
function build(){
 const lit=wires.length===2;
 let body=path('M105 175H220m100 0H435M180 80H241m58 0h61')+'<rect x="220" y="152" width="100" height="46" rx="8" fill="#404c44"/><rect x="220" y="152" width="31" height="46" rx="6" fill="#ffb675"/>'+txt(235,181,'+')+'<text x="298" y="181" style="fill:white">−</text>'+bulbPicture(270,62,lit)+txt(270,17,'Glühlampe')+txt(270,222,'Batterie');
 for(const [a,b] of wires){let [x,y]=points[a],[u,v]=points[b];body+=path('M'+x+' '+y+' Q'+(a===0?36:504)+' 82 '+u+' '+v,a===0?'#b75820':'#31697b',6)}
 body+=txt(105,209,'Pluspol')+txt(435,209,'Minuspol')+txt(180,56,'A')+txt(360,56,'B')+points.map((_,i)=>terminal(i)).join('');
 lab.innerHTML=mission('Tippe auf einen Batteriepol und dann auf einen Lampenanschluss. Baue auch das zweite Kabel.')+svg(body,'Batterie und Glühlampe mit vier antippbaren Anschlüssen')+controls(button('undo','Kabel lösen'),button('reset','Neu bauen'))+status(message||(lit?'Die Lampe leuchtet. Der Weg ist geschlossen.':'Die Lampe ist aus. '+(wires.length?'Ein Kabel fehlt noch.':'Wähle zwei Anschlüsse für das erste Kabel.')));
 learn.innerHTML=note('Verfolge den Weg mit dem Finger: von einem Pol durch die Lampe bis zum anderen Pol. Eine Lücke unterbricht den ganzen Weg.');
}
function connect(i){
 if(selected===null){selected=i;message=names[i]+' gewählt. Tippe auf das andere Kabelende.';return}
 const a=Math.min(selected,i),b=Math.max(selected,i);selected=null;
 if(a===b)message='Auswahl aufgehoben.';
 else if(b<2)message='Stopp: Ein Kabel direkt zwischen den Batteriepolen wäre ein Kurzschluss. Verbinde die Batterie über die Lampe.';
 else if(a>1)message='Verbinde einen Lampenanschluss mit einem Batteriepol.';
 else if(wires.some(w=>w[0]===a||w[1]===b))message='Dieser Anschluss ist schon belegt. Nutze die beiden freien Anschlüsse.';
 else {wires.push([a,b]);message=''}
}
const iconData=[
 ['Leitung',path('M10 24H90')],['Batterie',path('M10 24h34m10 0h36M44 7v34m10-26v18')],['Glühlampe',path('M4 24h22m48 0h22')+lamp(50,24,false)],['Schalter',path('M5 30h18m48 0h24')+lever(23,30,false)],['Taster',path('M5 30h22m45 0h23M27 30l45 -12m-23 6v-13m-9 0h18')],['Motor',path('M6 24h22m44 0h22')+circle(50,24,22,'white')+txt(50,30,'M')],['Klingel',path('M4 32h32v-8h-7a21 21 0 0 1 42 0h-7v8h32')],['Generator',path('M6 24h22m44 0h22')+circle(50,24,22,'white')+txt(50,30,'G')],['Solarzelle',path('M4 28h40m10 0h42M44 12v32m10-25v18M20 3l12 10m-7-1 7 1-2-7m7-5 10 8m-7-1 7 1-2-7',undefined,2)],['Leuchtdiode',path('M4 30h34l0 -13 21 13-21 12v-12m22-13v25m0-12h34M61 14l10-9m-6 0h6v6m4 10 10-9m-6 0h6v6',undefined,2)]];
function switchTarget(action,label,pressed,x,y,width,height,art){
 return '<g role="button" class="terminal" tabindex="0" data-act="'+action+'" aria-label="'+label+'" aria-pressed="'+pressed+'">'+art+'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="transparent"/></g>';
}
function tapLever(x,y,on,action,label){
 return switchTarget(action,label,on,x-16,y-37,80,62,lever(x,y,on));
}
function changeover(x,end,state,action,label){
 const art=path('M'+x+' 193L'+end+' '+(state?209:139),'#af571f')+circle(end,139,3,'#39463d')+circle(end,209,3,'#39463d');
 return switchTarget(action,label+' · '+(state?'unten':'oben'),state,Math.min(x,end)-14,126,82,96,art);
}
function plans(){
 let schematic=cell()+path('M70 46h136m48 0h180v147H70')+tapLever(206,46,planSwitch,'switch','Schalter')+lamp(350,193,planSwitch);
 let physical=path('M137 166C55 211 32 50 177 62M225 62C365 6 488 36 421 133M421 181C455 238 251 227 197 166','#8a5a36')+'<rect x="127" y="145" width="81" height="43" rx="7" fill="#ffba78"/>'+txt(166,173,'+    −')+tapLever(177,62,planSwitch,'switch','Schalter')+lamp(421,157,planSwitch)+txt(169,214,'Batterie')+txt(203,103,'Schalter')+txt(421,100,'Lampe');
 lab.innerHTML=mission('Tippe auf den Schalter im Bild. Wechsle die Ansicht. Finde Batterie, Lampe und Schalter in beiden Bildern.')+tabs(['Aufbau','Schaltplan'],+plan)+svg(plan?schematic:physical,plan?'Schaltplan':'Versuchsaufbau')+controls(button('switch','Schalter '+(planSwitch?'öffnen':'schließen')))+status(planSwitch?'Geschlossen · Die Lampe leuchtet.':'Offen · Die Lampe ist aus.');
 learn.innerHTML=note('Beginne an einem Batteriepol. Zeichne Kabel als gerade Linien und Ecken im rechten Winkel. Setze Bauteile auf gerade Stücke. Markiere verbundene Abzweige mit einem Punkt.','So zeichnest du selbst')+'<details><summary>Die Schaltzeichen aus dem Buch</summary><div class="cards">'+iconData.map(([s,g])=>'<div><svg viewBox="0 -3 100 54" aria-hidden="true">'+g+'</svg><b>'+s+'</b></div>').join('')+'</div><p>Ein Taster schließt den Weg hier nur so lange, wie du ihn drückst. Ein Schalter bleibt in seiner Stellung.</p></details>';
}
function switchLab(){
 const [a,b]=switches,on=[a&&b,a||b,a===b][mode];
 let g=cell()+path('M70 46H460V193')+lamp(318,46,on);
 if(mode===0)g+=path('M70 193h83m48 0h95m48 0H460')+tapLever(153,193,a,'s0','Schalter S1')+tapLever(296,193,b,'s1','Schalter S2')+txt(177,224,'S1')+txt(320,224,'S2');
 if(mode===1)g+=path('M70 193h99V128h70m48 0h91v65h82M169 193h70m48 0h91')+tapLever(239,128,a,'s0','Schalter S1')+tapLever(239,193,b,'s1','Schalter S2')+circle(169,193,3,'#39463d')+circle(378,193,3,'#39463d')+txt(211,116,'S1')+txt(211,183,'S2');
 if(mode===2){g+=path('M70 193h85m53 -54h113m-113 70h113m53 -16h86')+changeover(155,208,a,'s0','Umschalter S1')+changeover(374,321,b,'s1','Umschalter S2');g+=txt(155,226,'S1')+txt(374,226,'S2')}
 let examples=['Beispiel Waschmaschine: Start ist nur möglich, wenn die Tür zu ist und der Startschalter betätigt wird.','Beispiel Klingel: An der Haustür und an der Wohnungstür gibt es je einen Taster. Jeder kann dieselbe Klingel auslösen. Im Modell zeigt die Lampe das Signal.','Beispiel Flur: Am Eingang schaltest du das Licht ein. Am anderen Ende schaltest du es wieder aus.'];
 lab.innerHTML=mission(['Schließe erst S1, dann S2. Öffne S1 wieder. Wann leuchtet die Lampe?','Schließe nur S2. Schließe dann auch S1. Was passiert, wenn beide geschlossen sind?','Schalte das Licht mit S1 um. Schalte es jetzt mit S2 zurück. Verfolge beide Verbindungswege.'][mode])+tabs(['UND','ODER','Wechsel'],mode)+svg(g,'Schaltplan mit zwei bedienbaren Schaltern')+controls(...switches.map((v,i)=>button('s'+i,'S'+(i+1)+' · '+(mode===2?(v?'unten':'oben'):(v?'geschlossen':'offen')),v)))+status(on?'Die Lampe leuchtet.':'Die Lampe ist aus.');
 learn.innerHTML=note(['Beide Schalter liegen auf demselben Weg. Beide müssen geschlossen sein.','Jeder Schalter liegt in einem eigenen Zweig. Ein geschlossener Schalter genügt. Beide zusammen gehen auch.','Jeder Umschalter wählt einen von zwei Wegen. Wählen beide denselben Weg, leuchtet die Lampe.'][mode])+ '<p>'+examples[mode]+'</p>';
}
function lampLab(){
 const active=lamps.map(v=>parallel?v:lamps.every(Boolean));
 let g=cell()+ (parallel?path('M70 46H438v38m0 60v49H70M263 46v38m0 60v49')+circle(263,46,3,'#39463d')+circle(263,193,3,'#39463d'):path('M70 46h137m60 0h77m60 0h34v147H70'));
 const coords=parallel?[[263,114],[438,114]]:[[237,46],[374,46]];
 coords.forEach(([x,y],i)=>{if(lamps[i])g+=lamp(x,y,active[i])+ (parallel?path('M'+x+' '+(y-30)+'v6m0 48v6'):path('M'+(x-30)+' '+y+'h6m48 0h6'));else for(let t of [-30,30])g+=circle(x+(parallel?0:t),y+(parallel?t:0),3,'#39463d');g+=txt(x+(parallel?-42:0),y+(parallel?5:58),'L'+(i+1))});
 lab.innerHTML=mission('Drehe L1 heraus. Beobachte L2. Wechsle die Schaltung und vergleiche.')+tabs(['Reihe','Parallel'],+parallel)+svg(g,'Zwei Lampen in '+(parallel?'Parallelschaltung':'Reihenschaltung'))+controls(...lamps.map((v,i)=>button('l'+i,'L'+(i+1)+(v?' herausdrehen':' eindrehen'))))+status(active.map((v,i)=>'L'+(i+1)+(v?' leuchtet':' ist aus')).join(' · '));
 learn.innerHTML=note(parallel?'Jede Lampe hat einen eigenen Weg zur Batterie und zurück. Fehlt L1, ist der Weg durch L2 immer noch geschlossen. So können Lampen in verschiedenen Zimmern unabhängig leuchten.':'Es gibt nur einen Weg. Fehlt eine Lampe, hat dieser Weg eine Lücke. Dann bleiben beide Lampen dunkel.');
}
function magnet(){
 let g=cell()+path('M70 46h78m48 0h165v42M70 193h118v-82h30')+tapLever(148,46,power,'power','Stromschalter');
 if(core)g+='<rect x="212" y="88" width="160" height="34" rx="5" fill="#959e99"/>';
 for(let x=218;x<354;x+=12)g+=path('M'+x+' 111q4 -52 13 -15q8 53 -1 15','#b46331',4);
 g+=path('M350 111q11 28 11 -23','#b46331')+txt(290,63,core?'Spule mit Eisenkern':'Spule ohne Eisenkern');
 for(let i=0;i<5;i++){let x=235+i*26,y=power&&(core||i===2)?139:199;g+=path('M'+x+' '+y+'l8 13m-13-10 10-6','#56635a',4)}
 lab.innerHTML=mission('Schalte den Strom ein. Schiebe den Eisenkern hinein. Beobachte die Eisenteile und schalte den Strom wieder aus.')+svg(g,'Spule, Eisenkern und angezogene Eisenteile im Modell')+controls(button('power','Strom '+(power?'ausschalten':'einschalten')),button('core','Eisenkern '+(core?'herausziehen':'einschieben')))+status(power?(core?'Stärkere Magnetwirkung · Der Kran hält mehr Eisenteile.':'Schwächere Magnetwirkung · Die Spule hebt im Modell ein Eisenteil.'):'Strom aus · Die Eisenteile liegen unten.');
 learn.innerHTML=note('Ein Eisenkern verstärkt die magnetische Wirkung der Spule. Schaltet der Kranführer den Strom aus, lässt der Kran die Last los. Ein Dauermagnet zieht Eisen auch ohne Strom an.')+'<details><summary>Wie wirkt das Eisen?</summary><p>Im Eisen gibt es winzige magnetische Bereiche. Das Feld der Spule richtet viele davon in dieselbe Richtung aus. Dadurch wird der Magnet stärker.</p></details>';
}
const phet='https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_de.html';
function freeLab(){lab.innerHTML=mission('Wähle „Einführung“. Baue eine Batterie und zwei Lampen in Reihe auf. Baue danach so um, dass eine Lampe auch ohne die andere leuchtet.')+'<div class="pad" id="framebox">'+button('load','PhET-Labor starten')+' <a href="'+phet+'" target="_blank" rel="noopener">In eigenem Fenster öffnen ↗</a></div>';learn.innerHTML=note('Ziehe die Kabelenden auf die Anschlüsse. Zum Trennen tippst du auf die Verbindung. Vergleiche deinen Aufbau mit dem Schaltplan aus Station 4.','Bautipp')+'<details><summary>Zusatzauftrag · Ein Schaltungsplakat</summary><p>Wähle eine Schaltung. Gib deinem Plakat ihren Namen als Überschrift. Zeichne den Schaltplan groß in die Mitte. Schreibe darunter, wann die Lampe leuchtet. Ergänze ein Beispiel aus dem Alltag.</p></details>'}
const sets=[
 [
 ['Wann leuchtet eine Glühlampe an der Batterie?',['Wenn ein Kabel die Lampe berührt.','Wenn beide Pole über die Lampe verbunden sind.','Wenn beide Kabel am gleichen Pol sitzen.'],1,'Die Lampe braucht einen geschlossenen Weg zwischen beiden Polen.'],
 ['Welches Zeichen steht für die Glühlampe?',['Ein Kreis mit einem Kreuz.','Zwei Striche neben­einander.','Ein Kreis mit einem M.'],0,'Das Kreuz im Kreis steht für die Glühlampe.'],
 ['Was verstärkt die magnetische Wirkung einer Spule?',['Ein Papierkern.','Ein Holzkern.','Ein Eisenkern.'],2,'Eisen verstärkt die Magnetwirkung der Spule.']
 ],[
 ['Bei einer UND-Schaltung ist nur S1 geschlossen. Was passiert?',['Die Lampe leuchtet.','Die Lampe bleibt aus.','Die Lampe blinkt.'],1,'S2 unterbricht den einzigen Weg.'],
 ['Beide Schalter einer ODER-Schaltung sind geschlossen. Du öffnest S1. Was passiert?',['Die Lampe bleibt an.','Die Lampe geht aus.','Die Batterie ist leer.'],0,'Der Weg über S2 bleibt geschlossen.'],
 ['Zwei Lampen sind in Reihe geschaltet. L1 wird herausgedreht. Was macht L2?',['Sie wird heller.','Sie leuchtet weiter.','Sie erlischt.'],2,'Beide Lampen liegen auf demselben Weg.']
 ],[
 ['Im Flur ist das Licht an. Du legst erst den einen, dann den anderen Wechselschalter um. Wie ist das Licht jetzt?',['Aus.','An.','Nur noch schwach.'],1,'Jeder Wechsel ändert den Zustand: erst aus, dann wieder an.'],
 ['Zwei Lampen liegen parallel. Ein Schalter soll beide ausschalten. Wo muss er sitzen?',['Im Zweig von L1.','Im Zweig von L2.','In der gemeinsamen Leitung.'],2,'Beide Stromwege führen durch die gemeinsame Leitung.'],
 ['Eine Klingel soll von zwei Türen aus läuten. Wie verbindest du die beiden Taster?',['Parallel, damit jeder einen Weg schließen kann.','In Reihe, damit beide am selben Weg liegen.','Nur einen Taster mit der Klingel verbinden.'],0,'Die Klingel soll schon bei einem einzigen Tastendruck läuten.']
 ],[
 ['Von der Batterie führt nur ein Kabel zur Glühlampe. Was fehlt?',['Ein zweiter Weg vom anderen Lampenanschluss zum anderen Pol.','Eine stärkere Batterie.','Ein zweites Kabel zum selben Pol.'],0,'Beide Anschlüsse der Lampe und beide Pole der Batterie gehören zum geschlossenen Weg.'],
 ['Was bedeutet ein Punkt an einer Abzweigung im Schaltplan?',['Hier ist der Schalter offen.','Hier sind die Leitungen verbunden.','Hier sitzt die Lampe.'],1,'Der Punkt markiert die Verbindung der Leitungen.'],
 ['Eine Lampe leuchtet, wenn S1 oder S2 oder beide geschlossen sind. Welche Schaltung ist das?',['UND-Schaltung.','Wechselschaltung.','ODER-Schaltung.'],2,'Bei der ODER-Schaltung reicht ein geschlossener Weg.'],
 ['Zwei Lampen sind parallel geschaltet. L1 fällt aus. Was beobachtest du?',['Beide Lampen erlöschen.','L2 leuchtet weiter.','L2 blinkt.'],1,'L2 hat einen eigenen geschlossenen Weg.'],
 ['Wie legt der Magnetkran seine Eisenlast ab?',['Er schaltet den Strom in der Spule aus.','Er schiebt mehr Eisen in die Spule.','Er schließt einen zweiten Schalter parallel.'],0,'Ohne Spulenstrom fällt die Magnetwirkung des Krans weg.']
 ]];
let attempt;
function quiz(){
 const exit=page===7,questions=sets[exit?3:level];
 learn.innerHTML='';lab.innerHTML=(exit?'':tabs(['★ Erkennen','★★ Vorhersagen','★★★ Anwenden'],level))+'<form class="pad" id="quiz">'+questions.map(([q,options],i)=>'<fieldset><legend>'+(i+1)+'. '+q+'</legend>'+options.map((opt,j)=>'<label class="choice"><input required type="radio" name="q'+i+'" value="'+j+'"> '+opt+'</label>').join('')+'<div class="why"></div></fieldset>').join('')+'<button class="primary">'+(exit?'Ticket auswerten':'Antworten prüfen')+'</button></form><div id="result" aria-live="polite"></div>';
 $('#quiz').onsubmit=e=>{e.preventDefault();const form=e.currentTarget,fields=[...form.querySelectorAll('fieldset')],data=new FormData(form);
 const bits=questions.map((q,i)=>Number(Number(data.get('q'+i))===q[2]));fields.forEach((f,i)=>{f.disabled=true;f.querySelector('.why').textContent=(bits[i]?'✓ Richtig. ':'Noch einmal anschauen. ')+questions[i][3]});form.querySelector('button').hidden=true;
 $('#result').innerHTML=status(bits.reduce((a,b)=>a+b,0)+' von '+questions.length+' Punkten')+controls(...(exit?[button('send','Anonym abgeben')]:[]),button('again','Noch einmal üben'));
 if(exit)attempt={id:crypto.randomUUID(),bits:bits.join('')};};
}
async function submitTicket(btn){
 btn.disabled=true;btn.textContent='Wird abgegeben …';
 try{const r=await fetch('https://physik-8a-stromkreise-exit.jnwbr.chatgpt.site/abgabe',{method:'POST',body:new URLSearchParams({versuch:attempt.id,punkte:attempt.bits})});
 if(!r.ok||await r.text()!=='gespeichert')throw Error();btn.textContent='✓ Anonym abgegeben'}catch{btn.disabled=false;btn.textContent='Abgabe fehlgeschlagen · Erneut versuchen'}
}
function draw(){[build,plans,switchLab,lampLab,magnet,freeLab,quiz,quiz][page]();if(page===5 && typeof showBench==='function')showBench()}
function activate(action,el){
 if(action==='send'){submitTicket(el);return}
 if(action==='load'){$('#framebox').insertAdjacentHTML('beforebegin','<iframe allowfullscreen title="PhET – Stromkreise schalten" src="'+phet+'"></iframe>');el.remove();return}
 if(typeof benchAction==='function' && benchAction(action)){draw();return}
 if(action.startsWith('port'))connect(Number(action.slice(4)));
 else if(action==='undo'){wires.pop();selected=null;message=''}
 else if(action==='reset'){wires=[];selected=null;message=''}
 else if(action==='switch')planSwitch=!planSwitch;
 else if(action==='power')power=!power;
 else if(action==='core')core=!core;
 else if(action.startsWith('tab')){const i=Number(action.slice(3));if(page===1)plan=Boolean(i);if(page===2){mode=i;switches=[false,false]}if(page===3)parallel=Boolean(i);if(page===6)level=i}
 else if(/^s[01]$/.test(action)){const i=Number(action[1]);switches[i]=!switches[i]}
 else if(/^l[01]$/.test(action)){const i=Number(action[1]);lamps[i]=!lamps[i]}
 draw();const replacement=lab.querySelector(el.tagName.toLowerCase()+'[data-act="'+action+'"]');if(replacement)replacement.focus({preventScroll:true});
}
lab.onclick=e=>{const el=e.target.closest('[data-act]');if(el)activate(el.dataset.act,el)};
lab.onkeydown=e=>{const el=e.target.closest('g.terminal');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();activate(el.dataset.act,el)}};
document.querySelector('.source').onclick=()=>$('#quellen').open=true;
go(0,false);
