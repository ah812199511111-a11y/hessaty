/* ===== الحسابات: المطلوبات، الخزنة، الإحصائيات ===== */
function getGroup(id){ return S.groups.find(g => g.id === id) || null; }
function groupName(id){ const g = getGroup(id); return g ? g.name : 'بدون مجموعة'; }
function allStudents(){ return S.students.slice(); }
function activeStudents(){ return S.students.filter(s => s.active && !s.archived); }
function archivedStudents(){ return S.students.filter(s => s.archived); }
function getStudent(id){ return S.students.find(s => s.id === id) || null; }
function studentsOf(gid){ return activeStudents().filter(s => (s.groupIds||[]).includes(gid)); }
function groupsOfStudent(st){ return (st.groupIds||[]).map(getGroup).filter(Boolean); }
function groupsLabel(st){
  const gs = groupsOfStudent(st);
  return gs.length ? gs.map(g => g.name).join(' • ') : 'بدون مجموعة';
}
function isSessionDay(g, dk){ return !!(g && (g.days||[]).includes(dayName(dk))); }
function isHoliday(dk){ return !!S.holidays[dk]; }
function studentHasSession(st, dk){
  if(isHoliday(dk)) return false;
  if(S.extraSessions && S.extraSessions[dk]) return true;
  return groupsOfStudent(st).some(g => isSessionDay(g, dk));
}
function studentsOnDay(dk){ return activeStudents().filter(st => studentHasSession(st, dk)); }

function attOf(dk, sid){
  const day = S.attendance[dk];
  return day && day[sid] ? day[sid] : null;
}
function setAtt(dk, sid, status, patch){
  if(!S.attendance[dk]) S.attendance[dk] = {};
  const prev = S.attendance[dk][sid] || { status:'', stars:0, note:'' };
  S.attendance[dk][sid] = Object.assign({}, prev, { status: status || prev.status }, patch || {});
  saveState();
}
function clearAtt(dk, sid){
  if(S.attendance[dk]){ delete S.attendance[dk][sid]; saveState(); }
}

/* حضور/غياب طالب في شهر (اختياريًا لمجموعة) */
function monthMarks(sid, mk, gid){
  let present = 0, absent = 0;
  Object.keys(S.attendance).forEach(dk => {
    if(dk.slice(0,7) !== mk) return;
    const rec = S.attendance[dk][sid];
    if(!rec || !rec.status) return;
    if(gid){
      const g = getGroup(gid);
      if(!g || !isSessionDay(g, dk)) return;
    }
    if(rec.status === 'present') present++;
    else if(rec.status === 'absent') absent++;
  });
  return { present, absent };
}

function paymentsOf(sid){ return S.payments.filter(p => p.studentId === sid).sort((a,b) => a.date < b.date ? -1 : 1); }
function extrasOf(sid, mk){
  return S.extras.filter(x => x.studentId === sid && (!mk || (x.month || monthKeyOf(x.date)) === mk));
}
function paidInMonth(sid, mk){
  return S.payments.filter(p => p.studentId === sid && p.date.slice(0,7) === mk).reduce((a,p) => a + Number(p.amount||0), 0);
}

/* المطلوب لطالب في شهر معيّن */
function studentDueInMonth(st, mk){
  const [y, m] = mk.split('-').map(Number);
  const dim = daysInMonth(y, m-1);
  let base = 0, prorated = false, usedOverride = false;
  (st.groupIds || []).forEach(gid => {
    const g = getGroup(gid);
    if(!g || g.archived) return;
    if(g.mode === 'session'){
      const n = monthMarks(st.id, mk, gid).present;
      base += n * Number(g.sessionPrice || 0);
    } else {
      let fee = Number(g.fee || 0);
      if(st.feeOverride != null && st.feeOverride !== '' && !usedOverride){ fee = Number(st.feeOverride); usedOverride = true; }
      const start = st.startDate ? parseISO(st.startDate) : null;
      if(start && start.getFullYear() === y && (start.getMonth()+1) === m && start.getDate() > 1){
        const factor = (dim - start.getDate() + 1) / dim;
        fee = Math.round(fee * factor);
        prorated = true;
      }
      base += fee;
    }
  });
  const discount = Number(st.discount || 0);
  const extras = extrasOf(st.id, mk).reduce((a,x) => a + Number(x.amount||0), 0);
  const due = Math.max(0, base - discount) + extras;
  return { base, discount, extras, due, prorated };
}

/* كشف حساب الطالب: كل شهر من بداية الاشتراك، واللي اتدفع يتوزّع من الأقدم */
function studentLedger(st){
  const startMk = monthKeyOf(st.startDate || todayKey());
  const cur = thisMonth();
  const months = monthRange(startMk > cur ? cur : startMk, cur);
  let pool = paymentsOf(st.id).reduce((a,p) => a + Number(p.amount||0), 0);
  const rows = months.map(mk => {
    const d = studentDueInMonth(st, mk);
    const applied = Math.min(pool, d.due);
    pool -= applied;
    return { mk, due: d.due, paid: applied, rem: d.due - applied, extras: d.extras, discount: d.discount, base: d.base };
  });
  const totalDue = rows.reduce((a,r) => a + r.due, 0);
  const totalPaid = rows.reduce((a,r) => a + r.paid, 0);
  const arrears = rows.reduce((a,r) => a + r.rem, 0);
  const overdueMonths = rows.filter(r => r.rem > 0 && r.mk < cur).length;
  return { rows, totalDue, totalPaid, arrears, credit: pool, overdueMonths, current: rows[rows.length-1] || { due:0, paid:0, rem:0 } };
}

