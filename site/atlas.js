// Fixed illustrative data. All calculations stay in the browser.
(()=>{
const t=(a,b)=>de?a:b, city=$('#city'),metric=$('#metric'),month=$('#month'),play=$('#play');
const sites=[
 ['Hamburg',42,21,82,1.3],['Berlin',79,33,96,2.1],['Leipzig',65,47,51,3.8],
 [t('Köln','Cologne'),15,52,70,4.6],['Frankfurt',34,64,78,5.5],
 ['Stuttgart',39,81,75,1.9],[t('München','Munich'),62,86,105,4.1]
];
const names=t(['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']);
const data=sites.map(([name,x,y,base,phase],i)=>{
 city.add(new Option(name));
 const pin=document.createElement('button');
 pin.className='pin';pin.style.left=x+'%';pin.style.top=y+'%';
 pin.innerHTML='<span>'+name+'</span>';pin.onclick=()=>choose(i);
 $('#map').append(pin);
 return Array.from({length:12},(_,m)=>{
 const orders=Math.round(base*(.85+.023*m+.16*Math.sin(m*1.1+phase)+.08*Math.cos(m*2+phase)));
 const sales=orders*Math.round(900+i*88+180*Math.sin(phase+m*.82));
 return [sales,orders,Math.round(sales*(.19+.04*Math.cos(m+phase)))];
 })
});
const pins=[...document.querySelectorAll('.pin')];
let timer;
function choose(i){city.selectedIndex=city.selectedIndex===i+1?0:i+1;render()}
function render(){
 const k=metric.selectedIndex,m=+month.value,selected=city.selectedIndex-1;
 const fmt=n=>n.toLocaleString(t('de-DE','en-GB'))+(k===1?'':' €');
 const values=data.map(row=>row[m][k]);
 const series=names.map((_,j)=>selected<0?data.reduce((s,row)=>s+row[j][k],0):data[selected][j][k]);
 const max=Math.max(...series),min=Math.min(...series),v=series[m];
 $('#location').textContent=city.options[selected+1].text+' / '+names[m];
 $('#value').textContent=fmt(v);
 const change=m?(v/series[m-1]-1)*100:0;
 $('#delta').textContent=m?(change>=0?'↗ +':'↘ ')+change.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:1})+t(' % zum Vormonat','% vs previous month'):t('Jahresbeginn','Start of year');
 $('#delta').style.color=change>=0?'#ff83af':'#f4ccad';
 const pts=series.map((n,j)=>[14+j*34,94-(n-min)/(max-min||1)*78]);
 $('#trend').innerHTML='<svg viewBox="0 0 402 128" aria-hidden="true"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#ff83af" stop-opacity=".33"/><stop offset="1" stop-color="#ff83af" stop-opacity="0"/></linearGradient></defs><path fill="url(#wash)" d="M'+pts.join(' L')+' L388 106 H14 Z"/><polyline fill="none" stroke="#ff83af" stroke-width="2.5" points="'+pts.join(' ')+'"/>'+pts.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(m===j?6:3)+'" fill="'+(m===j?'white':'#ff83af')+'"/><text x="'+x+'" y="122" font-size="12" text-anchor="middle" fill="#c1cfe0">'+names[j]+'</text>').join('')+'</svg>';
 $('#trend').setAttribute('aria-label',series.map((n,j)=>names[j]+' '+fmt(n)).join(', '));
 const scale=Math.max(...data.flat().map(a=>a[k]));
 $('#ranking').replaceChildren();
 values.map((n,i)=>({n,i})).sort((a,b)=>b.n-a.n).forEach(({n,i})=>{
 const pin=pins[i],label=sites[i][0],value=fmt(n);
 pin.style.setProperty('--diameter',Math.sqrt(n/scale)*12+'%');
 pin.setAttribute('aria-pressed',selected===i);pin.title=label+' · '+value;pin.setAttribute('aria-label',pin.title);
 const row=document.createElement('button');row.className='rank';row.setAttribute('aria-pressed',selected===i);
 row.innerHTML='<span>'+label+'</span><i style="--width:'+n/scale*100+'%"></i><span>'+value+'</span>';
 row.onclick=()=>{choose(i);$('#ranking').querySelectorAll('button')[values.map((n,j)=>j).sort((a,b)=>values[b]-values[a]).indexOf(i)].focus({preventScroll:true})};
 $('#ranking').append(row)
 });
 const best=values.indexOf(Math.max(...values)),name=sites[selected<0?best:selected][0];
 const monthName=new Intl.DateTimeFormat(t('de-DE','en-GB'),{month:'long'}).format(new Date(2025,m,1));
 const nums=selected<0?[0,1,2].map(j=>data.reduce((acc,row)=>acc+row[m][j],0)):data[selected][m];
 const money=n=>n.toLocaleString(t('de-DE','en-GB'))+' €';
 const margin=(100*nums[2]/nums[0]).toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:1});
 const where=selected<0?t('alle sieben Standorte zusammen','the seven locations together'):name;
 const lead=selected<0?t(' Beim Vergleich nach '+['Umsatz','Auftragszahl','Rohertrag'][k]+' liegt '+name+' mit '+fmt(values[best])+' vorn.',' '+name+' leads on '+['revenue','orders','gross profit'][k]+' with '+fmt(values[best])+'.'):t(' Der durchschnittliche Auftragswert beträgt '+money(Math.round(nums[0]/nums[1]))+'.',' The average order value is '+money(Math.round(nums[0]/nums[1]))+'.');
 $('#salesStory').textContent=t('Im '+monthName+' 2025 '+(selected<0?'erzielten ':'erzielte ')+where+' mit '+nums[1]+' Aufträgen einen Umsatz von '+money(nums[0])+'. Nach Abzug der Warenkosten blieben '+money(nums[2])+' Rohertrag. Das entspricht einer Marge von '+margin+' %.','In '+monthName+' 2025, '+where+' generated '+money(nums[0])+' in revenue from '+nums[1]+' orders. Gross profit was '+money(nums[2])+', a margin of '+margin+'%.')+lead;
 $('#date').textContent=names[m]+' 2025';month.setAttribute('aria-valuetext',$('#date').textContent)
}
function stop(){clearInterval(timer);timer=null;play.textContent='▶ '+t('Abspielen','Play')}
play.onclick=()=>{if(timer)return stop();play.textContent='Ⅱ Pause';timer=setInterval(()=>{month.value=(+month.value+1)%12;render()},1600)};
month.oninput=()=>{stop();render()};metric.onchange=city.onchange=render;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
render();
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe($('#demo'));
})();
