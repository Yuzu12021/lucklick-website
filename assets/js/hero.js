const stage=document.querySelector('.stage');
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
function updateRibbon(){const show=stage.getBoundingClientRect().bottom<=0;topRibbon.classList.toggle('is-visible',show);topRibbon.setAttribute('aria-hidden',String(!show));topRibbon.tabIndex=show?0:-1;}
let ticking=false;function scheduleRibbon(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{updateRibbon();ticking=false})}
window.addEventListener('scroll',scheduleRibbon,{passive:true});window.addEventListener('resize',scheduleRibbon);window.addEventListener('pageshow',updateRibbon);updateRibbon();
// Today's LuckLick: demo data, replace with live data later.
// The meter icon is independent of the hero wordmark.
const pawSVG='<svg viewBox="0 0 80 65" aria-hidden="true"><g fill="currentColor"><ellipse cx="13" cy="25" rx="9" ry="12" transform="rotate(-25 13 25)"/><ellipse cx="31" cy="13" rx="9" ry="12"/><ellipse cx="50" cy="13" rx="9" ry="12"/><ellipse cx="67" cy="25" rx="9" ry="12" transform="rotate(25 67 25)"/><path d="M40 30C25 30 12 47 18 56S34 58 40 55 56 65 62 56 55 30 40 30Z"/></g></svg>';
// Japanese public holidays for 2026–2027 (including substitute holidays).
// Extend this list or replace with an official calendar feed before later years.
const holidays = new Set([
 '2026-01-01','2026-01-12','2026-02-11','2026-02-23','2026-03-20','2026-04-29','2026-05-03','2026-05-04','2026-05-05','2026-05-06','2026-07-20','2026-08-11','2026-09-21','2026-09-22','2026-09-23','2026-10-12','2026-11-03','2026-11-23',
 '2027-01-01','2027-01-11','2027-02-11','2027-02-23','2027-03-21','2027-03-22','2027-04-29','2027-05-03','2027-05-04','2027-05-05','2027-07-19','2027-08-11','2027-09-20','2027-09-23','2027-10-11','2027-11-03','2027-11-23'
]);
function businessSchedule(now = new Date()) {
 const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 const date = `${parts.year}-${parts.month}-${parts.day}`;
 const end = ['Sat','Sun'].includes(parts.weekday)||holidays.has(date)?18:17;
 const minutes = Number(parts.hour)*60+Number(parts.minute);
 return {open:minutes>=600 && minutes<end*60,label:`10:00 ~ ${end}:00`};
}
let latestTodayData;
function updateTodayStatus({status,count,updatedAt}, now = new Date()){
 latestTodayData={status,count,updatedAt};
 const schedule=businessSchedule(now);
 count=Math.max(0,Math.min(10,Math.floor(Number(count)||0)));
 if(!['open','closed','private'].includes(status))status='closed';
 const date = updatedAt == null ? null : new Date(updatedAt);
 document.getElementById('dogrunUpdated').textContent = date && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date)+' 時点' : '更新時刻不明';
 document.getElementById('dogrunCount').textContent=count;
 const meter=document.getElementById('pawMeter');meter.replaceChildren();
 for(let i=0;i<10;i++){const el=document.createElement('div');el.className='paw-unit'+(i<count?' is-used':'');el.innerHTML=pawSVG;meter.append(el)}
 meter.setAttribute('aria-label',`10頭中${count}頭利用中`);
 const effectiveStatus=status==='closed'?'closed':!schedule.open?'outside':status;
 document.getElementById('businessState').dataset.state=effectiveStatus;
 document.getElementById('businessText').textContent={open:schedule.label,outside:'営業時間外',closed:'本日休業',private:'貸切営業中'}[effectiveStatus];
 const state=effectiveStatus!=='open'?effectiveStatus:count===10?'full':count>=8?'crowded':'available';
 const message=document.getElementById('dogrunMessage');message.dataset.state=state;message.textContent={outside:'現在は営業時間外です。',closed:'本日は休業日です。',private:'現在貸切利用中です。',full:'ただいま満員です。',crowded:'まもなく満員になります。',available:'ただいまご利用いただけます！'}[state];
}
updateTodayStatus({status:'open',count:4,updatedAt:'2026-11-29T14:30:00+09:00'});

// Refresh business hours without changing the data update timestamp.
setInterval(()=>updateTodayStatus(latestTodayData),15000);
window.addEventListener("pageshow",()=>updateTodayStatus(latestTodayData));

// Demo event data. Replace with events for today's date from Firebase later.
const todayEventData = [{start:'13:00',end:'15:00',name:'セルフシャンプー体験会'}];
function updateTodayEvents(events = []) {
 const list = document.getElementById('todayEvents');
 const details = document.getElementById('eventDetails');
 list.replaceChildren(); details.replaceChildren();
 if (!events.length) {
  const p = document.createElement('p'); p.className='event-empty'; p.textContent='本日のイベントはありません。'; list.append(p); details.append(p.cloneNode(true)); return;
 }
 for (const event of events) {
  const item=document.createElement('p'); item.className='event-entry';
  const time=document.createElement('span'); time.className='event-time'; time.textContent=`${event.start} ~ ${event.end}`;
  const name=document.createElement('span'); name.className='event-name'; name.textContent=event.name;
  item.append(time,name); list.append(item); details.append(item.cloneNode(true));
 }
}
updateTodayEvents(todayEventData);

const galleryToggle = document.querySelector('.gallery-toggle');
if (galleryToggle) galleryToggle.addEventListener('click', () => {
 const paused = galleryToggle.closest('.photo-gallery').classList.toggle('is-paused');
 galleryToggle.setAttribute('aria-pressed', String(paused));
 galleryToggle.textContent = paused ? '再生' : '一時停止';
});
