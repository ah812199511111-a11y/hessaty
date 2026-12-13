/* ===== المجموعات ===== */
let groupFilter = 'all';

SCREENS.groups = {
  title: 'المجموعات',
  render(){
    const dk = todayKey();
    const mk = thisMonth();
    const gs = S.groups.filter(g => !g.archived);
    let html = '';
    html += '<div class="card tight"><div class="row"><span class="muted">عدد المجموعات</span><b style="font-size:20px">' + gs.length + '</b></div></div>';
    html += '<button class="btn btn-gold" data-action="group.add" style="width:100%;margin-bottom:12px">' + ICONS.plus + ' مجموعة جديدة</button>';

    const onDay = studentsOnDay(dk);
    const presentToday = onDay.filter(st => (attOf(dk, st.id) || {}).status === 'present').length;
    const absentToday = onDay.filter(st => (attOf(dk, st.id) || {}).status === 'absent').length;
    html += '<div class="card">' + statsGrid([
      [gs.length, 'مجموعات', 'acc'],
      [activeStudents().filter(s => (s.groupIds || []).length).length, 'طلاب بالمجموعات', 'blue'],
      [presentToday, 'حاضر اليوم', 'red'],
      [absentToday, 'غائب اليوم', 'purple']
    ]) + '</div>';

    if(!gs.length) return html + emptyState('مفيش مجموعات. اعمل أول مجموعة وحدد أيامها.', 'مجموعة جديدة', 'group.add');

    gs.forEach(g => {
      const sts = studentsOf(g.id);
      const att = sts.map(s => (attOf(dk, s.id) || {}).status);
      const present = att.filter(x => x === 'present').length;
      const absent = att.filter(x => x === 'absent').length;
      let collected = 0, paidN = 0, unpaidN = 0;
      sts.forEach(s => {
        const r = studentLedger(s).rows.find(x => x.mk === mk);
        if(r){ collected += r.paid; if(r.rem > 0) unpaidN++; else if(r.due > 0) paidN++; }
      });
      html += '<div class="item" data-action="nav.go" data-path="/group/' + g.id + '">' +
        '<div class="item-top">' +
          '<span class="avatar">' + ICONS.grid.replace('<svg', '<svg style="width:18px;height:18px"') + '</span>' +
          '<div class="who"><div class="nm">' + esc(g.name) + '</div>' +
            '<div class="sub">' + (g.days || []).join('، ') + (g.time ? ' • ' + esc(g.time) : '') + '</div>' +
            '<div class="sub">' + sts.length + ' طالب • ' + (g.mode === 'session' ? 'بالحصة ' + plainMoney(g.sessionPrice || 0) : plainMoney(g.fee || 0) + ' شهريًا') + '</div>' +
          '</div>' +
          badge(g.stage || '', 'gold') +
        '</div>' +
        '<div class="stats" style="margin:10px 0 0">' +
          statCircle(present, 'حاضر اليوم', 'green') + statCircle(absent, 'غائب اليوم', 'blue') +
          statCircle(paidN, 'سدد', 'green') + statCircle(unpaidN, 'لم يسدد', 'red') +
        '</div>' +
        '<div class="row" style="margin-top:8px"><span class="muted">المحصل هذا الشهر</span><b style="color:var(--green)">' + money(collected) + '</b></div>' +
        '</div>';
    });
    return html;
  }
};

