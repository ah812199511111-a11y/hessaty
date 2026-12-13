/* ===== واجهة: أيقونات، مودالات، تنبيهات ===== */
const ICONS = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 5.5a3 3 0 010 5.8"/><path d="M17.5 14.5c2 .7 3.3 2.4 3.3 4.5"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12.2l2.6 2.6L16 9.6"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
  money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9"/><path d="M15 10c0-1.4-1.3-2.2-3-2.2s-3 .8-3 2.2 1.3 1.8 3 2.1 3 .8 3 2.2-1.3 2.2-3 2.2-3-.8-3-2.2"/></svg>',
  file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.5H7a2 2 0 00-2 2v13a2 2 0 002 2h10a2 2 0 002-2V8.5z"/><path d="M14 3.5V8.5h5"/><path d="M9 13h6M9 16.5h4"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 10-3.5-3.5L4.5 16.5z"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z"/></svg>',
  whatsapp:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 1.9a8.1 8.1 0 016.9 12.4l-.3.4.7 2.6-2.7-.7-.4.2A8.1 8.1 0 1112 3.9zm-3.3 4c-.2 0-.5.1-.7.4-.3.3-.9 1-.9 2s.8 2 .9 2.1c.1.2 1.6 2.6 4 3.5 2 .8 2.4.6 2.9.6.4 0 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1 0-.1-.2-.2-.4-.3l-1.4-.7c-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 01-1.9-1.2 7 7 0 01-1.3-1.6c-.1-.2 0-.3.1-.4l.4-.5c.1-.2.1-.3 0-.5l-.6-1.5c-.2-.4-.3-.4-.5-.4z"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="M8 8l4-4 4 4"/><path d="M5 14v5.5h14V14"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 01-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 01-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 012.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 012.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/></svg>',
  calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1112 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6z"/><path d="M10 19a2 2 0 004 0"/></svg>',
  print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v4.5H7z"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  archive:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="4.5" rx="1.5"/><path d="M5.5 8.5V20h13V8.5"/><path d="M10 12.5h4"/></svg>',
  receipt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h14v17l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
  logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5H6.5A1.5 1.5 0 005 6v12a1.5 1.5 0 001.5 1.5H14"/><path d="M17 8l4 4-4 4"/><path d="M21 12H10"/></svg>',
  crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4 3 5-6 5 6 4-3-2 11H5z"/></svg>'
};

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
function cur(){ return (S && S.settings.currency) || 'ج.م'; }
function money(n){ return '<span class="money">' + cur() + ' <bdi class="num">' + fmtNum(n) + '</bdi></span>'; }
function plainMoney(n){ return cur() + ' ' + fmtNum(n); }

let toastTimer = null;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); setTimeout(() => { el.hidden = true; }, 220); }, 2200);
}

/* ---------- sheets / modals ---------- */
function closeSheet(){
  const root = document.getElementById('sheet-root');
  root.innerHTML = '';
  document.body.style.overflow = '';
}
function openSheet(html, opts){
  opts = opts || {};
  const root = document.getElementById('sheet-root');
  root.innerHTML = '<div class="scrim" data-close="1"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>';
  const sheet = root.querySelector('.sheet');
  requestAnimationFrame(() => { root.querySelector('.scrim').classList.add('show'); sheet.classList.add('show'); });
  document.body.style.overflow = 'hidden';
  root.querySelector('.scrim').addEventListener('click', () => { if(opts.dismissable !== false) closeSheet(); });
  if(opts.onMount) opts.onMount(sheet);
  return sheet;
}
function confirmSheet(title, text, okLabel, onOk, danger){
  openSheet(
    '<h3>' + esc(title) + '</h3>' +
    (text ? '<p class="muted" style="text-align:center;margin:-6px 0 14px">' + esc(text) + '</p>' : '') +
    '<button class="btn btn-block ' + (danger ? 'btn-red' : 'btn-gold') + '" data-ok>' + esc(okLabel || 'تمام') + '</button>' +
    '<div class="spacer"></div><button class="btn btn-block btn-soft" data-cancel>إلغاء</button>',
    { onMount(sheet){
      sheet.querySelector('[data-ok]').onclick = () => { closeSheet(); onOk && onOk(); };
      sheet.querySelector('[data-cancel]').onclick = closeSheet;
    }}
  );
}
function promptAmount(title, initial, onOk, opts){
  opts = opts || {};
  openSheet(
    '<h3>' + esc(title) + '</h3>' +
    '<div class="field"><label>' + esc(opts.label || 'المبلغ (' + cur() + ')') + '</label>' +
    '<input class="input num" type="number" inputmode="decimal" step="any" value="' + (initial || '') + '" data-amount></div>' +
    (opts.note !== false ? '<div class="field"><label>ملاحظة (اختياري)</label><input class="input" data-note placeholder="مثال: دفعة أولى"></div>' : '') +
    (opts.dateField ? '<div class="field"><label>التاريخ</label><input class="input" type="date" value="' + todayKey() + '" data-date></div>' : '') +
    '<button class="btn btn-block btn-gold" data-ok>احفظ</button>' +
    '<div class="spacer"></div><button class="btn btn-block btn-soft" data-cancel>إلغاء</button>',
    { onMount(sheet){
      const inp = sheet.querySelector('[data-amount]');
      setTimeout(() => inp.focus(), 120);
      sheet.querySelector('[data-ok]').onclick = () => {
        const v = Number(inp.value);
        if(!v || v <= 0){ toast('اكتب مبلغ صحيح'); return; }
        const note = sheet.querySelector('[data-note]') ? sheet.querySelector('[data-note]').value.trim() : '';
        const date = sheet.querySelector('[data-date]') ? sheet.querySelector('[data-date]').value : todayKey();
        closeSheet(); onOk(v, note, date);
      };
      sheet.querySelector('[data-cancel]').onclick = closeSheet;
    }}
  );
}
function starsHTML(n, action){
  let out = '<span class="stars" data-action="' + action + '">';
  for(let i = 1; i <= 3; i++){
    out += '<button data-stars="' + i + '" class="' + (i <= n ? 'on' : '') + '" aria-label="' + i + ' نجوم">' + ICONS.star + '</button>';
  }
  return out + '</span>';
}
function waLink(phone, text){
  let p = String(phone || '').replace(/[^\d]/g, '');
  if(!p) return '';
  if(p.startsWith('00')) p = p.slice(2);
  if(p.startsWith('0')) p = '20' + p.slice(1);
  if(!p.startsWith('20') && p.length === 10) p = '20' + p;
  return 'https://wa.me/' + p + '?text=' + encodeURIComponent(text);
}
function telLink(phone){
  let p = String(phone || '').replace(/[^\d+]/g, '');
  return p ? 'tel:' + p : '';
}
function openExternal(url){
  if(!url) return;
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
