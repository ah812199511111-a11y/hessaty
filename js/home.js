/* ===== الرئيسية ===== */
let homeMonth = null;

SCREENS.home = {
  title: () => BRAND.name,
  render(){
    if(!homeMonth) homeMonth = thisMonth();
    const mk = homeMonth;
    const ms = monthStats(mk);
    const dk = todayKey();
    const day = dayStats(dk);
    const warns = warnings();
    const totalStudents = activeStudents().length;
    const paidCount = activeStudents().filter(st => {
      const r = studentLedger(st).rows.find(x => x.mk === mk);
      return r && r.rem <= 0 && r.due > 0;
    }).length;
    const unpaidCount = activeStudents().filter(st => {
      const r = studentLedger(st).rows.find(x => x.mk === mk);
      return r && r.rem > 0;
    }).length;
    const collected = ms.paid;
    const remaining = Math.max(0, ms.due - ms.paid);

    let html = '';

    if(!activeStudents().length && !S.groups.length){
      html += '<div class="card" style="text-align:center;padding:20px 16px">' +
        '<div style="font-size:30px;line-height:1">✦</div>' +
        '<div style="font-weight:800;font-size:16px;margin-top:6px">أهلاً ' + esc((S.settings.teacherName || '').replace('أ. ', '') || 'بيك') + '</div>' +
        '<p class="small-note" style="margin:6px 0 14px">ابدأ بمجموعة (أيامها وميعادها)، وبعدها ضيف الطلبة عليها.</p>' +
        '<div class="item-actions" style="margin-top:0">' +
          '<button class="btn btn-gold" data-action="group.add">' + ICONS.plus + ' مجموعة جديدة</button>' +
          '<button class="btn btn-outline" data-action="student.add">' + ICONS.plus + ' طالب جديد</button>' +
        '</div></div>';
    }

    /* hero */
    html += '<div class="hero">' +
      '<div class="hero-top">اللي اتلم • ' + monthLabel(mk) + '</div>' +
      '<div class="hero-amount"><span class="cur">' + cur() + '</span><bdi class="num">' + fmtNum(collected) + '</bdi></div>' +
      '<div class="hero-bottom">' +
        '<span class="hero-pill">دفع ' + fmtNum(paidCount) + ' من ' + fmtNum(totalStudents) + '</span>' +
        '<span class="hero-rem">الفاضل <b>' + plainMoney(remaining) + '</b></span>' +
      '</div></div>';

    /* خزنة اليوم */
    html += '<div class="card">' +
      '<div class="card-head"><span class="t">' + ICONS.receipt + ' النهارده • ' + fmtDate(dk) + '</span>' +
      (day.closed ? '<span class="chip green">اتقفل</span>' : '<span class="chip">مفتوح</span>') + '</div>' +
      '<div class="grid3" style="text-align:center;margin-bottom:10px">' +
        '<div><div class="muted">متحصّل</div><b style="color:var(--green);font-size:16px">' + money(day.collected) + '</b></div>' +
        '<div><div class="muted">مصاريف</div><b style="color:var(--red);font-size:16px">' + money(day.spent) + '</b></div>' +
        '<div><div class="muted">الصافي</div><b style="font-size:16px">' + money(day.net) + '</b></div>' +
      '</div>' +
      '<div class="row"><span class="small-note">' + day.payments.length + ' دفعة • ' + day.expenses.length + ' مصروف</span>' +
      (day.closed
        ? '<button class="btn btn-sm btn-soft" data-action="home.reopenDay">افتح اليوم تاني</button>'
        : '<button class="btn btn-sm btn-gold" data-action="home.closeDay">اقفل اليوم</button>') +
      '</div></div>';

    /* أرقام الشهر */
    html += '<div class="card">' +
      '<div class="card-head"><span class="t">أرقام الشهر</span><span class="muted">' + monthLabel(mk) + '</span></div>' +
      '<div class="grid2" style="gap:8px">' +
        miniStat('نسبة الحضور', ms.pct + '%', 'var(--green)') +
        miniStat('متأخرين', fmtNum(ms.debtors), 'var(--red)') +
        miniStat('إجمالي المتأخرات', plainMoney(ms.arrears), 'var(--red)') +
        miniStat('متوسط التقييم', ms.avgRating ? ms.avgRating.toFixed(1) + ' / 10' : '—', 'var(--acc)') +
      '</div></div>';

    /* اختيار الشهر */
    const months = monthsMenu();
    html += '<div class="card tight"><div class="row"><span class="muted">عرض بيانات شهر</span>' +
      '<select class="select" style="width:auto;min-width:140px;padding:8px 12px;padding-left:30px" data-action="home.month">' +
      months.map(m => '<option value="' + m + '"' + (m === mk ? ' selected' : '') + '>' + monthLabel(m) + '</option>').join('') +
      '</select></div></div>';

    /* دوائر الشهر */
    html += '<div class="card">' + statsGrid([
      [totalStudents, 'الطلبة', 'acc'],
      [ms.present, 'حضور الشهر', 'green'],
      [S.groups.filter(g => !g.archived).length, 'المجموعات', 'blue'],
      [ms.absent, 'غياب الشهر', 'red'],
      [day.present, 'حاضر اليوم', 'acc'],
      [day.absent, 'غائب اليوم', 'blue'],
      [paidCount, 'سدد', 'green'],
      [unpaidCount, 'لسه ما دفعش', 'red']
    ]) + '</div>';

    /* رسوم + نسبة الحضور */
    html += '<div class="grid2">' +
      '<div class="card" style="margin-bottom:0">' +
        '<div class="card-head"><span class="t">الرسوم</span><span class="muted">' + monthShort(mk) + '</span></div>' +
        '<div class="small-note">اللي اتلم</div><b style="color:var(--green);font-size:19px">' + money(ms.paid) + '</b>' +
        '<div class="small-note" style="margin-top:8px">الفاضل</div><b style="color:var(--red);font-size:19px">' + money(remaining) + '</b>' +
      '</div>' +
      '<div class="card" style="margin-bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
        donut(ms.pct) +
        '<div class="small-note" style="margin-top:6px;text-align:center">نسبة الحضور في الشهر</div>' +
      '</div></div>';

    /* محتاجين متابعة */
    if(warns.length){
      html += '<div class="sec-title">محتاجين متابعة <span class="chip red">' + warns.length + '</span></div>';
      warns.slice(0, 4).forEach(w => {
        const reason = [];
        if(w.abs >= 3) reason.push('غاب ' + w.abs + ' مرات ورا بعض');
        if(w.overdueMonths >= 2) reason.push('عليه ' + w.overdueMonths + ' شهر');
        html += '<div class="item flag"><div class="item-top">' +
          '<span class="avatar pink">' + esc(w.st.name.trim()[0] || '؟') + '</span>' +
          '<div class="who"><div class="nm">' + esc(w.st.name) + '</div><div class="sub">' + esc(groupsLabel(w.st)) + ' • ' + esc(reason.join(' • ')) + '</div></div>' +
          '</div><div class="item-actions">' +
          '<button class="btn btn-sm btn-soft" data-action="home.snooze" data-id="' + w.st.id + '">اطمن عليه</button>' +
          '<button class="btn btn-sm btn-green" data-action="home.remind" data-id="' + w.st.id + '">' + ICONS.whatsapp + ' تذكير</button>' +
          '<button class="btn btn-sm btn-outline" data-action="nav.go" data-path="/student/' + w.st.id + '">الملف</button>' +
          '</div></div>';
      });
    }

    /* آخر الدفعات */
    const recent = S.payments.slice().sort((a,b) => a.date < b.date ? 1 : -1).slice(0, 3);
    if(recent.length){
      html += '<div class="sec-title">آخر الدفعات <span class="more" data-action="nav.go" data-path="/receipts">الكل</span></div>';
      recent.forEach(p => {
        const st = getStudent(p.studentId);
        html += '<div class="item tight"><div class="row">' +
          '<div><div style="font-weight:800;font-size:13.5px">' + esc(st ? st.name : 'طالب محذوف') + '</div>' +
          '<div class="sub" style="font-size:11px;color:var(--mut)">' + fmtDate(p.date) + (p.note ? ' • ' + esc(p.note) : '') + '</div></div>' +
          '<div style="text-align:left"><b style="color:var(--green)">' + money(p.amount) + '</b><div><button class="chipbtn" data-action="nav.go" data-path="/receipt/' + p.id + '">إيصال</button></div></div>' +
          '</div></div>';
      });
    }

    return html;
  }
};

