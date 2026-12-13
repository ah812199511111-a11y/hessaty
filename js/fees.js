/* ===== الرسوم ===== */
let feeMonth = null;
let feeGroup = 'all';

SCREENS.fees = {
  title: 'رسوم الشهر',
  render(){
    if(!feeMonth) feeMonth = thisMonth();
    const mk = feeMonth;
    const list = activeStudents().filter(s => feeGroup === 'all' || (s.groupIds || []).includes(feeGroup));
    let due = 0, paid = 0, paidN = 0, unpaidN = 0;
    const rows = list.map(st => {
      const l = studentLedger(st);
      const r = l.rows.find(x => x.mk === mk) || { due:0, paid:0, rem:0, extras:0 };
      due += r.due; paid += r.paid;
      if(r.due > 0 && r.rem <= 0) paidN++;
      if(r.rem > 0) unpaidN++;
      return { st, r, l };
    });
    let html = monthNav(mk, 'fees.month');
    html += '<div class="card tight"><select class="select" data-action="fees.group">' +
      '<option value="all">كل المجموعات</option>' +
      S.groups.filter(g => !g.archived).map(g => '<option value="' + g.id + '"' + (feeGroup === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') +
      '</select></div>';
    html += '<div class="grid2">' +
      '<div class="card" style="margin-bottom:0"><div class="muted">سدد</div><b style="color:var(--green);font-size:24px">' + paidN + '</b></div>' +
      '<div class="card" style="margin-bottom:0"><div class="muted">لسه ما دفعش</div><b style="color:var(--red);font-size:24px">' + unpaidN + '</b></div>' +
      '<div class="card" style="margin-bottom:0"><div class="muted">المفروض يتلم</div><b style="font-size:19px">' + money(due) + '</b></div>' +
      '<div class="card" style="margin-bottom:0"><div class="muted">اللي اتلم</div><b style="color:var(--green);font-size:19px">' + money(paid) + '</b></div>' +
      '</div>';

    if(!rows.length) return html + emptyState('مفيش طلاب في الفلتر ده', 'الطلبة', 'nav.go');

    html += '<div class="sec-title">تفاصيل الطلبة</div>';
    rows.forEach(({ st, r, l }) => {
      html += '<div class="item">' +
        '<div class="item-top">' +
          '<span class="avatar ' + (r.rem > 0 ? 'pink' : 'green') + '">' + esc(st.name.trim()[0] || '؟') + '</span>' +
          '<div class="who"><div class="nm">' + esc(st.name) + '</div>' +
            '<div class="sub">' + groupsLabel(st) + ' • ' + (r.due ? plainMoney(r.due) : 'مفيش مطلوب') + (r.extras ? ' (منها ' + plainMoney(r.extras) + ' إضافي)' : '') + '</div></div>' +
          (r.rem > 0 ? badge('فاضل ' + fmtNum(r.rem), 'red') : (r.due ? badge('مسدد', 'green') : badge('—'))) +
        '</div>' +
        progressBar(r.paid, r.extras, r.due) +
        '<div class="fee-line"><span>المطلوب <b>' + fmtNum(r.due) + '</b></span><span>اللي اتدفع <b style="color:var(--green)">' + fmtNum(r.paid) + '</b></span><span>الفاضل <b style="color:var(--red)">' + fmtNum(r.rem) + '</b></span></div>' +
        (l.arrears > 0 && l.arrears > r.rem ? '<div class="fee-line"><span class="chip red">متأخرات كلها ' + plainMoney(l.arrears) + '</span></div>' : '') +
        '<div class="item-actions">' +
          '<button class="btn btn-sm btn-green" data-action="fees.pay" data-id="' + st.id + '">استلم دفعة</button>' +
          (r.rem > 0 ? '<button class="btn btn-sm btn-soft" data-action="fees.full" data-id="' + st.id + '">دفع الكل</button>' : '<button class="btn btn-sm btn-soft" data-action="fees.unpay" data-id="' + st.id + '">لسه ما دفعش</button>') +
          '<button class="btn btn-sm btn-outline" data-action="fees.extra" data-id="' + st.id + '">+ إضافي</button>' +
          '<button class="btn btn-sm btn-soft" data-action="fees.history" data-id="' + st.id + '">' + ICONS.receipt + ' كشف</button>' +
        '</div></div>';
    });
    return html;
  }
};

function addPayment(st, amount, note, date){
  const p = { id: uid('p'), studentId: st.id, amount: Number(amount), date: date || todayKey(), month: monthKeyOf(date || todayKey()), note: note || '' };
  S.payments.push(p);
  saveState();
  return p;
}

action('fees.month', el => {
  feeMonth = addMonths(feeMonth || thisMonth(), el.dataset.dir === 'next' ? 1 : -1);
  rerender();
});
action('fees.group', el => { feeGroup = el.value; rerender(); });
action('fees.pay', el => {
  const st = getStudent(el.dataset.id);
  const l = studentLedger(st);
  const def = Math.max(0, l.arrears);
  promptAmount('استلم دفعة من ' + st.name, def || '', (amount, note, date) => {
    const p = addPayment(st, amount, note, date);
    go('/receipt/' + p.id);
  });
});
action('fees.full', el => {
  const st = getStudent(el.dataset.id);
  const l = studentLedger(st);
  const amount = Math.max(0, l.arrears);
  if(!amount){ toast('مفيش متبقي'); return; }
  confirmSheet('دفع الكل؟', 'هتتسجل دفعة ' + plainMoney(amount) + ' لـ ' + st.name + '.', 'استلم', () => {
    const p = addPayment(st, amount, 'سداد كامل', todayKey());
    go('/receipt/' + p.id);
  });
});
action('fees.unpay', el => {
  const st = getStudent(el.dataset.id);
  const mk = feeMonth || thisMonth();
  const pays = S.payments.filter(p => p.studentId === st.id && p.date.slice(0,7) === mk);
  if(!pays.length){ toast('مفيش دفعات مسجلة الشهر ده'); return; }
  confirmSheet('ترجّع الحالة لـ «لسه ما دفعش»؟', 'هتتشال ' + pays.length + ' دفعة مسجلة في ' + monthLabel(mk) + ' بقيمة ' + plainMoney(pays.reduce((a,p) => a + Number(p.amount), 0)) + '.', 'مسح الدفعات', () => {
    S.payments = S.payments.filter(p => !pays.includes(p));
    saveState(); rerender(); toast('اتشالت');
  }, true);
});
action('fees.extra', el => {
  const st = getStudent(el.dataset.id);
  openSheet('<h3>مصروف إضافي على ' + esc(st.name) + '</h3>' +
    '<div class="field"><label>النوع</label><select class="select" data-type><option>مذكرة</option><option>رحلة</option><option>أخرى</option></select></div>' +
    '<div class="field"><label>المبلغ (' + cur() + ')</label><input class="input num" type="number" inputmode="decimal" data-amt></div>' +
    '<div class="field"><label>الشهر</label><input class="input" type="month" data-mk value="' + (feeMonth || thisMonth()) + '"></div>' +
    '<button class="btn btn-block btn-gold" data-save>ضيف</button>',
    { onMount(sheet){
      sheet.querySelector('[data-save]').onclick = () => {
        const amt = Number(sheet.querySelector('[data-amt]').value);
        if(!amt){ toast('اكتب مبلغ'); return; }
        const type = sheet.querySelector('[data-type]').value;
        const mk = sheet.querySelector('[data-mk]').value || (feeMonth || thisMonth());
        S.extras.push({ id: uid('x'), studentId: st.id, amount: amt, date: mk + '-01', label: type, month: mk });
        saveState(); closeSheet(); rerender(); toast('اتضاف');
      };
    }});
});
action('fees.history', el => { go('/student/' + el.dataset.id); });

/* ---------- كشف حساب / إيصال ---------- */
SCREENS.receipt = {
  title: () => 'إيصال دفع',
  back: true,
  render(id){
    const p = S.payments.find(x => x.id === id);
    if(!p) return emptyState('الإيصال مش موجود', 'الرسوم', 'nav.go');
    const st = getStudent(p.studentId);
    const l = st ? studentLedger(st) : { arrears: 0, current: { rem: 0 } };
    return '<div class="card">' +
      '<div class="receipt">' +
        '<div class="rc-head"><div class="rc-brand">' + esc(BRAND.name) + '<small>' + esc(BRAND.mark) + '</small></div>' +
        '<div class="small-note">' + esc(S.settings.teacherName || '') + ' • إيصال استلام</div></div>' +
        '<div class="rc-row"><span>الطالب</span><b>' + esc(st ? st.name : '—') + '</b></div>' +
        '<div class="rc-row"><span>المجموعة</span><b>' + esc(st ? groupsLabel(st) : '—') + '</b></div>' +
        '<div class="rc-row"><span>التاريخ</span><b>' + fmtDate(p.date) + '</b></div>' +
        (p.note ? '<div class="rc-row"><span>البيان</span><b>' + esc(p.note) + '</b></div>' : '') +
        '<div class="rc-total">' + plainMoney(p.amount) + '</div>' +
        '<div class="rc-row"><span>الفاضل عليه</span><b style="color:var(--red)">' + plainMoney(l.arrears) + '</b></div>' +
        '<div class="small-note" style="text-align:center;margin-top:8px">شكرًا لتعاونكم — ' + esc(BRAND.name) + '</div>' +
      '</div>' +
      '<div class="item-actions no-print" style="margin-top:12px">' +
        '<button class="btn btn-sm btn-gold" data-action="receipt.print">' + ICONS.print + ' طباعة / PDF</button>' +
        '<button class="btn btn-sm btn-green" data-action="receipt.wa" data-id="' + p.id + '">' + ICONS.whatsapp + ' واتساب</button>' +
        '<button class="btn btn-sm btn-soft" data-action="nav.go" data-path="/fees">تمام</button>' +
      '</div></div>' +
      '<div class="card"><div class="card-head"><span class="t">كشف حساب ' + esc(st ? st.name : '') + '</span></div>' +
        (st ? studentLedger(st).rows.slice(-6).reverse().map(r =>
          '<div class="kv"><span class="k">' + monthLabel(r.mk) + '</span><span class="v">' +
          (r.rem > 0 ? '<span style="color:var(--red)">فاضل ' + fmtNum(r.rem) + '</span>' : '<span style="color:var(--green)">مسدد</span>') +
          '</span></div>').join('') : '') +
      '</div>';
  }
};
action('receipt.print', () => window.print());
action('receipt.wa', el => {
  const p = S.payments.find(x => x.id === el.dataset.id);
  const st = getStudent(p.studentId);
  const l = studentLedger(st);
  const txt = 'إيصال استلام — ' + BRAND.name + '\n' +
    'الطالب: ' + st.name + '\n' +
    'التاريخ: ' + fmtDate(p.date) + '\n' +
    'المبلغ: ' + plainMoney(p.amount) + (p.note ? '\nالبيان: ' + p.note : '') + '\n' +
    'الفاضل: ' + plainMoney(l.arrears) + '\nشكرًا.';
  const link = waLink(st.guardianPhone, txt);
  if(!link){ toast('مفيش رقم واتساب'); return; }
  openExternal(link);
});

SCREENS.receipts = {
  title: () => 'كل الدفعات',
  back: true,
  render(){
    const list = S.payments.slice().sort((a,b) => a.date < b.date ? 1 : -1);
    if(!list.length) return emptyState('مفيش دفعات مسجلة لسه', 'الرسوم', 'nav.go');
    let html = '<div class="card tight"><div class="row"><span class="muted">كل الدفعات</span><b>' + money(list.reduce((a,p) => a + Number(p.amount), 0)) + '</b></div></div>';
    list.slice(0, 80).forEach(p => {
      const st = getStudent(p.studentId);
      html += '<div class="item tight" data-action="nav.go" data-path="/receipt/' + p.id + '"><div class="row">' +
        '<div><div style="font-weight:800;font-size:13.5px">' + esc(st ? st.name : '—') + '</div>' +
        '<div class="sub" style="font-size:11px;color:var(--mut)">' + fmtDate(p.date) + (p.note ? ' • ' + esc(p.note) : '') + '</div></div>' +
        '<b style="color:var(--green)">' + money(p.amount) + '</b></div></div>';
    });
    return html;
  }
};
