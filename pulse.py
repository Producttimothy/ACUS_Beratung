"""Public aggregate counters only, independent failures and no credentials."""
import json, math, datetime as dt
from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
site=Path(__file__).parent/'site'
hosts=['www.inex.ie/ixp','ixpmanager.bnix.net','my.fl-ix.net']
def validate(stats):
    peak=dt.datetime.fromisoformat(stats['maxinat'].replace('Z','+00:00'))
    age=dt.datetime.now(dt.timezone.utc)-peak
    if not -300<=age.total_seconds()<=26*3600:raise ValueError('Stale day graph')
def get(url):
    with urlopen(Request(url,headers={'Accept':'application/json','User-Agent':'ACUS-Statistics/1.0'}),timeout=14) as res:
        return json.load(res)
def traffic(host):
    try:
        feed=get('https://'+host+'/grapher/ixp?id=1&type=json')
        s=feed['statistics']
        validate(s)
        values=[float(s[k]) for k in ('curin','averagein','maxin')]
        if not all(math.isfinite(x) and x>=0 for x in values) or not values[2]:raise ValueError()
        return [round(x/1e9,3) for x in values]
    except Exception as exc:
        print('::warning::',host,type(exc).__name__)
        return None

import security
def main():
    report={'stamp':dt.datetime.now(dt.timezone.utc).isoformat(),'security':None}
    with ThreadPoolExecutor(max_workers=3) as pool:report['traffic']=list(pool.map(traffic,hosts))
    try:report['security']=security.read()
    except Exception as exc:print('::warning::Security feed unavailable, using marked archive',type(exc).__name__)
    if report['security'] is None:report['archive']=json.loads((site/'archive.json').read_text())
    raw=json.dumps(report,allow_nan=False)
    (site/'pulse.json').write_text(raw)
    (site/'pulse-data.js').write_text('window.acusPulse='+raw+';')
if __name__=='__main__':main()
