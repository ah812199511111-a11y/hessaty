/* ===== الطلاب ===== */
let studentFilter = 'all';

SCREENS.students = {
  title: 'الطلاب',
  render(){
    const dk = todayKey();
    const mk = thisMonth();
    const list = activeStudents().filter(s => studentFilter === 'all' || (s.groupIds||[]).includes(studentFilter));
    const day = dayStats(dk);
    const paidCount = activeStudents().filter(st => { const r = studentLedger(st).rows.find(x => x.mk === mk); return r && r.due > 0 && r.rem <= 0; }).length;
    const unpaidCount = activeStudents().filter(st => { const r = studentLedger(st).rows.find(x => x.mk === mk); return r && r.rem > 0; }).length;

    let html = '';
    html += '<div class="card tight"><div class="row"><span class="muted">عدد الطلاب</span><b style="font-size:20px">' + activeStudents().length + '</b></div></div>';
    html += '<div class="row" style="margin-bottom:10px">' +
      '<button class="btn btn-gold" data-action="student.add">' + ICONS.plus + ' طالب جديد</button>' +
      '<button class="btn btn-icon btn-soft" data-action="student.add">' + ICONS.search + '</button></div>';
    html += '<div class="card">' + statsGrid([
      [day.present, 'حاضر اليوم', 'acc'],
      [day.absent, 'غائب اليوم', 'blue'],
      [paidCount, 'سدد الشهر', 'green'],
      [unpaidCount, 'لم يسدد', 'red']
    ]) + '</div>';
    html += '<div class="card tight"><select class="select" data-action="students.filter">' +
      '<option value="all">كل المجموعات</option>' +
      S.groups.filter(g => !g.archived).map(g => '<option value="' + g.id + '"' + (studentFilter === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') +
      '</select></div>';

    if(!list.length){
      return html + emptyState('مفيش طلاب هنا لسه. ابدأ بإضافة طالب.', 'إضافة طالب', 'student.add');
    }
    list.forEach((st, i) => {
      const l = studentLedger(st);
      const abs = monthMarks(st.id, mk).absent;
      html += '<div class="item">' +
        '<div class="item-top">' +
          '<span class="avatar">' + (i + 1) + '</span>' +
          '<div class="who" data-action="nav.go" data-path="/student/' + st.id + '">' +
            '<div class="nm">' + esc(st.name) + '</div>' +
            '<div class="sub">' + groupsLabel(st) + ' • ' + esc(st.stage || '') + '</div>' +
          '</div>' +
          '<div class="badges">' +
            badge(st.level || 'غير محدد', st.level && st.level !== 'غير محدد' ? 'gold' : '') +
            (abs ? badge('غياب ' + abs, 'pink') : '') +
            (l.arrears > 0 ? badge('متأخر ' + fmtNum(l.arrears), 'red') : '') +
          '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button class="btn btn-sm btn-green" data-action="student.call" data-id="' + st.id + '">' + ICONS.phone + ' اتصال</button>' +
          '<button class="btn btn-sm btn-green" data-action="student.wa" data-id="' + st.id + '">' + ICONS.whatsapp + ' واتساب</button>' +
          '<button class="btn btn-sm btn-outline" data-action="student.edit" data-id="' + st.id + '">' + ICONS.edit + ' تعديل</button>' +
          '<button class="btn btn-sm btn-red" data-action="student.del" data-id="' + st.id + '">' + ICONS.trash + ' حذف</button>' +
        '</div></div>';
    });
    return html;
  }
};

/* ---------- ملف الطالب ---------- */
SCREENS.student = {
  title: () => 'ملف الطالب',
  back: true,
  render(id){
    const st = getStudent(id);
    if(!st) return emptyState('الطالب مش موجود', 'رجوع للطلاب', 'nav.go');
    const mk = thisMonth();
    const l = studentLedger(st);
    const total = monthMarks(st.id, mk);
    const allPresents = Object.keys(S.attendance).filter(dk => (S.attendance[dk][st.id] || {}).status === 'present').sort().reverse();
    const allAbsents = Object.keys(S.attendance).filter(dk => (S.attendance[dk][st.id] || {}).status === 'absent').sort().reverse();
    const rating = studentRating(st, mk);
    let html = '';

    html += '<div class="card">' +
      '<div class="row" style="align-items:flex-start">' +
        '<div class="avatar lg">' + esc(st.name.trim()[0] || '؟') + '</div>' +
        '<div style="flex:1;text-align:right">' +
          '<div style="font-weight:800;font-size:18px">' + esc(st.name) + '</div>' +
          '<div class="sub" style="color:var(--acc);font-size:12px">' + groupsLabel(st) + '</div>' +
          '<div class="sub" style="font-size:11.5px;color:var(--mut)">ولي الأمر: ' + esc(st.guardianName || '—') + ' • ' + esc(st.guardianPhone || '—') + '</div>' +
        '</div>' +
        (st.archived ? badge('مؤرشف', 'red') : (st.active ? badge('نشط', 'green') : badge('موقوف', 'pink'))) +
      '</div>' +
      '<div class="item-actions">' +
        '<button class="btn btn-sm btn-green" data-action="student.call" data-id="' + st.id + '">' + ICONS.phone + ' اتصال</button>' +
        '<button class="btn btn-sm btn-green" data-action="student.wa" data-id="' + st.id + '">' + ICONS.whatsapp + ' واتساب</button>' +
        '<button class="btn btn-sm btn-outline" data-action="student.edit" data-id="' + st.id + '">' + ICONS.edit + ' تعديل البيانات</button>' +
        '<button class="btn btn-sm btn-red" data-action="student.del" data-id="' + st.id + '">' + ICONS.trash + ' حذف</button>' +
      '</div></div>';

    /* المستوى */
    html += '<div class="card tight"><div class="row"><div><div class="muted">المستوى</div><b>' + esc(st.level || 'غير محدد') + '</b></div>' +
      '<button class="btn btn-sm btn-gold" data-action="student.level" data-id="' + st.id + '">تغيير المستوى</button></div></div>';

    /* الحساب */
    html += '<div class="card">' +
      '<div class="card-head"><span class="t">الحساب • ' + monthLabel(mk) + '</span>' +
        '<button class="chipbtn" data-action="student.pay" data-id="' + st.id + '">+ استلم دفعة</button></div>' +
      '<div class="row"><span class="muted">المطلوب</span><b>' + money(l.current.due) + '</b></div>' +
      '<div class="row"><span class="muted">المدفوع</span><b style="color:var(--green)">' + money(l.current.paid) + '</b></div>' +
      '<div class="row"><span class="muted">المتبقي</span><b style="color:var(--red)">' + money(l.current.rem) + '</b></div>' +
      progressBar(l.current.paid, 0, l.current.due) +
      (l.arrears > 0 ? '<div class="row" style="margin-top:8px"><span class="chip red">متأخرات ' + plainMoney(l.arrears) + '</span>' +
        '<button class="btn btn-sm btn-green" data-action="student.remind" data-id="' + st.id + '">' + ICONS.whatsapp + ' تذكير</button></div>' : '') +
      '</div>';

    /* الحضور والغياب */
    html += '<div class="grid2">' +
      '<div class="card" style="margin-bottom:0;text-align:center"><div class="muted">إجمالي الحضور</div><b style="color:var(--green);font-size:24px">' + allPresents.length + '</b></div>' +
      '<div class="card" style="margin-bottom:0;text-align:center"><div class="muted">إجمالي الغياب</div><b style="color:var(--red);font-size:24px">' + allAbsents.length + '</b></div>' +
      '</div>';

    /* التقييم */
    html += '<div class="card tight" style="margin-top:12px"><div class="row"><div><div class="muted">متوسط التقييم (الشهر)</div>' +
      '<b>' + (rating.n ? rating.avg.toFixed(1) + ' / 10' : 'لسه مفيش') + '</b></div>' +
      '<button class="btn btn-sm btn-outline" data-action="nav.go" data-path="/studentReport/' + st.id + '">التقرير الشهري</button></div></div>';

    /* سجل الغياب */
    html += '<div class="sec-title">سجل الغياب (بالتاريخ)</div>';
    if(!allAbsents.length) html += '<div class="card tight"><span class="muted">مفيش غياب مسجل</span></div>';
    allAbsents.slice(0, 12).forEach(dk => {
      html += '<div class="item tight"><div class="row"><span class="chip red">' + dk + '</span>' +
        '<span class="small-note">' + dayName(dk) + '</span>' +
        '<button class="chipbtn" data-action="student.waAbs" data-id="' + st.id + '" data-date="' + dk + '">' + ICONS.whatsapp + ' اعتذار</button></div></div>';
    });

    /* سجل الحضور */
    html += '<div class="sec-title">سجل الحضور</div>';
    if(!allPresents.length) html += '<div class="card tight"><span class="muted">مفيش حضور مسجل</span></div>';
    allPresents.slice(0, 12).forEach(dk => {
      html += '<div class="item tight"><div class="row"><span class="chip green">' + dk + '</span><span class="small-note">' + dayName(dk) + '</span></div></div>';
    });

    /* إدارة */
    html += '<div class="sec-title">إدارة الطالب</div><div class="card">' +
      '<div class="item-actions" style="margin-top:0">' +
      (st.archived
        ? '<button class="btn btn-sm btn-soft" data-action="student.unarchive" data-id="' + st.id + '">' + ICONS.archive + ' رجوع من الأرشيف</button>'
        : '<button class="btn btn-sm btn-soft" data-action="student.archive" data-id="' + st.id + '">' + ICONS.archive + ' أرشفة</button>') +
      (st.active
        ? '<button class="btn btn-sm btn-soft" data-action="student.suspend" data-id="' + st.id + '">إيقاف مؤقت</button>'
        : '<button class="btn btn-sm btn-green" data-action="student.resume" data-id="' + st.id + '">تشغيل تاني</button>') +
      '<button class="btn btn-sm btn-outline" data-action="student.transfer" data-id="' + st.id + '">نقل لمجموعة</button>' +
      '</div>' +
      (st.notes ? '<div class="hr"></div><div class="small-note">' + esc(st.notes) + '</div>' : '') +
      '</div>';
    return html;
  }
};

/* ---------- فورم الطالب ---------- */
function openStudentForm(st){
  const isNew = !st;
  const s = st || { groupIds: [], stage: 'ابتدائي', level: 'غير محدد', startDate: todayKey(), discount: 0, feeOverride: '' };
  const chips = S.groups.filter(g => !g.archived).map(g =>
    '<button type="button" class="chipbtn ' + ((s.groupIds || []).includes(g.id) ? 'on' : '') + '" data-gid="' + g.id + '">' + esc(g.name) + '</button>').join('');
  openSheet(
    '<h3>' + (isNew ? 'طالب جديد' : 'تعديل بيانات الطالب') + '</h3>' +
    '<div class="field"><label>الاسم *</label><input class="input" data-f="name" value="' + esc(s.name || '') + '" placeholder="اسم الطالب"></div>' +
    '<div class="field"><label>المجموعات</label><div class="row wrap" style="gap:6px">' + (chips || '<span class="muted">مفيش مجموعات — اعمل مجموعة الأول</span>') + '</div></div>' +
    '<div class="field"><label>اسم ولي الأمر</label><input class="input" data-f="guardianName" value="' + esc(s.guardianName || '') + '"></div>' +
    '<div class="field"><label>تليفون ولي الأمر (واتساب)</label><input class="input num" type="tel" inputmode="tel" data-f="guardianPhone" value="' + esc(s.guardianPhone || '') + '" placeholder="01xxxxxxxxx"></div>' +
    '<div class="grid2"><div class="field"><label>المرحلة</label><select class="select" data-f="stage">' +
      STAGES.map(x => '<option' + (s.stage === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
    '<div class="field"><label>المستوى</label><select class="select" data-f="level">' +
      LEVELS.map(x => '<option' + (s.level === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div></div>' +
    '<div class="grid2"><div class="field"><label>بيبدأ من</label><input class="input" type="date" data-f="startDate" value="' + (s.startDate || todayKey()) + '"></div>' +
    '<div class="field"><label>خصم شهري (' + cur() + ')</label><input class="input num" type="number" inputmode="decimal" data-f="discount" value="' + (s.discount || 0) + '"></div></div>' +
    '<div class="field"><label>سعر خاص شهري (اختياري)</label><input class="input num" type="number" inputmode="decimal" data-f="feeOverride" value="' + (s.feeOverride == null ? '' : s.feeOverride) + '" placeholder="سيبها فاضية = سعر المجموعة"></div>' +
    '<div class="field"><label>ملاحظات</label><textarea class="textarea" data-f="notes">' + esc(s.notes || '') + '</textarea></div>' +
    '<button class="btn btn-block btn-gold" data-save>حفظ</button>' +
    '<div class="spacer"></div><button class="btn btn-block btn-soft" data-action="sheet.close">إلغاء</button>',
    { onMount(sheet){
      const chosen = new Set(s.groupIds || []);
      sheet.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => {
        const id = b.dataset.gid;
        if(chosen.has(id)){ chosen.delete(id); b.classList.remove('on'); }
        else { chosen.add(id); b.classList.add('on'); }
      });
      sheet.querySelector('[data-save]').onclick = () => {
        const val = k => { const el = sheet.querySelector('[data-f="' + k + '"]'); return el ? el.value.trim() : ''; };
        const name = val('name');
        if(!name){ toast('اكتب اسم الطالب'); return; }
        const data = {
          name,
          groupIds: Array.from(chosen),
          guardianName: val('guardianName'),
          guardianPhone: val('guardianPhone'),
          stage: val('stage'),
          level: val('level'),
          startDate: val('startDate') || todayKey(),
          discount: Number(val('discount') || 0),
          feeOverride: val('feeOverride') === '' ? null : Number(val('feeOverride')),
          notes: val('notes')
        };
        if(isNew){
          S.students.push(Object.assign({ id: uid('s'), active: true, archived: false, createdAt: todayKey() }, data));
          saveState(); closeSheet(); go('/students'); toast('تمت إضافة ' + name);
        } else {
          Object.assign(st, data); saveState(); closeSheet(); rerender(); toast('تم الحفظ');
        }
      };
    }}
  );
}

action('students.filter', el => { studentFilter = el.value; rerender(); });
action('student.add', () => openStudentForm(null));
action('student.edit', el => openStudentForm(getStudent(el.dataset.id)));
action('student.call', el => {
  const st = getStudent(el.dataset.id);
  const link = telLink(st && st.guardianPhone);
  if(!link){ toast('مفيش رقم مسجل'); return; }
  openExternal(link);
});
action('student.level', el => {
  const st = getStudent(el.dataset.id);
  openSheet('<h3>المستوى</h3>' + LEVELS.map(l =>
    '<div class="sheet list-item" data-lvl="' + esc(l) + '">' + esc(l) + (st.level === l ? '<span class="end">✓</span>' : '') + '</div>').join(''),
    { onMount(sheet){
      sheet.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => {
        st.level = b.dataset.lvl; saveState(); closeSheet(); rerender();
      });
    }});
});
action('student.del', el => {
  const st = getStudent(el.dataset.id);
  if(!st) return;
  confirmSheet('حذف ' + st.name + '؟', 'كل سجلات الحضور والدفعات بتاعته هتتشال. لو عايز تحتفظ بالسجل، استخدم الأرشفة.', 'حذف نهائي', () => {
    S.students = S.students.filter(x => x.id !== st.id);
    S.payments = S.payments.filter(p => p.studentId !== st.id);
    S.extras = S.extras.filter(x => x.studentId !== st.id);
    Object.keys(S.attendance).forEach(dk => { delete S.attendance[dk][st.id]; });
    saveState(); go('/students'); toast('تم الحذف');
  }, true);
});
action('student.archive', el => {
  const st = getStudent(el.dataset.id);
  confirmSheet('أرشفة ' + st.name + '؟', 'هيختفي من القوايم، وسجله القديم بيفضل محفوظ.', 'أرشفة', () => {
    st.archived = true; saveState(); go('/students'); toast('تمت الأرشفة');
  });
});
action('student.unarchive', el => {
  const st = getStudent(el.dataset.id); st.archived = false; saveState(); rerender(); toast('رجع من الأرشيف');
});
action('student.suspend', el => {
  const st = getStudent(el.dataset.id);
  confirmSheet('إيقاف ' + st.name + ' مؤقتًا؟', 'هيتشال من الحضور والرسوم لحد ما تشغّله تاني.', 'إيقاف', () => {
    st.active = false; saveState(); rerender();
  });
});
action('student.resume', el => {
  const st = getStudent(el.dataset.id); st.active = true; saveState(); rerender(); toast('اتشغّل تاني');
});
action('student.transfer', el => {
  const st = getStudent(el.dataset.id);
  openSheet('<h3>نقل ' + esc(st.name) + '</h3><p class="muted" style="text-align:center;margin-top:-8px">اختار المجموعة الجديدة — السجل القديم بيفضل زي ما هو.</p>' +
    S.groups.filter(g => !g.archived).map(g =>
      '<div class="sheet list-item" data-gid="' + g.id + '">' + ICONS.grid + '<span>' + esc(g.name) + '</span><span class="end">' + studentsOf(g.id).length + ' طالب</span></div>').join(''),
    { onMount(sheet){
      sheet.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => {
        const gid = b.dataset.gid;
        if(!(st.groupIds || []).includes(gid)) st.groupIds = (st.groupIds || []).concat(gid);
        saveState(); closeSheet(); rerender(); toast('اتنقل / اتضاف للمجموعة');
      });
    }});
});
action('student.wa', el => {
  const st = getStudent(el.dataset.id);
  if(!st) return;
  const l = studentLedger(st);
  const opts = [
    { k:'fees', label:'تذكير رسوم', text:'السلام عليكم ' + (st.guardianName || '') + '،\nتذكير برسوم ' + st.name + ' لشهر ' + monthLabel(thisMonth()) + ':\nالمطلوب ' + plainMoney(l.current.due) + ' — المدفوع ' + plainMoney(l.current.paid) + ' — المتبقي ' + plainMoney(l.current.rem) + '.' + (l.arrears > l.current.rem ? '\nالمتأخرات كلها: ' + plainMoney(l.arrears) + '.' : '') + '\nشكرًا.' },
    { k:'abs', label:'غياب', text:'السلام عليكم ' + (st.guardianName || '') + '،\n' + st.name + ' غاب النهارده ' + fmtDate(todayKey()) + '. لو فيه عذر، طمّنا عليه.' },
    { k:'ok', label:'اطمئنان', text:'السلام عليكم ' + (st.guardianName || '') + '،\nبنطمن على ' + st.name + ' — مستواه وحضوره بيتابعوا معانا. شكرًا.' }
  ];
  openSheet('<h3>رسالة واتساب لولي أمر ' + esc(st.name) + '</h3>' +
    opts.map(o => '<div class="sheet list-item" data-msg="' + o.k + '">' + ICONS.whatsapp + '<span>' + o.label + '</span></div>').join('') +
    '<p class="small-note" style="text-align:center">الرسالة بتفتح في واتساب والإرسال بإيدك.</p>',
    { onMount(sheet){
      sheet.querySelectorAll('[data-msg]').forEach(b => b.onclick = () => {
        const o = opts.find(x => x.k === b.dataset.msg);
        const link = waLink(st.guardianPhone, o.text);
        closeSheet();
        if(!link){ toast('مفيش رقم واتساب لولي الأمر'); return; }
        openExternal(link);
      });
    }});
});
action('student.waAbs', el => {
  const st = getStudent(el.dataset.id);
  const txt = 'السلام عليكم ' + (st.guardianName || '') + '،\n' + st.name + ' غاب يوم ' + fmtDate(el.dataset.date) + '. لو فيه عذر، طمّنا عليه.';
  const link = waLink(st.guardianPhone, txt);
  if(!link){ toast('مفيش رقم واتساب'); return; }
  openExternal(link);
});
action('student.remind', el => {
  const st = getStudent(el.dataset.id);
  const l = studentLedger(st);
  const txt = 'السلام عليكم ' + (st.guardianName || '') + '،\nتذكير بخصوص ' + st.name + ': المتأخرات ' + plainMoney(l.arrears) + '. شكرًا.';
  const link = waLink(st.guardianPhone, txt);
  if(!link){ toast('مفيش رقم واتساب'); return; }
  openExternal(link);
});
