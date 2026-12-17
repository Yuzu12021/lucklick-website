(async()=>{
const siteRoot = new URL("../../", document.currentScript.src);
const archive=document.getElementById('archiveList'), home=document.querySelector('#news .news-list'), detail=document.getElementById('articleDetail'), hero=document.getElementById('heroNewsLink');
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const date=p=>new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(p.publishedAt)).replaceAll('/','.');
const kind=p=>({'お知らせ':'info','イベント':'event','ブログ':'blog'}[p.category?.[0]]||'info');
const category=p=>{const e=make('span',p.category?.join(' / ')||'お知らせ','news-category');e.dataset.kind=kind(p);return e};
const url=p=>new URL('news/detail.html?id='+encodeURIComponent(p.id),siteRoot).href;
const row=p=>{const li=make('li'),a=make('a'),t=make('time',date(p));a.href=url(p);t.dateTime=p.publishedAt;li.dataset.kind=kind(p);a.append(t,category(p),make('span',p.title,'news-entry-title'),make('span','→','news-arrow'));li.append(a);return li};
const show=(el,msg)=>{if(el)el.replaceChildren(make(el===detail?'p':'li',msg))};
try{
const r=await fetch(new URL('data/news-data.json',siteRoot),{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);const {contents:posts}=await r.json();if(!Array.isArray(posts))throw Error('Invalid data');
if(home){home.replaceChildren(...posts.slice(0,4).map(row));if(!posts.length)show(home,'現在お知らせはありません。');}
if(hero&&posts.length){hero.href=url(posts[0]);hero.textContent=posts[0].title+' ↗';}
if(archive){let filter='all',page=1;const buttons=[...document.querySelectorAll('[data-filter]')],prev=document.getElementById('prevPage'),next=document.getElementById('nextPage');function render(){const matches=posts.filter(p=>filter==='all'||kind(p)===filter),pages=Math.max(1,Math.ceil(matches.length/5));page=Math.max(1,Math.min(page,pages));archive.replaceChildren(...matches.slice((page-1)*5,page*5).map(row));if(!matches.length)show(archive,'該当する記事はありません。');document.getElementById('resultCount').textContent=matches.length+'件';document.getElementById('pageNumber').textContent=page+' / '+pages;prev.disabled=page===1;next.disabled=page===pages;}buttons.forEach(b=>b.onclick=()=>{filter=b.dataset.filter;page=1;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};render();}
if(detail){const p=posts.find(p=>p.id===new URLSearchParams(location.search).get('id'));if(!p){show(detail,'記事が見つかりませんでした。');return;}document.title=p.title+' | LuckLick';const t=make('time',date(p));t.dateTime=p.publishedAt;detail.append(t,category(p),make('h2',p.title));if(p.eyecatch?.url){const img=make('img',null,'article-eyecatch');img.src=p.eyecatch.url;img.alt='';detail.append(img);}const body=make('div',null,'article-body');body.innerHTML=p.body;detail.append(body);}
}catch(e){console.error('News load failed',e);[home,archive,detail].forEach(el=>show(el,'お知らせを取得できませんでした。時間をおいて再度お試しください。'));if(archive){document.getElementById('resultCount').textContent='取得できませんでした';for(const id of ['prevPage','nextPage'])document.getElementById(id).disabled=true;}}
})();
