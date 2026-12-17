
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

