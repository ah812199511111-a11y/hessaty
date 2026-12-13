/* ===== المزيد والضبط ===== */
SCREENS.more = {
  title: 'المزيد',
  render(){
    const mk = thisMonth();
    const expTotal = S.expenses.filter(e => e.date.slice(0,7) === mk).reduce((a,e) => a + Number(e.amount||0), 0);
    const paidTotal = S.payments.filter(p => p.date.slice(0,7) === mk).reduce((a,p) => a + Number(p.amount||0), 0);
    return '<div class="card tight">' +
      '<div class="row" style="align-items:flex-start">' +
      '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:17px">' + esc(S.settings.teacherName || BRAND.name) + '</div>' +
      '<div class="muted" style="font-size:11.5px">' + esc(BRAND.name) + ' • ' + esc(BRAND.mark) + ' — نسخة كاملة أوفلاين</div></div>' +
      '<span class="avatar">' + esc((S.settings.teacherName || BRAND.name).replace('أ. ', '').trim()[0] || '؟') + '</span></div>' +
      '<div class="hr"></div>' +
      '<div class="grid3" style="text-align:center">' +
        '<div><div class="muted">طلاب</div><b>' + activeStudents().length + '</b></div>' +
        '<div><div class="muted">مجموعات</div><b>' + S.groups.filter(g => !g.archived).length + '</b></div>' +
        '<div><div class="muted">صافي الشهر</div><b style="color:var(--green)">' + plainMoney(paidTotal - expTotal) + '</b></div>' +
      '</div></div>' +

      '<div class="list-row" data-action="nav.go" data-path="/settings">' + ICONS.gear + '<span>الضبط</span></div>' +
      '<div class="list-row" data-action="nav.go" data-path="/calendar">' + ICONS.calendar + '<span>التقويم والجدول الأسبوعي</span></div>' +
      '<div class="list-row" data-action="nav.go" data-path="/expenses">' + ICONS.receipt + '<span>مصاريفي</span><span class="end">' + plainMoney(expTotal) + '</span></div>' +
      '<div class="list-row" data-action="nav.go" data-path="/archive">' + ICONS.archive + '<span>الأرشيف</span><span class="end">' + archivedStudents().length + '</span></div>' +
      '<div class="list-row" data-action="more.share">' + ICONS.share + '<span>مشاركة التطبيق</span></div>' +
      '<div class="list-row" data-action="more.full">' + ICONS.crown + '<span>النسخة الكاملة</span><span class="end">مفتوحة</span></div>' +
      '<div class="list-row danger" data-action="more.reset">' + ICONS.logout + '<span>تصفير البيانات</span></div>' +
      '<p class="small-note" style="text-align:center;margin-top:14px">' + esc(BRAND.name) + ' — ' + esc(BRAND.mark) + ' • إصدار ' + BRAND.version + '<br>بياناتك محفوظة على جهازك بس. مفيش سيرفر ومفيش حساب.</p>';
  }
};

action('more.share', async () => {
  const url = location.origin + location.pathname;
  const data = { title: BRAND.name, text: BRAND.name + ' — تطبيق إدارة المدرس', url };
  if(navigator.share){
    try{ await navigator.share(data); return; }catch(e){}
  }
  try{ await navigator.clipboard.writeText(url); toast('اتنسخ لينك التطبيق'); }
  catch(e){ openSheet('<h3>لينك التطبيق</h3><p class="small-note" style="text-align:center;word-break:break-all">' + esc(url) + '</p>'); }
});
action('more.full', () => {
  openSheet('<h3>النسخة الكاملة</h3>' +
    '<p class="small-note" style="text-align:center;line-height:1.9">كل المميزات مفتوحة مجانًا: طلاب غير محدود، مجموعات، حضور وغياب، رسوم ودفعات جزئية، إيصالات، تقارير، تقويم، نسخة احتياطية.<br>مفيش اشتراك ولا دفع ولا إنترنت.</p>' +
    '<button class="btn btn-block btn-gold" data-action="sheet.close">تمام</button>');
});
action('more.reset', () => {
  confirmSheet('تصفير كل البيانات؟', 'هيتشال كل الطلاب والمجموعات والدفعات نهائيًا من الجهاز. اعمل نسخة احتياطية الأول من الضبط.', 'مسح كل حاجة', () => {
    confirmSheet('متأكد؟ مفيش رجوع.', 'الخطوة دي مش بتتراجع.', 'أيوه امسح', () => {
      clearData(); applyTheme(); go('/home'); toast('اتمسحت كل البيانات');
    }, true);
  }, true);
});

