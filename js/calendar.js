/* ===== التقويم والجدول الأسبوعي ===== */
let calMonth = null;

function calMonthKey(){ return calMonth || thisMonth(); }

SCREENS.calendar = {
  title: 'التقويم والجدول',
  back: true,
  render(){
    const mk = calMonthKey();
    const [y, m] = mk.split('-').map(Number);
    const first = new Date(y, m-1, 1);
    const dim = daysInMonth(y, m-1);
    const startDow = first.getDay();
    const today = todayKey();

    let html = monthNav(mk, 'cal.month');

    html += '<div class="card">';
    html += '<div class="cal-grid">' + AR_DAYS_SHORT.map(d => '<div class="cal-dow">' + d + '</div>').join('') + '</div>';
    html += '<div class="cal-grid" style="margin-top:6px">';
    for(let i = 0; i < startDow; i++) html += '<div class="cal-cell dim"></div>';
    for(let d = 1; d <= dim; d++){
      const dk = y + '-' + pad2(m) + '-' + pad2(d);
      const isSes = activeStudents().some(st => studentHasSession(st, dk));
      const hol = isHoliday(dk);
      const cls = ['cal-cell', isSes ? 'ses' : '', hol ? 'hol' : '', dk === today ? 'today' : ''].join(' ');
      html += '<button class="' + cls + '" data-action="cal.day" data-date="' + dk + '">' + d + (isSes || hol ? '<i class="dot"></i>' : '') + '</button>';
    }
    html += '</div>';
    html += '<div class="row" style="margin-top:10px;gap:12px"><span class="small-note">● يوم حصة</span><span class="small-note" style="color:var(--red)">● إجازة</span></div>';
    html += '</div>';

    html += '<div class="sec-title">الجدول الأسبوعي</div>';
    AR_DAYS.forEach(d => {
      const gs = S.groups.filter(g => !g.archived && (g.days || []).includes(d));
      if(!gs.length) return;
      html += '<div class="item tight"><div class="row"><b style="font-size:13.5px;min-width:52px">' + d + '</b>' +
        '<div style="flex:1;text-align:right">' + gs.map(g => '<div class="sub">' + esc(g.name) + ' • ' + esc(g.time || '') + ' • ' + studentsOf(g.id).length + ' طالب</div>').join('') + '</div>' +
        '</div></div>';
    });
    return html;
  }
};

action('cal.month', el => { calMonth = addMonths(calMonthKey(), el.dataset.dir === 'next' ? 1 : -1); rerender(); });
action('cal.day', el => {
  const dk = el.dataset.date;
  const isSes = activeStudents().some(st => studentHasSession(st, dk));
  const hol = isHoliday(dk);
  openSheet('<h3>' + fmtDate(dk) + ' — ' + dayName(dk) + '</h3>' +
    '<div class="sheet list-item" data-do="att">' + ICONS.check + '<span>فتح الحضور</span></div>' +
    '<div class="sheet list-item" data-do="holiday">' + ICONS.calendar + '<span>' + (hol ? 'إلغاء الإجازة' : 'تحديد إجازة') + '</span></div>' +
    '<div class="sheet list-item" data-do="move">' + ICONS.share + '<span>نقل الحصة لتاريخ تاني</span></div>' +
    (isSes ? '<p class="small-note" style="text-align:center">اليوم ده فيه حصة</p>' : '<p class="small-note" style="text-align:center">مفيش حصة في اليوم ده</p>'),
    { onMount(sheet){
      sheet.querySelectorAll('[data-do]').forEach(b => b.onclick = () => {
        const k = b.dataset.do;
        if(k === 'att'){ closeSheet(); attDate = dk; go('/attendance'); }
        if(k === 'holiday'){
          closeSheet();
          if(hol) delete S.holidays[dk]; else S.holidays[dk] = true;
          saveState(); rerender();
        }
        if(k === 'move'){
          closeSheet();
          openSheet('<h3>نقل حصة ' + fmtDate(dk) + '</h3>' +
            '<div class="field"><label>التاريخ الجديد</label><input class="input" type="date" data-new value="' + todayKey() + '"></div>' +
            '<p class="small-note">اليوم الأصلي هيتحول إجازة، واليوم الجديد هيتحسب حصة.</p>' +
            '<button class="btn btn-block btn-gold" data-save>نقل</button>',
            { onMount(s2){
              s2.querySelector('[data-save]').onclick = () => {
                const to = s2.querySelector('[data-new]').value;
                if(!to){ toast('اختار تاريخ'); return; }
                S.holidays[dk] = true;
                if(!S.extraSessions) S.extraSessions = {};
                S.extraSessions[to] = true;
                delete S.holidays[to];
                S.sessionsMoved[dk] = to;
                saveState(); closeSheet(); rerender(); toast('اتنقلت لـ ' + fmtDate(to));
              };
            }});
        }
      });
    }});
});
