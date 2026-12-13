/* ===== تشغيل التطبيق ===== */
function parseHash(){
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  return { name: parts[0] || 'home', param: decodeURIComponent(parts[1] || '') };
}

function topbarHTML(route, scr){
  const isHome = route.name === 'home';
  const title = isHome ? brandLockup() : '<h1>' + esc(typeof scr.title === 'function' ? scr.title(route.param) : scr.title) + '</h1>';
  const showBack = route.name !== 'home' && route.name !== 'setup' && route.name !== 'lock';
  const backBtn = showBack ? '<button class="icon-btn start" data-action="nav.back" aria-label="رجوع">' + ICONS.back + '</button>' : '';
  const searchBtn = scr.search === false ? '' : '<button class="icon-btn" data-action="nav.search" aria-label="بحث">' + ICONS.search + '</button>';
  return backBtn + title + searchBtn;
}

function renderGate(name){
  const tp = document.getElementById('topbar');
  tp.innerHTML = '';
  tp.style.display = 'none';
  const tb = document.getElementById('tabbar');
  tb.innerHTML = '';
  tb.style.display = 'none';
  const main = document.getElementById('screen');
  main.className = 'screen gate-screen';
  main.innerHTML = SCREENS[name].render();
  if(SCREENS[name].after) SCREENS[name].after();
  window.scrollTo(0, 0);
}

function renderScreen(){
  if(!S.settings.setupDone) return renderGate('setup');
  if(S.settings.passHash && !unlocked) return renderGate('lock');
  const route = parseHash();
  const scr = SCREENS[route.name] || SCREENS.home;
  const top = document.getElementById('topbar');
  top.style.display = '';
  top.innerHTML = topbarHTML(route, scr);
  const main = document.getElementById('screen');
  main.className = 'screen';
  try{
    main.innerHTML = scr.render(route.param);
  }catch(err){
    console.error(err);
    main.innerHTML = '<div class="empty"><div class="big">⚠️</div><p>حصل خطأ في الشاشة</p><p class="small-note">' + esc(err.message) + '</p><button class="btn btn-gold" data-action="nav.go" data-path="/home">الرئيسية</button></div>';
  }
  const tbar = document.getElementById('tabbar');
  tbar.style.display = '';
  tbar.innerHTML = tabbarHTML(route.name);
  if(scr.after) scr.after(route.param);
  window.scrollTo({ top: 0, behavior: 'auto' });
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if(!el) return;
  const name = el.dataset.action;
  if(!ACTIONS[name]) return;
  e.preventDefault();
  try{ ACTIONS[name](el, el.dataset, e); }
  catch(err){ console.error(err); toast('حصل خطأ'); }
});

window.addEventListener('hashchange', renderScreen);
window.addEventListener('scroll', () => {
  document.getElementById('topbar').classList.toggle('stuck', window.scrollY > 4);
}, { passive: true });

/* تشغيل */
(function init(){
  loadState();
  applyTheme();
  if(!location.hash) location.replace('#/home');
  renderScreen();

  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' }).then(reg => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if(!nw) return;
          nw.addEventListener('statechange', () => {
            if(nw.state === 'installed' && navigator.serviceWorker.controller){
              toast('في تحديث جديد — اقفل التطبيق وافتحه');
            }
          });
        });
      }).catch(err => console.warn('SW failed', err));
    });
  }
})();