/* ---------- الضبط ---------- */
SCREENS.settings = {
  title: 'الضبط',
  back: true,
  render(){
    const s = S.settings;
    let html = '<div class="card">' +
      '<div class="field"><label>اسم المدرس (يظهر في التطبيق والتقارير)</label><input class="input" data-action="set.teacher" value="' + esc(s.teacherName || '') + '"></div>' +
      '<div class="field" style="margin-bottom:0"><label>لغة التطبيق</label><select class="select" disabled><option>العربية</option></select></div>' +
      '</div>';

    html += '<div class="card"><div class="card-head"><span class="t">لون التطبيق</span></div><div class="themes">' +
      THEMES.map(t => '<button class="theme-dot ' + (s.theme === t.id ? 'on' : '') + '" data-action="set.theme" data-v="' + t.id + '">' +
        '<i style="background:' + t.color + '"></i>' + t.name + '</button>').join('') +
      '</div><p class="small-note">اللون بيتطبق فورًا وبيتحفظ.</p></div>';

    html += '<div class="card"><div class="switch ' + (s.dark ? 'on' : '') + '" data-action="set.dark"><div><b>الوضع الليلي</b><div class="small-note">خلفية غامقة ومريحة بالليل</div></div><div class="knob"></div></div></div>';

    html += '<div class="card"><div class="card-head"><span class="t">الرسوم الافتراضية حسب المرحلة</span></div>' +
      STAGES.map(stage => '<div class="field"><label>' + stage + '</label><input class="input num" type="number" inputmode="decimal" data-stage="' + stage + '" value="' + (s.stageFees[stage] || 0) + '"></div>').join('') +
      '<button class="btn btn-block btn-gold" data-action="set.fees">حفظ الرسوم</button></div>';

    html += '<div class="card"><div class="card-head"><span class="t">قفل التطبيق</span><span class="chip ' + (s.passHash ? 'green' : '') + '">' + (s.passHash ? 'مفعّل' : 'مقفول') + '</span></div>' +
      (s.passHash
        ? '<div class="item-actions" style="margin-top:0">' +
            '<button class="btn btn-sm btn-gold" data-action="lock.change">تغيير الباسوورد</button>' +
            '<button class="btn btn-sm btn-soft" data-action="lock.disable">إيقاف القفل</button>' +
            '<button class="btn btn-sm btn-outline" data-action="lock.now">اقفل دلوقتي</button>' +
          '</div>'
        : '<button class="btn btn-block btn-gold" data-action="lock.set">تشغيل الباسوورد</button>') +
      '</div>';

    html += '<div class="card"><div class="field" style="margin-bottom:0"><label>العملة</label><input class="input" data-action="set.currency" value="' + esc(s.currency) + '"></div></div>';

    html += '<div class="card"><div class="card-head"><span class="t">نسخة احتياطية</span></div>' +
      '<div class="item-actions" style="margin-top:0">' +
        '<button class="btn btn-sm btn-gold" data-action="set.backup">تنزيل نسخة</button>' +
        '<button class="btn btn-sm btn-soft" data-action="set.restore">استرجاع نسخة</button>' +
      '</div><p class="small-note">النسخة ملف على جهازك — احفظه في الملفات أو أرسله لنفسك على واتساب.</p>' +
      '<input type="file" accept="application/json,.json" data-restore-file hidden></div>';

    html += '<div class="card"><div class="card-head"><span class="t">عن التطبيق</span></div>' +
      '<div class="kv"><span class="k">الاسم</span><span class="v">' + esc(BRAND.name) + ' — ' + esc(BRAND.mark) + '</span></div>' +
      '<div class="kv"><span class="k">الإصدار</span><span class="v">' + BRAND.version + '</span></div>' +
      '<div class="kv"><span class="k">التخزين</span><span class="v">على الجهاز (localStorage)</span></div>' +
      '<div class="kv"><span class="k">الإنترنت</span><span class="v">مش مطلوب</span></div></div>';

    return html;
  },
  after(){
    const file = document.querySelector('[data-restore-file]');
    if(file) file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try{
          const obj = JSON.parse(String(reader.result));
          if(!obj || obj.v !== 1 || !Array.isArray(obj.students)) throw new Error('ملف مش صالح');
          confirmSheet('استرجاع النسخة؟', 'البيانات الحالية هتتبدل بالنسخة اللي في الملف.', 'استرجاع', () => {
            S = obj; saveState(); applyTheme(); go('/home'); toast('تم الاسترجاع');
          });
        }catch(e){ toast('الملف مش صالح'); }
      };
      reader.readAsText(f);
    });
  }
};

