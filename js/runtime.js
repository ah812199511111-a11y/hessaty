/* ===== الراوتر والأدوات المشتركة ===== */
const SCREENS = {};
const ACTIONS = {};
function action(name, fn){ ACTIONS[name] = fn; }

const TABS = [
  { id:'home',       label:'الرئيسية',  icon:'home',   color:'#2B7BB9', path:'/home' },
  { id:'students',   label:'الطلبة',    icon:'users',  color:'#2E9E5A', path:'/students' },
  { id:'attendance', label:'الحضور',    icon:'check',  color:'#E08A2B', path:'/attendance' },
  { id:'groups',     label:'المجموعات', icon:'grid',   color:'#7C6BD6', path:'/groups' },
  { id:'fees',       label:'الرسوم',    icon:'money',  color:'#B8901F', path:'/fees' },
  { id:'report',     label:'التقرير',   icon:'file',   color:'#E4568F', path:'/report' },
  { id:'more',       label:'المزيد',    icon:'menu',   color:'#2AA198', path:'/more' }
];
const TAB_OF = {
  home:'home', students:'students', student:'students', attendance:'attendance',
  groups:'groups', group:'groups', fees:'fees', report:'report', studentReport:'report',
  more:'more', settings:'more', expenses:'more', archive:'more', calendar:'attendance',
  receipts:'fees'
};

function go(path){
  const h = '#' + (path.startsWith('/') ? path : '/' + path);
  if(location.hash === h) renderScreen(); else location.hash = h;
}
function back(fallback){
  if(history.length > 1 && document.referrer !== '') history.back();
  else go(fallback || '/home');
}
function rerender(){ renderScreen(); }

function brandWordSVG(px){
  const w = Math.round(px * 3.4), h = Math.round(px * 1.9);
  return '<svg class="brand-word" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(BRAND.name) + '">' +
    '<text x="' + (w / 2) + '" y="' + Math.round(h * 0.68) + '" text-anchor="middle" font-family="Noto Kufi Arabic, Cairo, sans-serif" font-weight="700" font-size="' + px + '" fill="currentColor">' + esc(BRAND.name) + '</text></svg>';
}
function brandLockup(){
  return '<div class="brand">' + brandWordSVG(21) + '<div class="b2">' + esc(BRAND.mark) + '</div></div>';
}

function tabbarHTML(active){
  return TABS.map(t => {
    const on = TAB_OF[active] === t.id;
    return '<button class="tab ' + (on ? 'on' : '') + '" data-action="nav.go" data-path="' + t.path + '" style="--tc:' + t.color + '">' +
      ICONS[t.icon] + '<span>' + t.label + '</span></button>';
  }).join('');
}

function statCircle(value, label, color){
  return '<div class="stat"><div class="circle ' + (color || '') + '">' + esc(value) + '</div><div class="lbl">' + esc(label) + '</div></div>';
}
function statsGrid(items){
  return '<div class="stats">' + items.map(i => statCircle(i[0], i[1], i[2])).join('') + '</div>';
}
function emptyState(text, btnLabel, actionName){
  return '<div class="empty"><div class="big">✦</div><p>' + esc(text) + '</p>' +
    (btnLabel ? '<button class="btn btn-gold" data-action="' + actionName + '">' + esc(btnLabel) + '</button>' : '') + '</div>';
}
function monthNav(mk, actionName){
  return '<div class="card tight"><div class="row">' +
    '<button class="btn btn-icon btn-soft" data-action="' + actionName + '" data-dir="next">' + ICONS.back.replace('M9 6l6 6-6 6', 'M15 6l-6 6 6 6') + '</button>' +
    '<b style="font-size:15px">' + monthLabel(mk) + '</b>' +
    '<button class="btn btn-icon btn-soft" data-action="' + actionName + '" data-dir="prev">' + ICONS.back + '</button>' +
    '</div></div>';
}
function progressBar(paid, extra, due){
  const total = Math.max(due, 1);
  const p = Math.min(100, Math.round(paid / total * 100));
  const x = Math.min(100 - p, Math.round((extra || 0) / total * 100));
  return '<div class="bar"><i class="paid" style="width:' + p + '%"></i><i class="extra" style="width:' + x + '%"></i></div>';
}
function badge(text, cls){ return '<span class="chip ' + (cls || '') + '">' + esc(text) + '</span>'; }

function globalSearchSheet(){
  openSheet(
    '<h3>بحث</h3>' +
    '<div class="searchbar" style="margin-bottom:12px">' + ICONS.search + '<input placeholder="اسم الطالب أو المجموعة" data-q autocomplete="off"></div>' +
    '<div data-results></div>',
    { onMount(sheet){
      const inp = sheet.querySelector('[data-q]');
      const res = sheet.querySelector('[data-results]');
      const paint = () => {
        const q = inp.value.trim();
        if(!q){ res.innerHTML = '<p class="muted" style="text-align:center">اكتب حرفين وابدأ البحث</p>'; return; }
        const sts = activeStudents().filter(s => s.name.includes(q) || (s.guardianName||'').includes(q));
        const gs = S.groups.filter(g => g.name.includes(q));
        let html = '';
        if(sts.length) html += '<div class="sec-title" style="margin-top:0">طلاب</div>' + sts.map(s =>
          '<div class="list-row" data-action="nav.go" data-path="/student/' + s.id + '" style="margin-bottom:8px"><span class="avatar">' + esc(s.name.trim()[0]||'؟') + '</span><span>' + esc(s.name) + '</span><span class="end">' + esc(groupsLabel(s)) + '</span></div>').join('');
        if(gs.length) html += '<div class="sec-title">مجموعات</div>' + gs.map(g =>
          '<div class="list-row" data-action="nav.go" data-path="/group/' + g.id + '" style="margin-bottom:8px">' + ICONS.grid + '<span>' + esc(g.name) + '</span><span class="end">' + studentsOf(g.id).length + ' طالب</span></div>').join('');
        res.innerHTML = html || '<p class="muted" style="text-align:center">مفيش نتائج</p>';
      };
      inp.addEventListener('input', paint);
      setTimeout(() => inp.focus(), 150);
      paint();
    }}
  );
}

action('nav.go', el => { closeSheet(); go(el.dataset.path || '/home'); });
action('nav.back', () => history.back());
action('nav.search', () => globalSearchSheet());
action('sheet.close', () => closeSheet());
