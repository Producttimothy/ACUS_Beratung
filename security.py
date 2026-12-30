"""Read only public summary counts and clock times. Never publish raw rows."""
from html.parser import HTMLParser
from urllib.request import Request,urlopen
import re
URL='https://www.blocklist.de/en/statistics.html'
class Visible(HTMLParser):
    def __init__(self):
        super().__init__()
        self.chunks=[]
    def handle_data(self,data):
        self.chunks.append(data)
    def handle_starttag(self,tag,attrs):
        if tag=='img':
            alt=dict(attrs).get('alt','')
            if re.fullmatch('[A-Z]{2}',alt):self.chunks.append(alt)
def parse(text):
    p=Visible()
    p.feed(text)
    s=' '.join(' '.join(p.chunks).replace('|',' ').split())
    m=re.search(r'Top 10 attacking countries',s,re.I)
    if not m:raise ValueError('Missing country heading')
    section=re.split('Top 10 AS-Network',s[m.end():],flags=re.I)[0][:1100]
    pairs=re.findall(r'\b([A-Z]{2})\s+([0-9]+)\b',section)
    countries={code:int(n) for code,n in pairs}
    if len(countries)!=10 or not sum(countries.values()):raise ValueError('Incomplete table')
    latest=re.split(r'25 last IP-Address',s[:m.start()],flags=re.I)
    times=re.findall(r'\b(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\b',latest[-1])[:25] if len(latest)>1 else []
    return {'countries':sorted(countries.items(),key=lambda x:-x[1]),'times':times}
def read():
    with urlopen(Request(URL,headers={'User-Agent':'ACUS-Aggregate-View/1.0'}),timeout=15) as result:
        return parse(result.read().decode('utf-8','replace'))
