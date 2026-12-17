
const menuButton=document.getElementById('menuButton');
const globalMenu=document.getElementById('globalMenu');
const menuOverlay=document.getElementById('menuOverlay');
const topRibbon=document.getElementById('topRibbon');
const menuLinks=[...globalMenu.querySelectorAll('a')];
function setMenu(open){
  for(const el of [menuButton,globalMenu,menuOverlay]) el.classList.toggle('is-open',open);
  document.body.classList.toggle('menu-open',open);
  globalMenu.inert=!open;
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');
  menuButton.querySelector('.menu-label').textContent=open?'Close':'Menu';
  document.querySelector('main').inert=open;
  if(!open) menuButton.focus();
}
menuButton.addEventListener('click',()=>setMenu(globalMenu.inert));
menuOverlay.addEventListener('click',()=>setMenu(false));
menuLinks.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(globalMenu.inert)return;if(e.key==='Escape')setMenu(false);if(e.key==='Tab'){if(e.shiftKey&&document.activeElement===menuButton){e.preventDefault();menuLinks.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===menuLinks.at(-1)){e.preventDefault();menuButton.focus()}}});

const posts=[{"id": "2026-11-28", "kind": "info", "category": "お知らせ", "title": "12月の営業日について", "body": "12月の営業日についてご案内いたします。年末年始の営業予定は決まり次第お知らせします。"}, {"id": "2026-11-25", "kind": "event", "category": "イベント", "title": "クリスマスイベント開催のお知らせ", "body": "愛犬と一緒に楽しめるクリスマスイベントを企画中です。詳細は後日ご案内します。"}, {"id": "2026-11-20", "kind": "blog", "category": "ブログ", "title": "今日のLuckLickのわんちゃんたち", "body": "今日もわんちゃんたちがドッグランで楽しく過ごしてくれました。"}, {"id": "2026-11-15", "kind": "info", "category": "お知らせ", "title": "冬季のドッグランご利用について", "body": "寒い季節も愛犬と楽しい時間をお過ごしください。"}, {"id": "2026-11-10", "kind": "blog", "category": "ブログ", "title": "愛犬と楽しむカフェタイム", "body": "遊んだあとはカフェでゆっくり。愛犬とくつろぎのひとときを。"}, {"id": "2026-11-05", "kind": "event", "category": "イベント", "title": "セルフシャンプー体験会のご案内", "body": "セルフシャンプーの使い方をご紹介する体験会を企画中です。"}];
const list=document.getElementById('archiveList');
if(list){const rows=[...list.children], filters=[...document.querySelectorAll('[data-filter]')]; let kind='all', page=1; const size=5; const prev=document.getElementById('prevPage'), next=document.getElementById('nextPage'); function render(){const matches=rows.filter(r=>kind==='all'||r.dataset.kind===kind); const pages=Math.max(1,Math.ceil(matches.length/size)); page=Math.min(page,pages); rows.forEach(r=>r.hidden=!matches.slice((page-1)*size,page*size).includes(r)); document.getElementById('resultCount').textContent=matches.length+'件'; document.getElementById('pageNumber').textContent=page+' / '+pages; prev.disabled=page===1; next.disabled=page===pages; } filters.forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.filter;page=1;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()})); prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};render();}
const detail=document.getElementById('articleDetail');if(detail){const post=posts.find(p=>p.id===new URLSearchParams(location.search).get('id'));function add(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;detail.append(e);return e;}if(post){document.title=post.title+' | LuckLick';add('time',post.id.replaceAll('-','.')).dateTime=post.id;add('span',post.category,'news-category').dataset.kind=post.kind;add('h2',post.title);add('p','※ レイアウト確認用の仮記事です。','news-demo');add('p',post.body);}else{add('h2','記事が見つかりませんでした。');add('p','お知らせ一覧から記事を選択してください。');}}
