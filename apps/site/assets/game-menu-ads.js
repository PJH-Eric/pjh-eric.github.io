(function () {
  'use strict';

  const slot = /* ADSENSE_GAME_AD_SLOT */ '';
  const menus = {
    'flip-match': '#s-home.active .home-wrap',
    sudoku: '#s-home.active .home-wrap',
    'whack-a-mole': '#s-home.active .home-content',
    'fruit-link': '#s-home.active .home-wrap',
    'stair-kids': '#screen-home.active .home-content',
    'draw-guess': '#s-home.active .home-wrap',
    'bomb-squad': 'main[data-screen="home"]',
    'pool-duel': '#screen-home.active .hero-body',
    'curling-duel': '#app .screen:has(.home-foot) .wrap',
    reversi: '#app[data-screen="home"] #scr-home.on',
    'amaze-go': '#home:not([hidden]) .homeIn',
    'maze-roll': '.screenHost .screen.home .homeIn',
    'house-stack': '#app[data-screen="home"] .home-card',
    'snake-3d': '#root .screen-inner:has(.home-menu)',
    'domino-push': '.screen-layer .screen.home .home-card',
    'guess-ab': '#app[data-screen="home"] #scr-home .home',
    'angel-strategy': '#app .home:has(.home-foot)',
    'pipe-connect': '#app[data-screen="home"] .page.home',
    'schulte-table': '#app[data-screen="home"] #scr-home .page.home',
    'dot-garden': '#s-home.active #home-scroll .home',
    'dice-stamp': '#app[data-screen="home"] .screen.home .home-in',
    'fruit-slice': '#home:not([hidden]) .card',
    'merge-zoo': '#screen[data-screen="home"] .home',
  };

  // 僅允許正式站、明確列出的遊戲首頁。描描寫字本未列入此清單。
  const game = location.pathname.match(/^\/([a-z0-9-]+)\/(?:index\.html)?$/)?.[1];
  if (location.hostname !== 'pjh-eric.github.io' || window.top !== window ||
      !/^\d{10}$/.test(slot) || !Object.hasOwn(menus, game) || location.hash || !window.IntersectionObserver ||
      [...new URLSearchParams(location.search).keys()].some(key => key !== 'lang')) return;

  const adWidth = 320;
  const adHeight = 50;
  const shortLandscape = () => window.innerWidth > window.innerHeight && window.innerHeight < 500;
  if (shortLandscape()) return;

  let menu;
  let placement;
  let ad;
  let intersection;
  let requestStarted = false;
  const styleChanges = [];
  const initialWidth = window.innerWidth;

  function visible(element) {
    return element && element.getClientRects().length > 0 &&
      !element.closest('[hidden], [aria-hidden="true"]') && getComputedStyle(element).visibility === 'visible';
  }

  function currentMenu() {
    const matches = document.querySelectorAll(menus[game]);
    return matches.length === 1 && visible(matches[0]) ? matches[0] : null;
  }

  function changeStyle(element, name, value) {
    styleChanges.push([element, name, element.style[name]]);
    element.style[name] = value;
  }

  function removePlacement() {
    intersection?.disconnect();
    placement?.remove();
    for (const [element, name, value] of styleChanges) element.style[name] = value;
    styleChanges.length = 0;
    observer.disconnect();
    window.removeEventListener('pagehide', removePlacement);
    window.removeEventListener('resize', removeOnWidthChange);
  }

  function removeOnWidthChange() {
    if (window.innerWidth !== initialWidth || shortLandscape()) removePlacement();
  }

  function safeDistance() {
    const controls = [...menu.querySelectorAll('button, a, input, select, [role="button"]')]
      .filter(control => !placement.contains(control) && visible(control));
    if (controls.length === 0) return false;
    const top = ad.getBoundingClientRect().top;
    // 回大廳的固定導覽連結與開局控制的用途不同，仍與廣告保持可點擊的安全間隔。
    return ad.clientWidth === adWidth && placement.clientWidth >= adWidth && controls.every(control => {
      const distance = control.matches('a[href*="/game-lobby/"]') ? 48 : 150;
      return top - control.getBoundingClientRect().bottom >= distance;
    });
  }

  function requestAd(entries) {
    if (requestStarted || !entries.some(entry => entry.isIntersecting) || document.hidden ||
        currentMenu() !== menu || !safeDistance()) return;
    requestStarted = true;
    intersection.disconnect();

    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5503628293995583';
    script.onload = () => {
      // 若載入期間玩家已離開首頁，即使 Google 回應也不發出廣告請求。
      if (currentMenu() === menu && ad.isConnected && safeDistance()) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    };
    script.onerror = removePlacement;
    document.head.append(script);
  }

  function createPlacement(host) {
    menu = host;
    placement = document.createElement('aside');
    placement.className = 'game-menu-ad';
    placement.setAttribute('aria-label', 'Advertisement');
    placement.style.cssText = 'display:block;box-sizing:border-box;width:100%;max-width:728px;margin:180px auto 24px;text-align:center;flex-shrink:0;order:999;grid-column:1/-1;';

    // 橫向排列的選單也讓廣告獨立占一整列，避免與遊戲按鈕並排。
    const layout = getComputedStyle(host);
    if (layout.display.includes('flex') && layout.flexDirection.startsWith('row')) {
      changeStyle(host, 'flexWrap', 'wrap');
      placement.style.flexBasis = '100%';
    }

    const label = document.createElement('span');
    label.textContent = document.documentElement.lang.toLowerCase().startsWith('zh') ? '廣告' : 'Advertisement';
    label.style.cssText = 'display:block;font-size:12px;margin-bottom:8px;';
    ad = document.createElement('ins');
    ad.className = 'adsbygoogle';
    ad.style.cssText = 'display:block;margin:0 auto;';
    ad.dataset.adClient = 'ca-pub-5503628293995583';
    ad.dataset.adSlot = slot;
    ad.dataset.tagForAgeTreatment = '1';
    const privacy = document.createElement('a');
    privacy.href = 'https://pjh-eric.github.io/privacy/';
    privacy.textContent = document.documentElement.lang.toLowerCase().startsWith('zh') ? '隱私權政策' : 'Privacy policy';
    privacy.style.cssText = 'display:inline-block;font-size:12px;margin-top:24px;';
    placement.append(label, ad, privacy);

    // 選單可以向下捲動並維持其原有頂部控制項；離開首頁時還原樣式。
    let scroll = host;
    while (scroll && !/^(auto|scroll)$/.test(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
    if (!scroll && game === 'pool-duel') {
      scroll = document.getElementById('screen-home');
      changeStyle(scroll, 'overflowY', 'auto');
    }
    if (scroll) {
      const layout = getComputedStyle(scroll);
      if (layout.display.includes('flex') && layout.flexDirection.startsWith('row') && layout.alignItems === 'center') {
        changeStyle(scroll, 'alignItems', 'safe center');
      } else if (layout.display.includes('flex') && layout.flexDirection.startsWith('column') && layout.justifyContent === 'center') {
        changeStyle(scroll, 'justifyContent', 'safe center');
      }
    }

    host.append(placement);
    // 小橫幅放不下就不請求廣告，避免裁切或擠出橫向捲軸。
    if (placement.clientWidth < adWidth) {
      removePlacement();
      return;
    }
    ad.style.width = adWidth + 'px';
    ad.style.height = adHeight + 'px';
    // 真正瀏覽到版位才載入廣告。每次開啟頁面最多送出一次請求。
    intersection = new IntersectionObserver(requestAd, { threshold: 0.1 });
    intersection.observe(ad);
  }

  const observer = new MutationObserver(() => {
    const host = currentMenu();
    if (menu) {
      if (host !== menu || !placement.isConnected || ad.dataset.adStatus === 'unfilled') removePlacement();
    } else if (host) {
      createPlacement(host);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'hidden', 'aria-hidden', 'data-screen', 'data-ad-status'] });
  window.addEventListener('pagehide', removePlacement, { once: true });
  window.addEventListener('resize', removeOnWidthChange);
  const initialMenu = currentMenu();
  if (initialMenu) createPlacement(initialMenu);
})();
