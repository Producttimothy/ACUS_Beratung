(()=>{
const [stations,forecast]=window.railData;
const q=id=>document.getElementById(id),t=(a,b)=>document.documentElement.lang==='de'?a:b;
let selected=2,current=false,feed=forecast;
const year=q('railYear'),mode=q('direction');
const palette=['#ff2579','#eb6492','#f19e9b','#d8ccbf','#d7eae7'];
const color=v=>palette[v<50?0:v<60?1:v<70?2:v<80?3:4];
const signed=v=>v>0?'+'+v:String(v).replace('-','−');
const pins=stations.map(([name,x,y],i)=>{
 const b=document.createElement('button');b.className='railPin';b.style.left=x+'%';b.style.top=y+'%';
 b.onclick=()=>{selected=i;draw()};q('germany').append(b);return b
});
const toggle=q('nowMode'),heading=toggle.closest('.rail').querySelector('.tag'),title=heading.textContent;
const source=q('forecast').nextElementSibling;
function draw(){
 const active=feed.time&&Object.keys(feed.rows).length;
 toggle.textContent=current?t('Jahresvergleich','Annual comparison'):t('Aktuelle Abfahrten','Current departures');
 heading.textContent=current?t('DBF · Abfahrtsprognosen','DBF · Departure forecasts'):title;
 year.hidden=mode.hidden=source.hidden=current;
 q('forecast').hidden=!current;
 q('history').hidden=current;
 q('railRank').previousElementSibling.textContent=current?t('Verspätet ab 6 Minuten','Delayed 6 min or more'):t('Pünktlichkeit im Vergleich','Punctuality comparison');
 if(current){
 const time=new Date(feed.time),old=Date.now()-time.getTime()>1800000;
 const row=i=>feed.rows[stations[i][3]];
 const rate=i=>row(i)?.[1]?Math.round(100*row(i)[2]/row(i)[1]):null;
 const label=i=>rate(i)===null?'–':rate(i)+' %';
 const tone=i=>rate(i)===null?'#90a5ae':rate(i)>=50?'#ff477a':rate(i)>0?'#f6ae9c':'#50f2d4';
 const stamp=active?(old?t('Archiv','Archive'):t('Abruf','Retrieved'))+' · '+time.toLocaleString(t('de-DE','en-GB'),{timeZone:'Europe/Berlin'})+' · Berlin':t('Noch keine aktuellen Daten verfügbar','Current data unavailable');
 q('nowTime').textContent=q('railDelta').textContent=stamp;
 q('board').href='https://dbf.finalrewind.org/'+stations[selected][3];
 q('station').textContent=stations[selected][0];
 q('railRate').textContent=label(selected);q('railRate').style.color=tone(selected);
 q('comp').textContent=t('Abfahrten mit mindestens 6 Minuten Verspätung','Departures delayed by 6 minutes or more');
 const r=row(selected);
 q('insight').textContent=r?t('Von '+r[0]+' gelisteten Abfahrten haben '+r[1]+' eine Zeitprognose. Davon sind '+r[2]+' mindestens sechs Minuten verspätet. Ausfälle: '+r[3]+'. Ohne Prognose: '+(r[0]-r[1]-r[3])+'.',r[1]+' of '+r[0]+' listed departures have forecasts. '+r[2]+' are at least six minutes late. Cancelled: '+r[3]+'. Missing: '+(r[0]-r[1]-r[3])+'.'):t('Für diesen Bahnhof liegt keine Meldung vor. Die externe Abfahrtstafel ist unten verlinkt.','No report for this station. See the external board below.');
 q('spread').textContent=t('Ein Strich bedeutet, dass keine verwertbare Prognose vorliegt.','A dash indicates no usable forecast.');
 q('railRank').replaceChildren();
 pins.forEach((pin,i)=>{
 pin.textContent=label(i);pin.style.setProperty('--tone',tone(i));pin.setAttribute('aria-pressed',selected===i);
 pin.title=stations[i][0]+' · '+label(i);pin.setAttribute('aria-label',pin.title);
 const b=document.createElement('button');b.setAttribute('aria-pressed',selected===i);
 b.innerHTML='<span>'+stations[i][0]+'</span><i style="width:'+(rate(i)||0)+'%;background:'+tone(i)+'"></i><b>'+label(i)+'</b>';
 b.onclick=()=>{selected=i;draw();q('railRank').children[i].focus({preventScroll:true})};q('railRank').append(b)
 });
 return
 }

 const y=year.selectedIndex,d=mode.selectedIndex,n=2015+y;
 const list=stations.map((s,i)=>({i,name:s[0],value:s[4+d][y]})).sort((a,b)=>b.value-a.value);
 const [name,x,z,eva,a,b]=stations[selected],v=stations[selected][4+d][y];
 pins.forEach((pin,i)=>{
 const value=stations[i][4+d][y];
 pin.textContent=value+'%';pin.style.setProperty('--tone',color(value));pin.setAttribute('aria-pressed',selected===i);
 pin.title=stations[i][0]+' · '+value+' %';pin.setAttribute('aria-label',pin.title)
 });
 q('station').textContent=name;
 q('railRate').textContent=v+' %';
 q('railRate').style.color=color(v);
 q('comp').textContent=(d?t('Pünktliche Abfahrten','On-time departures'):t('Pünktliche Ankünfte','On-time arrivals'))+' · '+n;
 const diff=b[y]-a[y],delta=v-stations[selected][4+d][y?y-1:9];
 q('insight').textContent=t('Am Bahnhof '+name+' waren '+n+' insgesamt '+a[y]+' % der Ankünfte und '+b[y]+' % der Abfahrten pünktlich. Die Differenz beträgt '+Math.abs(diff)+' Prozentpunkte.','At '+name+' in '+n+', '+a[y]+'% of arrivals and '+b[y]+'% of departures were on time. The gap was '+Math.abs(diff)+' percentage points.');
 q('railDelta').textContent=signed(delta)+t(' Prozentpunkte gegenüber ',' percentage points vs ')+(y?n-1:2024);
 q('history').innerHTML=stations[selected][4+d].map((val,i)=>'<button aria-pressed="'+(i===y)+'" aria-label="'+(2015+i)+', '+val+'%" style="--h:'+val+'%;--tone:'+color(val)+'"><strong>'+val+'</strong><span>’'+(15+i)+'</span></button>').join('');
 [...q('history').children].forEach((el,i)=>el.onclick=()=>{year.selectedIndex=i;draw();q('history').children[i].focus({preventScroll:true})});
 q('railRank').replaceChildren();
 for(const {i,name,value} of list){
 const row=document.createElement('button');row.setAttribute('aria-pressed',selected===i);
 row.innerHTML='<span>'+name+'</span><i style="width:'+value+'%;background:'+color(value)+'"></i><b>'+value+' %</b>';
 row.onclick=()=>{selected=i;draw();q('railRank').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
 q('railRank').append(row)
 }
 const spread=list[0].value-list[6].value;
 q('spread').textContent=t('Zwischen dem höchsten und dem niedrigsten Wert der sieben Bahnhöfe liegen '+spread+' Prozentpunkte.','The gap between the highest and lowest rates across these seven stations is '+spread+' percentage points.');

}
toggle.onclick=()=>{current=!current;draw()};
year.onchange=mode.onchange=draw;draw();
async function refresh(){
 if(document.hidden)return;
 try{
 const res=await fetch('current.json',{cache:'no-store'});
 if(res.ok){const next=await res.json();if(next.rows&&Date.parse(next.time)>=new Date(feed.time).getTime())feed=next}
 }catch{}
 if(current)draw()
}
if(!window.inPreview&&/^https?:$/.test(location.protocol)){setInterval(refresh,120000);document.addEventListener('visibilitychange',refresh);refresh()}
})();