action('set.teacher', el => { S.settings.teacherName = el.value.trim(); saveState(); });
action('set.currency', el => { S.settings.currency = el.value.trim() || 'ج.م'; saveState(); });
action('set.theme', el => { S.settings.theme = el.dataset.v; saveState(); applyTheme(); rerender(); });
action('set.dark', () => { S.settings.dark = !S.settings.dark; saveState(); applyTheme(); rerender(); });
action('set.fees', () => {
  document.querySelectorAll('[data-stage]').forEach(inp => { S.settings.stageFees[inp.dataset.stage] = Number(inp.value || 0); });
  saveState(); toast('تم حفظ الرسوم');
});
action('set.backup', () => {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hessaty-backup-' + todayKey() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('النسخة اتجهزت');
});
action('set.restore', () => {
  const f = document.querySelector('[data-restore-file]');
  if(f) f.click();
});

/* ---------- مصاريفي ---------- */
SCREENS.expenses = {
  title: 'مصاريفي',
  back: true,
  render(){
    const mk = thisMonth();
    const list = S.expenses.filter(e => e.date.slice(0,7) === mk).sort((a,b) => a.date < b.date ? 1 : -1);
    const total = list.reduce((a,e) => a + Number(e.amount||0), 0);
    const collected = S.payments.filter(p => p.date.slice(0,7) === mk).reduce((a,p) => a + Number(p.amount||0), 0);
    let html = '<div class="card">' +
      '<div class="card-head"><span class="t">' + monthLabel(mk) + '</span></div>' +
      '<div class="grid3" style="text-align:center">' +
        '<div><div class="muted">متحصّل</div><b style="color:var(--green)">' + plainMoney(collected) + '</b></div>' +
        '<div><div class="muted">مصاريف</div><b style="color:var(--red)">' + plainMoney(total) + '</b></div>' +
        '<div><div class="muted">الصافي</div><b>' + plainMoney(collected - total) + '</b></div>' +
      '</div></div>';
    html += '<button class="btn btn-gold" data-action="exp.add" style="width:100%;margin-bottom:12px">' + ICONS.plus + ' مصروف جديد</button>';
    if(!list.length) return html + emptyState('مفيش مصاريف مسجلة الشهر ده', null);
    list.forEach(e => {
      html += '<div class="item tight"><div class="row"><div><b style="font-size:13.5px">' + esc(e.label || 'مصروف') + '</b>' +
        '<div class="sub" style="font-size:11px;color:var(--mut)">' + fmtDate(e.date) + '</div></div>' +
        '<div class="row" style="gap:8px"><b style="color:var(--red)">' + money(e.amount) + '</b>' +
        '<button class="chipbtn" data-action="exp.del" data-id="' + e.id + '">' + ICONS.trash + '</button></div></div></div>';
    });
    return html;
  }
};
action('exp.add', () => {
  openSheet('<h3>مصروف جديد</h3>' +
    '<div class="field"><label>النوع</label><select class="select" data-label><option>مواصلات</option><option>طباعة</option><option>مكان</option><option>أخرى</option></select></div>' +
    '<div class="field"><label>المبلغ (' + cur() + ')</label><input class="input num" type="number" inputmode="decimal" data-amt></div>' +
    '<div class="field"><label>التاريخ</label><input class="input" type="date" data-date value="' + todayKey() + '"></div>' +
    '<button class="btn btn-block btn-gold" data-save>حفظ</button>',
    { onMount(sheet){
      sheet.querySelector('[data-save]').onclick = () => {
        const amt = Number(sheet.querySelector('[data-amt]').value);
        if(!amt){ toast('اكتب مبلغ'); return; }
        S.expenses.push({ id: uid('e'), amount: amt, date: sheet.querySelector('[data-date]').value || todayKey(), label: sheet.querySelector('[data-label]').value });
        saveState(); closeSheet(); rerender(); toast('اتسجل');
      };
    }});
});
action('exp.del', el => {
  S.expenses = S.expenses.filter(e => e.id !== el.dataset.id);
  saveState(); rerender();
});