/* ---------- تفاصيل مجموعة ---------- */
SCREENS.group = {
  title: () => 'المجموعة',
  back: true,
  render(id){
    const g = getGroup(id);
    if(!g) return emptyState('المجموعة مش موجودة', 'رجوع', 'nav.go');
    const mk = thisMonth();
    const sts = studentsOf(g.id);
    let collected = 0;
    sts.forEach(s => { const r = studentLedger(s).rows.find(x => x.mk === mk); if(r) collected += r.paid; });
    let html = '<div class="card">' +
      '<div class="row"><div><div style="font-weight:800;font-size:18px">' + esc(g.name) + '</div>' +
      '<div class="sub" style="color:var(--acc)">' + (g.days || []).join('، ') + (g.time ? ' • ' + esc(g.time) : '') + '</div></div>' + badge(g.stage || '', 'gold') + '</div>' +
      '<div class="hr"></div>' +
      '<div class="kv"><span class="k">نظام المحاسبة</span><span class="v">' + (g.mode === 'session' ? 'بالحصة' : 'شهري') + '</span></div>' +
      '<div class="kv"><span class="k">' + (g.mode === 'session' ? 'سعر الحصة' : 'الاشتراك الشهري') + '</span><span class="v">' + plainMoney(g.mode === 'session' ? (g.sessionPrice || 0) : (g.fee || 0)) + '</span></div>' +
      '<div class="kv"><span class="k">عدد الطلاب</span><span class="v">' + sts.length + '</span></div>' +
      '<div class="kv"><span class="k">المحصل هذا الشهر</span><span class="v" style="color:var(--green)">' + plainMoney(collected) + '</span></div>' +
      '<div class="item-actions">' +
        '<button class="btn btn-sm btn-outline" data-action="group.edit" data-id="' + g.id + '">' + ICONS.edit + ' تعديل</button>' +
        '<button class="btn btn-sm btn-soft" data-action="group.archive" data-id="' + g.id + '">' + ICONS.archive + ' أرشفة</button>' +
        '<button class="btn btn-sm btn-red" data-action="group.del" data-id="' + g.id + '">' + ICONS.trash + ' حذف</button>' +
      '</div></div>';

    html += '<div class="sec-title">طلاب المجموعة <span class="chip">' + sts.length + '</span></div>';
    if(!sts.length) html += '<div class="card tight"><span class="muted">مفيش طلاب في المجموعة دي</span></div>';
    sts.forEach(st => {
      const l = studentLedger(st);
      html += '<div class="item"><div class="item-top">' +
        '<span class="avatar">' + esc(st.name.trim()[0] || '؟') + '</span>' +
        '<div class="who" data-action="nav.go" data-path="/student/' + st.id + '"><div class="nm">' + esc(st.name) + '</div>' +
        '<div class="sub">' + (l.arrears > 0 ? 'متأخر ' + plainMoney(l.arrears) : 'الحساب مظبوط') + '</div></div>' +
        '<button class="chipbtn" data-action="group.remove" data-gid="' + g.id + '" data-id="' + st.id + '">شيل</button>' +
        '</div></div>';
    });
    html += '<button class="btn btn-block btn-soft" data-action="group.addStudent" data-id="' + g.id + '" style="margin-top:6px">+ ضيف طالب موجود للمجموعة</button>';
    return html;
  }
};