/* أرقام الشهر */
function monthStats(mk){
  let present = 0, absent = 0, stars = 0, rated = 0;
  Object.keys(S.attendance).forEach(dk => {
    if(dk.slice(0,7) !== mk) return;
    Object.keys(S.attendance[dk]).forEach(sid => {
      const r = S.attendance[dk][sid];
      if(!r || !r.status) return;
      if(r.status === 'present') present++;
      else if(r.status === 'absent') absent++;
      if(r.stars){ stars += r.stars / 3 * 10; rated++; }
    });
  });
  const ev = S.evaluations[mk] || {};
  Object.keys(ev).forEach(sid => {
    (ev[sid].weeks || []).forEach(w => { if(w !== '' && w != null){ stars += Number(w); rated++; } });
  });
  const total = present + absent;
  let due = 0, paid = 0, arrears = 0, debtors = 0;
  activeStudents().forEach(st => {
    const l = studentLedger(st);
    due += l.totalDue; paid += l.totalPaid; arrears += l.arrears;
    if(l.arrears > 0) debtors++;
  });
  return {
    present, absent, pct: total ? Math.round(present/total*100) : 0,
    avgRating: rated ? (stars/rated) : 0,
    due, paid, arrears, debtors, sessions: countSessions(mk)
  };
}
function countSessions(mk){
  const seen = {};
  Object.keys(S.attendance).forEach(dk => { if(dk.slice(0,7) === mk) seen[dk] = 1; });
  Object.keys(S.holidays).forEach(dk => { if(dk.slice(0,7) === mk) delete seen[dk]; });
  return Object.keys(seen).length;
}

/* يوم واحد */
function dayStats(dk){
  const list = studentsOnDay(dk);
  let present = 0, absent = 0, unmarked = 0;
  list.forEach(st => {
    const r = attOf(dk, st.id);
    if(!r || !r.status) unmarked++;
    else if(r.status === 'present') present++;
    else if(r.status === 'absent') absent++;
  });
  const payments = S.payments.filter(p => p.date === dk);
  const expenses = S.expenses.filter(e => e.date === dk);
  const collected = payments.reduce((a,p) => a + Number(p.amount||0), 0);
  const spent = expenses.reduce((a,e) => a + Number(e.amount||0), 0);
  return { list, present, absent, unmarked, payments, expenses, collected, spent, net: collected - spent, closed: !!S.closed[dk] };
}

/* غياب متتالي */
function consecutiveAbsences(st){
  const dks = Object.keys(S.attendance).filter(dk => S.attendance[dk][st.id] && dk <= todayKey()).sort().reverse();
  let n = 0;
  for(const dk of dks){
    const r = S.attendance[dk][st.id];
    if(!r || !r.status || r.status === 'off') continue;
    if(r.status === 'absent') n++; else break;
  }
  return n;
}
function warnings(){
  const out = [];
  activeStudents().forEach(st => {
    const abs = consecutiveAbsences(st);
    const l = studentLedger(st);
    const ok = S.followups[st.id] && S.followups[st.id] >= todayKey();
    if(ok) return;
    if(abs >= 3 || l.overdueMonths >= 2){
      out.push({ st, abs, overdueMonths: l.overdueMonths, arrears: l.arrears });
    }
  });
  return out;
}

/* متوسط تقييم الشهر */
function studentRating(st, mk){
  const ev = (S.evaluations[mk] || {})[st.id];
  let sum = 0, n = 0;
  if(ev){
    (ev.weeks || []).forEach(w => { if(w !== '' && w != null){ sum += Number(w); n++; } });
  }
  Object.keys(S.attendance).forEach(dk => {
    if(dk.slice(0,7) !== mk) return;
    const r = S.attendance[dk][st.id];
    if(r && r.stars){ sum += r.stars / 3 * 10; n++; }
  });
  return n ? { avg: sum/n, n } : { avg: 0, n: 0 };
}

/* تقرير شهري لطالب */
function studentMonthReport(st, mk){
  const m = monthMarks(st.id, mk);
  const d = studentDueInMonth(st, mk);
  const ledger = studentLedger(st);
  const row = ledger.rows.find(r => r.mk === mk) || { due: d.due, paid: 0, rem: d.due };
  const rating = studentRating(st, mk);
  const ev = (S.evaluations[mk] || {})[st.id] || { weeks:['','','','',''], rating:'', notes:'' };
  const absences = Object.keys(S.attendance).filter(dk => {
    if(dk.slice(0,7) !== mk) return false;
    const r = S.attendance[dk][st.id];
    return r && r.status === 'absent';
  }).sort();
  const presents = Object.keys(S.attendance).filter(dk => {
    if(dk.slice(0,7) !== mk) return false;
    const r = S.attendance[dk][st.id];
    return r && r.status === 'present';
  }).sort();
  return { m, d, row, rating, ev, absences, presents };
}
