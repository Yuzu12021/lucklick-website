(() => {
  'use strict';
  // Ribbon reuses the existing shared menu and appears after the wordmark leaves view.
  const header = document.getElementById('drHeader');
  const ribbon = document.getElementById('topRibbon');
  if (header && ribbon) {
    const syncRibbon = () => {
      const show = header.getBoundingClientRect().bottom <= 0;
      ribbon.classList.toggle('is-visible', show);
      ribbon.setAttribute('aria-hidden', String(!show));
      ribbon.tabIndex = show ? 0 : -1;
    };
    window.addEventListener('scroll', syncRibbon, {passive: true});
    window.addEventListener('resize', syncRibbon);
    window.addEventListener('pageshow', syncRibbon);
    syncRibbon();
  }
  // Progressive enhancement: the page stays readable when JavaScript is disabled.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const blocks = [...document.querySelectorAll('[data-reveal]')];
    document.documentElement.classList.add('dr-reveal-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0, rootMargin: '0px 0px -25px 0px'});
    blocks.forEach(block => observer.observe(block));
  }
  // Animate native details without losing keyboard support or the no-JS fallback.
  document.querySelectorAll('.dr-details').forEach(details => {
    const summary = details.querySelector('summary');
    if (!summary || typeof details.animate !== 'function') return;
    let animation = null;
    let targetOpen = details.open;

    summary.addEventListener('click', event => {
      if (event.defaultPrevented) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion && !animation) return; // Native open/close.
      event.preventDefault();

      const opening = animation ? !targetOpen : !details.open;
      const start = details.getBoundingClientRect().height;
      if (animation) {
        animation.onfinish = null;
        animation.cancel();
        animation = null;
      }
      targetOpen = opening;
      if (reduceMotion) {
        details.open = opening;
        delete details.dataset.drMotion;
        return;
      }

      // Keep the body visible until the closing animation finishes.
      details.open = true;
      details.dataset.drMotion = opening ? 'opening' : 'closing';
      const style = window.getComputedStyle(details);
      const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      const end = opening ? details.getBoundingClientRect().height
        : summary.getBoundingClientRect().height + borders;
      if (Math.abs(start - end) < 1) {
        details.open = opening;
        delete details.dataset.drMotion;
        return;
      }

      const current = details.animate(
        [{height: start + 'px'}, {height: end + 'px'}],
        {duration: 300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both'}
      );
      animation = current;
      current.onfinish = () => {
        if (animation !== current) return;
        details.open = opening;
        delete details.dataset.drMotion;
        animation = null;
        current.cancel(); // Restore natural height for resize and text wrapping.
      };
    });
  });
  // No live source has been installed yet: show unknown instead of inventing availability.
  // Future integration can call LuckLickDogrun.render({status:'open',count:4,updatedAt: ISO_STRING}).
  const countEl = document.getElementById('drCount');
  if (!countEl) return;
  const label = document.getElementById('drStatusLabel');
  const updated = document.getElementById('drUpdated');
  const paws = [...document.querySelectorAll('#drMeter .dr-paw')];
  function render(data) {
    const count = data?.count;
    const date = new Date(data?.updatedAt ?? '');
    const valid = ['open','closed','private','outside'].includes(data?.status)
      && Number.isInteger(count) && count >= 0 && count <= 10
      && Number.isFinite(date.getTime());
    if (!valid || Date.now() - date.getTime() > 30 * 60 * 1000 || date.getTime() > Date.now() + 60000) {
      countEl.textContent = '—';
      label.dataset.state = 'unknown';
      label.textContent = valid ? '最新状況は店舗へご確認ください' : '利用状況の表示準備中';
      updated.textContent = valid ? '最終更新：' + format(date) : 'リアルタイム連携は準備中です';
      paws.forEach(paw => paw.classList.remove('is-used'));
      return;
    }
    const state = data.status === 'open' ? count === 10 ? 'full' : count >= 8 ? 'crowded' : 'available' : data.status;
    const messages = {available:'ご利用いただけます',crowded:'まもなく満員です',full:'ただいま満員です',closed:'利用停止中',private:'貸し切り利用中',outside:'営業時間外'};
    label.dataset.state = state;
    label.textContent = messages[state];
    countEl.textContent = ['closed','private','outside'].includes(state) ? '—' : count;
    paws.forEach((paw,i) => paw.classList.toggle('is-used', !['closed','private','outside'].includes(state) && i < count));
    updated.textContent = format(date) + ' 時点';
  }
  function format(date) {
    return new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
  }
  let lastData;
  window.LuckLickDogrun = {render(data) {lastData = data; render(data);}};
  setInterval(() => {if (lastData) render(lastData)}, 15000);
})();
