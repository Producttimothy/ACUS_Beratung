"""Public status data, regional locations only. No account or API token."""
import json,re
from pathlib import Path
from urllib.request import urlopen
from datetime import datetime
site=Path(__file__).parent/'site'
URL='https://www.cloudflarestatus.com/api/v2/components.json'
regions=['North America','Latin America & the Caribbean','Europe','Africa','Middle East','Asia','Oceania']
def extract(data):
    groups={c['id']:regions.index(c['name']) for c in data['components'] if c['group'] and c['name'] in regions}
    rows=[]
    for c in data['components']:
        if c['group'] or c.get('group_id') not in groups:continue
        name=re.sub(r' - \(([A-Z]{3})\)$',r' · \1',c['name'])
        rows.append([groups[c['group_id']],name,c['status']])
    if len(set(r[0] for r in rows))!=7:raise ValueError('Missing regions')
    stamp=data['page']['updated_at']
    datetime.fromisoformat(stamp.replace('Z','+00:00'))
    return dict(stamp=stamp,rows=sorted(rows))
def save(report):
    raw=json.dumps(report,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c')
    (site/'network.json').write_text(raw)
    (site/'network-data.js').write_text('window.acusNetwork='+raw+';')
if __name__=='__main__':
    try:
        with urlopen(URL,timeout=20) as response:report=extract(json.load(response))
        save(report)
    except Exception as error:
        print('::warning::Cloudflare status unavailable, using bundled snapshot.',type(error).__name__)
