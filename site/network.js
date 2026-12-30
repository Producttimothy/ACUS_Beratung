(()=>{
const de=document.documentElement.lang==='de',t=(a,b)=>de?a:b,$=id=>document.getElementById('net'+id);
const regions=t(['Nordamerika','Lateinamerika & Karibik','Europa','Afrika','Naher Osten','Asien','Ozeanien'],['North America','Latin America & Caribbean','Europe','Africa','Middle East','Asia','Oceania']);
const labels=t(['In Betrieb','Wartung','Beeinträchtigt','Unbekannt'],['Operational','Maintenance','Disrupted','Unknown']);
const band=s=>s==='operational'?0:s==='under_maintenance'?1:['degraded_performance','partial_outage','major_outage'].includes(s)?2:3;
let data=window.acusNetwork,region=-1,page=0;
const pct=(a,b)=>b?(a*100/b).toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:1})+' %':'–';
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function select(i){region=i===region?-1:i;page=0;$('Query').value='';$('Type').selectedIndex=0;render()}
const controls=regions.map((name,i)=>{
 const map=node('button',''),row=node('button','');
 const [x,y]=[[19,31],[30,63],[49,23],[52,55],[61,40],[76,29],[86,74]][i];
 map.style.left=x+'%';map.style.top=y+'%';map.className='beacon';
 map.onclick=row.onclick=()=>select(i);$('Map').append(map);$('Bars').append(row);
 return [map,row]
});
const subset=()=>data.rows.filter(r=>region===-1||r[0]===region);
function list(){
 const term=$('Query').value.trim().toLowerCase(),type=$('Type').selectedIndex;
 const exact=term.length===3&&data.rows.some(r=>r[1].toLowerCase().endsWith(' · '+term));
 const rows=subset().filter(r=>(!type||band(r[2])===type-1)&&(exact?r[1].toLowerCase().endsWith(' · '+term):r[1].toLowerCase().includes(term))).sort((a,b)=>band(b[2])-band(a[2])||a[1].localeCompare(b[1]));
 const max=Math.max(0,Math.ceil(rows.length/6)-1);page=Math.min(max,page);
 $('List').replaceChildren();
 for(const [i,name,state] of rows.slice(page*6,page*6+6)){
 const row=node('div',''),badge=node('strong',labels[band(state)]);badge.className='tone'+band(state);
 row.append(node('b',name),node('span',regions[i]),badge);$('List').append(row)
 }
 if(!rows.length)$('List').append(node('p',t('Keine passenden Standorte.','No matching locations.')));
 $('Prev').disabled=!page;$('Next').disabled=page===max;
 $('Count').textContent=rows.length?t((page*6+1)+'–'+Math.min(rows.length,page*6+6)+' von '+rows.length,(page*6+1)+'–'+Math.min(rows.length,page*6+6)+' of '+rows.length):'0';
}
function render(){
 const local=subset(),counts=labels.map((_,j)=>local.filter(r=>band(r[2])===j).length);
 $('Scope').textContent=region<0?t('Weltweit','Worldwide'):regions[region];
 $('Time').textContent=t('Quellstand · ','Source time · ')+new Date(data.stamp).toISOString().slice(0,16).replace('T',' ')+' UTC'+(Date.now()-Date.parse(data.stamp)>3600000?t(' · Archiv',' · Archive'):'');
 $('Kpi').replaceChildren();
 [local.length,pct(counts[0],local.length),counts[1],counts[2]].forEach((value,i)=>{
 const n=node('div',[t('Standorte','Locations'),...labels][i]);n.append(node('b',value));$('Kpi').append(n)
 });
 controls.forEach(([map,row],i)=>{
 const all=data.rows.filter(r=>r[0]===i),values=labels.map((_,j)=>all.filter(r=>band(r[2])===j).length);
 const text=regions[i]+' · '+all.length+' · '+labels[0]+' '+pct(values[0],all.length);
 for(const btn of [map,row]){btn.setAttribute('aria-label',text);btn.title=text;btn.setAttribute('aria-pressed',region===i)}
 map.textContent=all.length;map.classList.toggle('alerting',values[2]>0);
 const bar=node('span','');values.forEach((v,j)=>{if(v){const line=node('i','');line.className='tone'+j;line.style.width=(100*v/all.length)+'%';bar.append(line)}});
 row.replaceChildren(node('b',regions[i]),node('small',pct(values[0],all.length)),bar)
 });
 const unknown=counts[3]? ' · '+labels[3]+' '+counts[3]:'';
 $('Explain').textContent=t(counts[0]+' von '+local.length+' Standorten melden regulären Betrieb. Wartungen werden separat gezählt. Die Quote ist eine Momentaufnahme, keine zeitliche Verfügbarkeit.',counts[0]+' of '+local.length+' locations report normal operations. Maintenance is counted separately. This snapshot does not measure uptime.')+unknown;
 list()
}
$('Reset').onclick=()=>select(-1);$('Query').oninput=$('Type').onchange=()=>{page=0;list()};
$('Prev').onclick=()=>{page--;list()};$('Next').onclick=()=>{page++;list()};
render();
async function refresh(){
 if(document.hidden)return;
 try{const res=await fetch('network.json',{cache:'no-cache'});if(res.ok){const next=await res.json();if(Array.isArray(next.rows)&&Date.parse(next.stamp)>Date.parse(data.stamp))data=next}}catch{}
 render()
}
if(!window.inPreview&&/^https?:$/.test(location.protocol)){setInterval(refresh,120000);refresh()}
})();