/* ---------- الأرشيف ---------- */
SCREENS.archive = {
  title: 'الأرشيف',
  back: true,
  render(){
    const list = archivedStudents();
    if(!list.length) return emptyState('مفيش طلاب في الأرشيف', null);
    return list.map(st => {
      const l = studentLedger(st);
      return '<div class="item"><div class="item-top">' +
        '<span class="avatar">' + esc(st.name.trim()[0] || '؟') + '</span>' +
        '<div class="who"><div class="nm">' + esc(st.name) + '</div><div class="sub">' + groupsLabel(st) + ' • متأخرات ' + plainMoney(l.arrears) + '</div></div>' +
        '</div><div class="item-actions">' +
        '<button class="btn btn-sm btn-green" data-action="student.unarchive" data-id="' + st.id + '">رجوع للنشط</button>' +
        '<button class="btn btn-sm btn-outline" data-action="nav.go" data-path="/student/' + st.id + '">الملف</button>' +
        '<button class="btn btn-sm btn-red" data-action="student.del" data-id="' + st.id + '">حذف</button>' +
        '</div></div>';
    }).join('');
  }
};

/* ---------- باسوورد ---------- */
function passSheet(title, fields, onOk){
  openSheet('<h3>' + esc(title) + '</h3>' +
    fields.map(f => '<div class="field"><label>' + esc(f.label) + '</label><input class="input" type="password" data-p="' + f.key + '" autocomplete="off"></div>').join('') +
    '<button class="btn btn-block btn-gold" data-save>حفظ</button>' +
    '<div class="spacer"></div><button class="btn btn-block btn-soft" data-action="sheet.close">إلغاء</button>',
    { onMount(sheet){
      sheet.querySelector('[data-save]').onclick = () => {
        const vals = {};
        sheet.querySelectorAll('[data-p]').forEach(i => { vals[i.dataset.p] = i.value.trim(); });
        onOk(vals, sheet);
      };
    }});
}
action('lock.set', () => {
  passSheet('تشغيل باسوورد', [{ key:'p1', label:'الباسوورد الجديد (٤ أرقام أو نص)' }, { key:'p2', label:'تأكيد الباسوورد' }], (v) => {
    if(!v.p1 || v.p1.length < 4){ toast('٤ حروف/أرقام على الأقل'); return; }
    if(v.p1 !== v.p2){ toast('مش متطابق'); return; }
    S.settings.passHash = hashPass(v.p1); saveState(); closeSheet(); rerender(); toast('القفل اتفعّل');
  });
});
action('lock.change', () => {
  passSheet('تغيير الباسوورد', [{ key:'old', label:'الباسوورد الحالي' }, { key:'p1', label:'الباسوورد الجديد' }, { key:'p2', label:'تأكيد الجديد' }], (v) => {
    if(hashPass(v.old) !== S.settings.passHash){ toast('الباسوورد الحالي غلط'); return; }
    if(!v.p1 || v.p1.length < 4){ toast('٤ حروف/أرقام على الأقل'); return; }
    if(v.p1 !== v.p2){ toast('مش متطابق'); return; }
    S.settings.passHash = hashPass(v.p1); saveState(); closeSheet(); rerender(); toast('اتغير');
  });
});
action('lock.disable', () => {
  passSheet('إيقاف القفل', [{ key:'old', label:'الباسوورد الحالي' }], (v) => {
    if(hashPass(v.old) !== S.settings.passHash){ toast('الباسوورد غلط'); return; }
    S.settings.passHash = ''; saveState(); closeSheet(); rerender(); toast('القفل اتوقف');
  });
});
action('lock.now', () => { unlocked = false; rerender(); });
