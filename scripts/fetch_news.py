import json, os, urllib.request, urllib.parse
from pathlib import Path
import bleach

def fetch():
    key=os.environ['MICROCMS_API_KEY']
    posts=[]
    while True:
        query=urllib.parse.urlencode({'limit':100,'offset':len(posts),'orders':'-publishedAt','fields':'id,publishedAt,title,category,eyecatch,body'})
        req=urllib.request.Request('https://lucklick.microcms.io/api/v1/news?'+query,headers={'X-MICROCMS-API-KEY':key})
        with urllib.request.urlopen(req,timeout=30) as res: data=json.load(res)
        batch=data['contents']
        for p in batch:
            p['body']=bleach.clean(p.get('body',''),tags=['p','br','h1','h2','h3','h4','h5','h6','strong','b','em','i','u','s','ul','ol','li','blockquote','pre','code','a','img','figure','figcaption','table','thead','tbody','tr','th','td','hr','div','span'],attributes={'a':['href','title'],'img':['src','alt','width','height'],'td':['colspan','rowspan'],'th':['colspan','rowspan']},protocols=['https','http','mailto'],strip=True)
        posts.extend(batch)
        if len(posts)>=data['totalCount']: break
        if not batch: raise RuntimeError('Incomplete response')
    (Path(__file__).resolve().parent.parent / 'data' / 'news-data.json').write_text(json.dumps({'contents':posts},ensure_ascii=False),encoding='utf-8')
if __name__=='__main__': fetch()
