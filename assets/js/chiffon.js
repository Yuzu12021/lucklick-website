(() => {
  'use strict';
  const box = document.getElementById('currentChiffon');
  if (!box) return;
  const row = document.getElementById('chiffonSeasonal');
  const list = document.getElementById('chiffonFlavors');
  const note = document.getElementById('chiffonStatus');
  const updated = document.getElementById('chiffonUpdated');

  function render(data) {
    list.replaceChildren();
    row.hidden = true;
    updated.hidden = true;
    note.hidden = false;
    note.textContent = '季節のフレーバーは店頭でご案内しています。';
    if (!data || !['published', 'initial'].includes(data.status) ||
        !Array.isArray(data.seasonalFlavors)) return;
    const flavors = [...new Set(data.seasonalFlavors
      .filter(v => typeof v === 'string' && v.trim() && v.trim().length <= 80)
      .map(v => v.trim()))].slice(0, 12);
    for (const flavor of flavors) {
      const li = document.createElement('li');
      li.textContent = flavor;
      list.append(li);
    }
    row.hidden = !flavors.length;
    if (flavors.length) note.hidden = true;
    if (data.status === 'initial') {
      updated.textContent = '初期表示（2026年12月19日確認）';
      updated.hidden = false;
      return;
    }
    if (typeof data.updatedAt === 'string') {
      const date = new Date(data.updatedAt);
      if (Number.isFinite(date.getTime())) {
        updated.textContent = '情報更新日：' +
          new Intl.DateTimeFormat('ja-JP', {
            timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric'
          }).format(date);
        updated.hidden = false;
      }
    }
  }

  // Direct file preview: browsers commonly restrict fetch() for file:// URLs.
  if (location.protocol === 'file:') {
    render({status: 'initial', seasonalFlavors: ['シナモン']});
    return;
  }
  fetch(box.dataset.source, {cache: 'no-store'})
    .then(response => {
      if (!response.ok) throw new Error('Chiffon menu not available');
      return response.json();
    })
    .then(render)
    .catch(() => render(null));
})();
