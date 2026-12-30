import datetime as dt,json,re,time
from pathlib import Path
from urllib.request import Request,urlopen
from zoneinfo import ZoneInfo
base=Path(__file__).resolve().parent
stations=json.loads((base/'stations.json').read_text())
def summary(payload,now):
    rows=payload['departures']
    if not isinstance(rows,list) or payload.get('error'):raise ValueError('DBF response')
    total=known=late=cancel=parsed=0
    for row in rows:
        scheduled=row.get('scheduledDeparture')
        if not re.fullmatch(r'\d{1,2}:\d{2}',str(scheduled)):continue
        h,m=map(int,scheduled.split(':'))
        if not(0<=h<24 and 0<=m<60):continue
        parsed+=1
        if (60*h+m-60*now.hour-now.minute)%1440>=60:continue
        label=str(row.get('train') or row.get('trainType') or '')
        if not re.match(r'^(ICE|IC|EC)(?=\s|\d|$)',label):continue
        total+=1
        if any(str(row.get(k)).lower() in ('true','1') for k in ('isCancelled','departureCancelled','isDepartureCancelled')):
            cancel+=1
        elif str(row.get("missingRealtime")).lower() not in ("true","1") and re.fullmatch(r'[+-]?\d+',str(row.get('delayDeparture'))):
            known+=1
            late+=int(row['delayDeparture'])>=6
    if rows and not parsed:raise ValueError('No valid scheduledDeparture')
    return [total,known,late,cancel]

def fetch(eva):
    url=f'https://dbf.finalrewind.org/{eva}.json?version=3&no_related=1'
    with urlopen(Request(url,headers={'Accept':'application/json','User-Agent':'ACUS-Rail-Dashboard/1.0'}),timeout=10) as res:
        return json.load(res)

def main():
    now=dt.datetime.now(ZoneInfo('Europe/Berlin')).replace(second=0,microsecond=0)
    report={'time':now.isoformat(),'rows':{}}
    for _,_,_,eva,*rest in stations:
        try:report['rows'][eva]=summary(fetch(eva),now)
        except Exception as exc:print('::warning::DBF',eva,type(exc).__name__)
        time.sleep(1)
    if not report['rows']:print('::warning::DBF unavailable. Publishing historical data only.')
    (base/'site/rail-data.js').write_text('window.railData='+json.dumps([stations,report])+';')
    (base/'site/current.json').write_text(json.dumps(report))
if __name__=='__main__':main()