/* ---------- فورم المجموعة ---------- */
function openGroupForm(g){
  const isNew = !g;
  const x = g || { name:'', days:[], time:'5:00 م', mode:'monthly', fee:400, sessionPrice:60, stage:'ابتدائي' };
  const dayChips = AR_DAYS.map(d => '<button type="button" class="chipbtn ' + ((x.days || []).includes(d) ? 'on' : '') + '" data-day="' + d + '">' + d + '</button>').join('');
  openSheet(
    '<h3>' + (isNew ? 'مجموعة جديدة' : 'تعديل المجموعة') + '</h3>' +
    '<div class="field"><label>اسم المجموعة *</label><input class="input" data-f="name" value="' + esc(x.name) + '" placeholder="مثال: مجموعة السبت"></div>' +
    '<div class="field"><label>أيام الحصص</label><div class="row wrap" style="gap:6px">' + dayChips + '</div></div>' +
    '<div class="grid2"><div class="field"><label>الميعاد</label><input class="input" data-f="time" value="' + esc(x.time) + '" placeholder="5:00 م"></div>' +
    '<div class="field"><label>المرحلة</label><select class="select" data-f="stage">' +
      STAGES.map(s => '<option' + (x.stage === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></div>' +
    '<div class="field"><label>نظام المحاسبة</label><div class="seg" data-mode>' +
      '<button data-m="monthly" class="' + (x.mode !== 'session' ? 'on' : '') + '">شهري</button>' +
      '<button data-m="session" class="' + (x.mode === 'session' ? 'on' : '') + '">بالحصة</button></div></div>' +
    '<div class="grid2"><div class="field"><label>الاشتراك الشهري (' + cur() + ')</label><input class="input num" type="number" inputmode="decimal" data-f="fee" value="' + (x.fee || 0) + '"></div>' +
    '<div class="field"><label>سعر الحصة (' + cur() + ')</label><input class="input num" type="number" inputmode="decimal" data-f="sessionPrice" value="' + (x.sessionPrice || 0) + '"></div></div>' +
    '<p class="small-note">في النظام الشهري المستحق ثابت كل شهر (مع تناسب لو الطالب بدأ في نص الشهر). في نظام الحصة المستحق بيتحسب من عدد الحضور.</p>' +
    '<button class="btn btn-block btn-gold" data-save>حفظ</button>' +
    '<div class="spacer"></div><button class="btn btn-block btn-soft" data-action="sheet.close">إلغاء</button>',
    { onMount(sheet){
      let mode = x.mode || 'monthly';
      sheet.querySelectorAll('[data-mode] button').forEach(b => b.onclick = () => {
        mode = b.dataset.m;
        sheet.querySelectorAll('[data-mode] button').forEach(y => y.classList.toggle('on', y === b));
      });
      const chosen = new Set(x.days || []);
      sheet.querySelectorAll('[data-day]').forEach(b => b.onclick = () => {
        const d = b.dataset.day;
        if(chosen.has(d)){ chosen.delete(d); b.classList.remove('on'); }
        else { chosen.add(d); b.classList.add('on'); }
      });
      sheet.querySelector('[data-save]').onclick = () => {
        const val = k => { const el = sheet.querySelector('[data-f="' + k + '"]'); return el ? el.value.trim() : ''; };
        const name = val('name');
        if(!name){ toast('اكتب اسم المجموعة'); return; }
        const data = {
          name, days: Array.from(chosen), time: val('time'), stage: val('stage'), mode,
          fee: Number(val('fee') || 0), sessionPrice: Number(val('sessionPrice') || 0)
        };
        if(isNew){ S.groups.push(Object.assign({ id: uid('g'), archived: false }, data)); }
        else { Object.assign(g, data); }
        saveState(); closeSheet(); go('/groups'); toast('تم الحفظ');
      };
    }}
  );
}

action('group.add', () => openGroupForm(null));
action('group.edit', el => openGroupForm(getGroup(el.dataset.id)));
action('group.archive', el => {
  const g = getGroup(el.dataset.id);
  confirmSheet('أرشفة ' + g.name + '؟', 'هتختفي من القوايم، والطلاب هيفضلوا في سجلاتهم.', 'أرشفة', () => {
    g.archived = true; saveState(); go('/groups');
  });
});
action('group.del', el => {
  const g = getGroup(el.dataset.id);
  confirmSheet('حذف ' + g.name + '؟', 'الطلاب هيفضلوا موجودين بس من غير مجموعة.', 'حذف', () => {
    S.groups = S.groups.filter(x => x.id !== g.id);
    S.students.forEach(s => { s.groupIds = (s.groupIds || []).filter(id => id !== g.id); });
    saveState(); go('/groups');
  }, true);
});
action('group.remove', el => {
  const st = getStudent(el.dataset.id);
  st.groupIds = (st.groupIds || []).filter(id => id !== el.dataset.gid);
  saveState(); rerender(); toast('اتشال من المجموعة');
});
action('group.addStudent', el => {
  const gid = el.dataset.id;
  const avail = activeStudents().filter(s => !(s.groupIds || []).includes(gid));
  if(!avail.length){ toast('كل الطلاب موجودين في المجموعة'); return; }
  openSheet('<h3>ضيف طالب لـ ' + esc(groupName(gid)) + '</h3>' +
    avail.map(s => '<div class="sheet list-item" data-sid="' + s.id + '"><span class="avatar">' + esc(s.name.trim()[0] || '؟') + '</span><span>' + esc(s.name) + '</span></div>').join(''),
    { onMount(sheet){
      sheet.querySelectorAll('[data-sid]').forEach(b => b.onclick = () => {
        const st = getStudent(b.dataset.sid);
        st.groupIds = (st.groupIds || []).concat(gid);
        saveState(); closeSheet(); rerender(); toast('اتضاف');
      });
    }});
});