function miniStat(label, value, color){
  return '<div style="background:var(--card-2);border-radius:14px;padding:9px 10px">' +
    '<div class="muted" style="font-size:11px">' + esc(label) + '</div>' +
    '<div style="font-weight:800;font-size:15px;color:' + color + '">' + esc(value) + '</div></div>';
}
function donut(pct){
  const p = Math.max(0, Math.min(100, pct));
  return '<div style="width:92px;height:92px;border-radius:50%;display:grid;place-items:center;' +
    'background:conic-gradient(var(--acc) 0 ' + p + '%, var(--bg-soft) ' + p + '% 100%)">' +
    '<div style="width:70px;height:70px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-weight:800;font-size:19px">' + p + '%</div></div>';
}
function monthsMenu(){
  let earliest = thisMonth();
  S.students.forEach(s => { if(s.startDate && monthKeyOf(s.startDate) < earliest) earliest = monthKeyOf(s.startDate); });
  S.payments.forEach(p => { if(p.date && monthKeyOf(p.date) < earliest) earliest = monthKeyOf(p.date); });
  const out = monthRange(earliest, addMonths(thisMonth(), 1));
  return out.reverse();
}

action('home.month', el => { homeMonth = el.value; rerender(); });
action('home.closeDay', () => {
  const dk = todayKey();
  const d = dayStats(dk);
  confirmSheet('تقفيل خزنة اليوم', 'متحصّل ' + plainMoney(d.collected) + ' • مصاريف ' + plainMoney(d.spent) + ' • الصافي ' + plainMoney(d.net), 'اقفل اليوم', () => {
    S.closed[dk] = { collected: d.collected, spent: d.spent, net: d.net, payments: d.payments.length, at: new Date().toISOString() };
    saveState(); rerender(); toast('اتقفل اليوم');
  });
});
action('home.reopenDay', () => {
  const dk = todayKey();
  confirmSheet('افتح اليوم تاني؟', 'هتقدر تسجل دفعات ومصاريف تاني على نفس اليوم.', 'إعادة الفتح', () => {
    delete S.closed[dk]; saveState(); rerender();
  });
});
action('home.snooze', el => {
  S.followups[el.dataset.id] = todayKey();
  saveState(); rerender(); toast('اتعمل — هيفضل مختفي النهارده');
});
action('home.remind', el => {
  const st = getStudent(el.dataset.id);
  if(!st) return;
  const l = studentLedger(st);
  const txt = 'السلام عليكم ' + (st.guardianName || '') + '،\nتذكير بخصوص ' + st.name + ':\n' +
    (l.arrears > 0 ? 'المتأخرات ' + plainMoney(l.arrears) + '.\n' : '') +
    'نتمنى المتابعة، وشكرًا.';
  const link = waLink(st.guardianPhone, txt);
  if(!link){ toast('مفيش رقم ولي أمر'); return; }
  openExternal(link);
});
