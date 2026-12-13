/* ===== الحضور والغياب ===== */
let attDate = null;
let attGroup = 'all';
let attFilter = 'all';

SCREENS.attendance = {
  title: 'الحضور والغياب',
  render(){
    if(!attDate) attDate = todayKey();
    const dk = attDate;
    const d = parseISO(dk);
    let list = studentsOnDay(dk);
    if(attGroup !== 'all') list = list.filter(s => (s.groupIds || []).includes(attGroup));
    const counts = { present:0, absent:0, unmarked:0 };
    list.forEach(st => {
      const r = attOf(dk, st.id);
      if(!r || !r.status) counts.unmarked++;
      else if(r.status === 'present') counts.present++;
      else if(r.status === 'absent') counts.absent++;
    });
    const filtered = attFilter === 'all' ? list : list.filter(st => {
      const r = attOf(dk, st.id);
      if(attFilter === 'unmarked') return !r || !r.status;
      return r && r.status === attFilter;
    });

    let html = '';
    html += '<div class="card">' +
      '<div class="card-head"><span class="t">تاريخ الحصة</span><span class="muted">' + dayName(dk) + '</span></div>' +
      '<div class="grid3">' +
        selectBox('att.year', yearsMenu(), String(d.getFullYear())) +
        selectBox('att.month', AR_MONTHS.map((m, i) => ({ v: pad2(i+1), t: m })), pad2(d.getMonth()+1)) +
        selectBox('att.day', daysMenu(d.getFullYear(), d.getMonth()), pad2(d.getDate())) +
      '</div>' +
      (isHoliday(dk) ? '<div class="row" style="margin-top:8px"><span class="chip red">إجازة — مش بتتحسب غياب</span><button class="chipbtn" data-action="att.unholiday">شيل الإجازة</button></div>' : '') +
      '</div>';

    html += '<div class="card tight"><select class="select" data-action="att.group">' +
      '<option value="all">كل المجموعات</option>' +
      S.groups.filter(g => !g.archived).map(g => '<option value="' + g.id + '"' + (attGroup === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') +
      '</select></div>';

    html += '<div class="card"><div class="row wrap" style="gap:7px">' +
      '<button class="chipbtn ' + (attFilter === 'present' ? 'on' : '') + '" data-action="att.filter" data-v="present"><b>' + counts.present + '</b> حاضر</button>' +
      '<button class="chipbtn ' + (attFilter === 'absent' ? 'on' : '') + '" data-action="att.filter" data-v="absent"><b>' + counts.absent + '</b> غائب</button>' +
      '<button class="chipbtn ' + (attFilter === 'unmarked' ? 'on' : '') + '" data-action="att.filter" data-v="unmarked"><b>' + counts.unmarked + '</b> غير مسجل</button>' +
      '<button class="btn btn-sm btn-outline" data-action="att.all">علّم الكل حاضر</button>' +
      '<button class="btn btn-sm btn-soft" data-action="att.holiday">إجازة</button>' +
      '</div></div>';

    if(!list.length){
      return html + emptyState('مفيش حصص في اليوم ده. لو ده يوم حصة، ظبط أيام المجموعة من تاب المجموعات.', 'المجموعات', 'nav.go');
    }
    if(!filtered.length){
      return html + '<div class="card tight"><span class="muted">مفيش طلاب في الفلتر ده</span></div>';
    }

    filtered.forEach(st => {
      const r = attOf(dk, st.id) || { status:'', stars:0, note:'' };
      const mm = monthMarks(st.id, thisMonth());
      html += '<div class="item">' +
        '<div class="item-top">' +
          '<span class="avatar ' + (r.status === 'present' ? 'green' : r.status === 'absent' ? 'pink' : '') + '">' + esc(st.name.trim()[0] || '؟') + '</span>' +
          '<div class="who"><div class="nm">' + esc(st.name) + '</div>' +
            '<div class="sub">الشهور: حضور ' + mm.present + ' | غياب ' + mm.absent + ' | غياب كله ' + monthMarks(st.id, thisMonth()).absent + '</div></div>' +
          (r.status ? badge(r.status === 'present' ? 'حاضر' : 'غائب', r.status === 'present' ? 'green' : 'red') : badge('غير مسجل')) +
        '</div>' +
        '<div class="item-actions">' +
          '<button class="btn btn-sm ' + (r.status === 'present' ? 'btn-green' : 'btn-soft') + '" data-action="att.mark" data-id="' + st.id + '" data-v="present">حاضر</button>' +
          '<button class="btn btn-sm ' + (r.status === 'absent' ? 'btn-red' : 'btn-soft') + '" data-action="att.mark" data-id="' + st.id + '" data-v="absent">غائب</button>' +
          '<button class="btn btn-sm btn-soft" data-action="att.clear" data-id="' + st.id + '">مسح</button>' +
        '</div>' +
        '<div class="row" style="margin-top:8px;gap:8px">' +
          starsHTML(r.stars || 0, 'att.stars') .replace('data-action="att.stars"', 'data-action="att.stars" data-id="' + st.id + '"') +
          '<input class="input" style="padding:6px 9px;font-size:12.5px" placeholder="ملاحظة الحصة (اختياري)" data-note="' + st.id + '" value="' + esc(r.note || '') + '">' +
        '</div>' +
        '</div>';
    });
    return html;
  },
  after(){
    document.querySelectorAll('[data-note]').forEach(inp => {
      inp.addEventListener('change', () => {
        const sid = inp.dataset.note;
        const rec = S.attendance[attDate] && S.attendance[attDate][sid];
        if(!rec){ toast('سجّل الحضور الأول'); return; }
        rec.note = inp.value; saveState();
      });
    });
  }
};

function selectBox(actionName, items, value){
  return '<select class="select" data-action="' + actionName + '" style="padding:9px 10px">' +
    items.map(it => {
      const v = typeof it === 'object' ? it.v : it;
      const t = typeof it === 'object' ? it.t : it;
      return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select>';
}
function yearsMenu(){
  const y = new Date().getFullYear();
  return [y - 2, y - 1, y, y + 1].map(x => ({ v: x, t: x }));
}
function daysMenu(y, m0){
  const n = daysInMonth(y, m0);
  return Array.from({ length: n }, (_, i) => ({ v: pad2(i+1), t: i+1 }));
}
function setDateParts(y, m, d){
  const dim = daysInMonth(Number(y), Number(m) - 1);
  const day = Math.min(Number(d), dim);
  attDate = y + '-' + pad2(Number(m)) + '-' + pad2(day);
}

action('att.year', el => { const p = attDate.split('-'); setDateParts(el.value, p[1], p[2]); rerender(); });
action('att.month', el => { const p = attDate.split('-'); setDateParts(p[0], el.value, p[2]); rerender(); });
action('att.day', el => { const p = attDate.split('-'); setDateParts(p[0], p[1], el.value); rerender(); });
action('att.group', el => { attGroup = el.value; rerender(); });
action('att.filter', el => { attFilter = attFilter === el.dataset.v ? 'all' : el.dataset.v; rerender(); });
action('att.mark', el => {
  setAtt(attDate, el.dataset.id, el.dataset.v);
  rerender();
  toast(el.dataset.v === 'present' ? 'اتسجل حضور' : 'اتسجل غياب');
});
action('att.clear', el => { clearAtt(attDate, el.dataset.id); rerender(); });
action('att.stars', (el, ds, ev) => {
  const btn = ev.target.closest('[data-stars]');
  if(!btn) return;
  const sid = el.dataset.id;
  const val = Number(btn.dataset.stars);
  const rec = S.attendance[attDate] && S.attendance[attDate][sid];
  if(!rec){ toast('سجّل الحضور الأول'); return; }
  rec.stars = rec.stars === val ? 0 : val;
  saveState(); rerender();
});
action('att.all', () => {
  const list = studentsOnDay(attDate).filter(s => attGroup === 'all' || (s.groupIds || []).includes(attGroup));
  if(!list.length){ toast('مفيش طلاب'); return; }
  confirmSheet('علّم الكل حاضر؟', 'هيتسجل ' + list.length + ' طالب حاضر في ' + fmtDate(attDate) + '.', 'علّم الكل حاضر', () => {
    list.forEach(st => setAtt(attDate, st.id, 'present'));
    rerender(); toast('علّمت الكل حاضر ' + list.length);
  });
});
action('att.holiday', () => {
  confirmSheet('إجازة في اليوم ده؟', 'الحصة مش هتتحسب، ومش هيتسجل غياب.', 'إجازة', () => {
    S.holidays[attDate] = true; saveState(); rerender();
  });
});
action('att.unholiday', () => { delete S.holidays[attDate]; saveState(); rerender(); });
