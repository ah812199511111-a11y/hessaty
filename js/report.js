/* ===== التقرير ===== */
let repMonth = null;
let repStudent = null;

SCREENS.report = {
  title: 'التقرير الشهري',
  render(){
    if(!repMonth) repMonth = thisMonth();
    const mk = repMonth;
    const list = activeStudents();
    if(!list.length) return emptyState('ضيف طلاب الأول عشان يبقى فيه تقرير', 'الطلاب', 'nav.go');
    if(!repStudent || !getStudent(repStudent)) repStudent = list[0].id;
    const st = getStudent(repStudent);
    const rep = studentMonthReport(st, mk);
    const ev = rep.ev;

    let html = monthNav(mk, 'rep.month');
    html += '<div class="card tight"><label class="muted" style="font-size:12px">الطالب</label>' +
      '<select class="select" data-action="rep.student">' +
      list.map(s => '<option value="' + s.id + '"' + (s.id === st.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') +
      '</select></div>';

    /* ملخص */
    html += '<div class="card">' +
      '<div class="row"><div><div style="font-weight:800;font-size:17px">' + esc(st.name) + '</div>' +
      '<div class="sub" style="color:var(--acc)">' + groupsLabel(st) + ' • ' + esc(st.level || 'غير محدد') + '</div></div>' +
      '<span class="avatar lg">' + esc(st.name.trim()[0] || '؟') + '</span></div>' +
      '<div class="grid3" style="margin-top:12px;text-align:center">' +
        '<div><div class="muted">حضور</div><b style="color:var(--green);font-size:18px">' + rep.m.present + '</b></div>' +
        '<div><div class="muted">غياب</div><b style="color:var(--red);font-size:18px">' + rep.m.absent + '</b></div>' +
        '<div><div class="muted">التقييم</div><b style="font-size:18px">' + (rep.rating.n ? rep.rating.avg.toFixed(1) : '—') + '</b></div>' +
      '</div></div>';

    /* التقييم الشهري */
    html += '<div class="card">' +
      '<div class="card-head"><span class="t">التقييم الشهري</span><span class="muted">من 10 لكل أسبوع</span></div>' +
      '<div class="grid3" style="gap:8px;margin-bottom:10px">' +
      [0,1,2,3,4].map(i => '<div class="field" style="margin:0"><label style="text-align:center">أ' + (i+1) + '</label>' +
        '<input class="input num" style="text-align:center;padding:9px 4px" type="number" min="0" max="10" inputmode="numeric" data-week="' + i + '" value="' + (ev.weeks[i] == null ? '' : ev.weeks[i]) + '"></div>').join('') +
      '</div>' +
      '<div class="field"><label>التقييم العام</label><select class="select" data-rating>' +
        LEVELS.map(l => '<option' + (ev.rating === l ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>ملاحظات</label><textarea class="textarea" data-notes placeholder="ملاحظات تظهر في التقرير">' + esc(ev.notes || '') + '</textarea></div>' +
      '<button class="btn btn-block btn-gold" data-action="rep.save">حفظ التقييم</button></div>';

    /* الرسوم */
    html += '<div class="sec-title">الرسوم الشهرية</div><div class="card">' +
      studentLedger(st).rows.slice(-4).reverse().map(r =>
        '<div class="row" style="padding:7px 0;border-bottom:1px dashed var(--line)">' +
        '<div><b style="font-size:13.5px">' + monthLabel(r.mk) + '</b><div class="sub" style="font-size:11px;color:var(--mut)">' + plainMoney(r.due) + ' • مدفوع ' + plainMoney(r.paid) + '</div></div>' +
        (r.rem > 0
          ? '<div class="row" style="gap:6px"><span class="chip red">متبقي ' + fmtNum(r.rem) + '</span><button class="chipbtn" data-action="rep.pay" data-id="' + st.id + '">سدد</button></div>'
          : '<span class="chip green">مسدد</span>') +
        '</div>').join('') +
      '</div>';

    html += '<button class="btn btn-block btn-gold" data-action="rep.open" data-id="' + st.id + '" style="margin-top:4px">التقرير الشهري للطالب</button>';
    return html;
  }
};

action('rep.month', el => { repMonth = addMonths(repMonth || thisMonth(), el.dataset.dir === 'next' ? 1 : -1); rerender(); });
action('rep.student', el => { repStudent = el.value; rerender(); });
action('rep.save', () => {
  const mk = repMonth || thisMonth();
  const st = getStudent(repStudent);
  if(!S.evaluations[mk]) S.evaluations[mk] = {};
  const weeks = Array.from(document.querySelectorAll('[data-week]')).map(i => i.value === '' ? '' : Number(i.value));
  const rating = (document.querySelector('[data-rating]') || {}).value || '';
  const notes = (document.querySelector('[data-notes]') || {}).value || '';
  S.evaluations[mk][st.id] = { weeks, rating, notes };
  saveState(); toast('تم حفظ التقييم');
});
action('rep.pay', el => {
  const st = getStudent(el.dataset.id);
  const l = studentLedger(st);
  promptAmount('سدد لـ ' + st.name, Math.max(0, l.arrears), (amount, note, date) => {
    const p = addPayment(st, amount, note, date);
    go('/receipt/' + p.id);
  });
});
action('rep.open', el => go('/studentReport/' + el.dataset.id));

/* ---------- تقرير الطالب ---------- */
SCREENS.studentReport = {
  title: () => 'التقرير الشهري للطالب',
  back: true,
  render(id){
    const st = getStudent(id);
    if(!st) return emptyState('الطالب مش موجود', 'رجوع', 'nav.go');
    const mk = repMonth || thisMonth();
    const rep = studentMonthReport(st, mk);
    const l = studentLedger(st);
    const total = rep.m.present + rep.m.absent;
    const pct = total ? Math.round(rep.m.present / total * 100) : 0;
    let html = '<div class="card">' +
      '<div class="row"><div><div style="font-weight:800;font-size:18px">' + esc(st.name) + '</div>' +
      '<div class="sub" style="color:var(--acc)">' + groupsLabel(st) + '</div>' +
      '<div class="sub">ولي الأمر: ' + esc(st.guardianName || '—') + '</div></div>' +
      '<span class="avatar lg">' + esc(st.name.trim()[0] || '؟') + '</span></div>' +
      '<div class="hr"></div>' +
      '<div class="kv"><span class="k">الشهر</span><span class="v">' + monthLabel(mk) + '</span></div>' +
      '<div class="kv"><span class="k">الحضور</span><span class="v" style="color:var(--green)">' + rep.m.present + ' حصة</span></div>' +
      '<div class="kv"><span class="k">الغياب</span><span class="v" style="color:var(--red)">' + rep.m.absent + ' حصة</span></div>' +
      '<div class="kv"><span class="k">نسبة الحضور</span><span class="v">' + pct + '%</span></div>' +
      '<div class="kv"><span class="k">التقييم</span><span class="v">' + (rep.rating.n ? rep.rating.avg.toFixed(1) + ' / 10' : '—') + ' • ' + esc(rep.ev.rating || 'غير محدد') + '</span></div>' +
      '<div class="kv"><span class="k">المستحق</span><span class="v">' + plainMoney(rep.row.due) + '</span></div>' +
      '<div class="kv"><span class="k">المدفوع</span><span class="v" style="color:var(--green)">' + plainMoney(rep.row.paid) + '</span></div>' +
      '<div class="kv"><span class="k">المتبقي</span><span class="v" style="color:var(--red)">' + plainMoney(rep.row.rem) + '</span></div>' +
      (l.arrears > rep.row.rem ? '<div class="kv"><span class="k">متأخرات سابقة</span><span class="v" style="color:var(--red)">' + plainMoney(l.arrears - rep.row.rem) + '</span></div>' : '') +
      (rep.ev.notes ? '<div class="hr"></div><div class="small-note">ملاحظات: ' + esc(rep.ev.notes) + '</div>' : '') +
      '</div>';

    html += '<div class="sec-title">أيام الغياب</div>';
    if(!rep.absences.length) html += '<div class="card tight"><span class="muted">مفيش غياب الشهر ده</span></div>';
    rep.absences.forEach(dk => {
      const note = (attOf(dk, st.id) || {}).note;
      html += '<div class="item tight"><div class="row"><span class="chip red">' + fmtDate(dk) + '</span><span class="small-note">' + dayName(dk) + (note ? ' • ' + esc(note) : '') + '</span></div></div>';
    });

    html += '<div class="sec-title">أيام الحضور</div><div class="card tight"><div class="row wrap" style="gap:6px">' +
      (rep.presents.length ? rep.presents.map(dk => '<span class="chip green">' + parseISO(dk).getDate() + ' ' + monthShort(mk) + '</span>').join('') : '<span class="muted">مفيش حضور مسجل</span>') +
      '</div></div>';

    html += '<div class="item-actions no-print" style="margin-top:12px">' +
      '<button class="btn btn-gold" data-action="repShare.wa" data-id="' + st.id + '">' + ICONS.whatsapp + ' إرسال لولي الأمر</button>' +
      '<button class="btn btn-soft" data-action="receipt.print">' + ICONS.print + ' طباعة / PDF</button>' +
      '</div>';
    return html;
  }
};

action('repShare.wa', el => {
  const st = getStudent(el.dataset.id);
  const mk = repMonth || thisMonth();
  const rep = studentMonthReport(st, mk);
  const l = studentLedger(st);
  const txt = 'تقرير ' + monthLabel(mk) + ' — ' + st.name + '\n' +
    'الحضور: ' + rep.m.present + ' حصة\n' +
    'الغياب: ' + rep.m.absent + ' حصة\n' +
    (rep.rating.n ? 'التقييم: ' + rep.rating.avg.toFixed(1) + '/10\n' : '') +
    'المستحق: ' + plainMoney(rep.row.due) + ' — المدفوع: ' + plainMoney(rep.row.paid) + ' — المتبقي: ' + plainMoney(rep.row.rem) + '\n' +
    (rep.ev.notes ? 'ملاحظات: ' + rep.ev.notes + '\n' : '') +
    '\n' + BRAND.name + ' — ' + (S.settings.teacherName || '');
  const link = waLink(st.guardianPhone, txt);
  if(!link){ toast('مفيش رقم واتساب'); return; }
  openExternal(link);
});
