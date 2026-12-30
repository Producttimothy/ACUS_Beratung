(()=>{
const de=document.documentElement.lang==='de',t=(a,b)=>de?a:b,$=id=>document.getElementById('pulse'+id);
const sites=[['INEX · Dublin',47,20,'www.inex.ie/ixp'],['BNIX · Brussels',51,23,'ixpmanager.bnix.net'],['FL-IX · Florida',28,35,'my.fl-ix.net']];
const coords={US:[22,29],CN:[79,31],DE:[53,22],IN:[72,39],BR:[35,57],VN:[80,43],FR:[50,26],IE:[47,20],IT:[54,27],RU:[77,15],GB:[49,19],KR:[85,30],JP:[88,30],NL:[51,21],CA:[21,19],ID:[83,53],AU:[87,64],ZA:[57,66],UA:[59,23],SG:[79,49],TW:[84,37],TH:[78,41],AR:[32,70],MX:[22,38],ES:[49,29],TR:[60,28],PL:[55,21],BD:[75,37],HK:[82,38],PK:[69,34],IR:[65,32],SE:[54,15],RO:[57,25],BG:[57,27],CH:[52,25],BE:[51,22],PH:[84,43],EG:[58,35],NG:[52,45],CO:[29,48],IL:[60,33],AE:[65,36],KZ:[69,23],FI:[57,14],CZ:[54,23],PT:[48,28],CL:[30,69],MY:[78,48],VE:[31,45]};
const names=new Intl.DisplayNames([de?'de':'en'],{type:'region'});
let feed=window.acusPulse,mode=1,active=0;
const fmt=v=>v.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:1});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches;
function pause(){
 $('Map').classList.toggle('still',paused);
 $('Pause').textContent=paused?t('Animation starten','Play animation'):t('Animation pausieren','Pause animation');
}
$('Pause').onclick=()=>{paused=!paused;pause()};pause();
function render(){
 const stats=feed.security||feed.archive;
 const areas=stats.countries.map(([code])=>[names.of(code)||code,...(coords[code]||[])]);
 const all=mode?areas:sites;
 const values=mode?stats.countries.map(r=>r[1]):feed.traffic.map(v=>v?.[0]??null);
 const max=Math.max(1,...(values||[]).filter(Number.isFinite));
 if(!Number.isFinite(values?.[active]))active=values?.findIndex(Number.isFinite)??-1;
 const time=Date.parse(feed.stamp),old=Date.now()-time>1800000;
 $('Time').textContent=(!feed.stamp||(mode&&!feed.security))?t('Archiv · 26.12.2026','Archive · 26 Dec 2026'):(old?t('Archiv','Archive'):t('Abruf','Retrieved'))+' · '+new Date(time).toISOString().slice(0,16).replace('T',' ')+' UTC';
 $('Recent').hidden=!mode||!stats.times.length;
 $('Recent').textContent=t('Jüngste Einträge · Uhrzeiten der Quelle: ','Recent entries · source clock: ')+stats.times.slice(0,5).join('   ·   ');
 $('Traffic').setAttribute('aria-pressed',!mode);$('Security').setAttribute('aria-pressed',!!mode);
 $('Box').classList.toggle('security',!!mode);
 $('Map').querySelectorAll('button').forEach(b=>b.remove());$('Rank').replaceChildren();
 $('Caption').textContent=mode?t('Gemeldete Angriffsquellen · Top 10 nach ASN/IP-Einträgen','Reported attack sources · Top 10 by ASN/IP entries'):t('Eingehender Verkehr an ausgewählten Internetknoten · Gbit/s','Inbound traffic at selected internet exchanges · Gbit/s');
 $('Note').textContent=mode?t('Die Karte zeigt die Länderzuordnung gemeldeter Netz- und IP-Einträge. Die Ringe stellen deren Anzahl dar. Daraus lassen sich weder einzelne Angriffe noch der Aufenthaltsort der Täter ableiten. Die Uhrzeiten stammen aus einer separaten Liste der jüngsten Meldungen.','Rings show reported network and IP entries by country. These counts do not identify individual attacks or the physical location of attackers. Times come from a separate list of recent reports.'):t('Die Ringe veranschaulichen die gemeldete Datenrate. Die Messpunkte stehen für einzelne Netzknoten und bilden nur einen Ausschnitt des Internetverkehrs ab.','Rings illustrate reported traffic rates. These exchanges represent a sample of Internet traffic.');
 $('Source').href=mode?'https://www.blocklist.de/en/statistics.html':'https://'+sites[Math.max(active,0)][3]+'/statistics/ixp';
 $('Source').textContent=mode?'blocklist.de ↗':sites[Math.max(active,0)][0]+' ↗';
 $('Total').textContent=mode?(values?fmt(values.reduce((a,b)=>a+b,0)):'–'):active>=0?fmt(values[active])+' Gbit/s':'–';
 $('Title').textContent=mode?t('Einträge der Top 10','Top 10 entries'):active>=0?sites[active][0]:t('Messwerte','Measurements');
 $('Detail').textContent=active<0?t('Keine Daten verfügbar.','Data unavailable.'):mode?areas[active][0]+' · '+fmt(values[active])+' · '+fmt(100*values[active]/values.reduce((a,b)=>a+b,0))+' %':t('Tagesmittel ','Daily average ')+fmt(feed.traffic[active][1])+t(' · Spitze ',' · Peak ')+fmt(feed.traffic[active][2])+' Gbit/s';
 $('Empty').hidden=active>=0;
 if(active<0)return;
 all.forEach(([name,x,y],i)=>{
 const v=values[i];
 const row=document.createElement('button');row.disabled=v==null;row.setAttribute('aria-pressed',i===active);
 row.innerHTML='<span>'+name+'</span><b>'+(v==null?'–':fmt(v))+'</b><i style="width:'+100*v/max+'%"></i>';
 row.onclick=()=>{active=i;render();$('Rank').children[i].focus({preventScroll:true})};
 $('Rank').append(row);
 if(!x||!v)return;
 const b=document.createElement('button');b.title=name+' · '+fmt(v);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===active);
 b.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+(25+Math.sqrt(v/max)*42)+'px;--delay:-'+i*.34+'s';
 b.onclick=()=>{active=i;render();$('Map').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})};$('Map').append(b)
 });
}
$('Traffic').onclick=()=>{mode=0;active=0;render()};
$('Security').onclick=()=>{mode=1;active=0;render()};
render();
async function refresh(){
 if(document.hidden)return;
 try{const res=await fetch('pulse.json',{cache:'no-store'});if(res.ok){const next=await res.json();if(next.stamp&&next.stamp!==feed.stamp){feed=next;render()}}}catch{}
}
if(!window.inPreview&&/^https?:$/.test(location.protocol)){setInterval(refresh,120000);refresh()}
})();
