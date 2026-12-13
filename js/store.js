/* ===== الحالة والتخزين على الجهاز ===== */
const STORE_KEY = 'hessaty.db.v1';
let S = null;

const pad2 = n => String(n).padStart(2, '0');
function isoDate(d){ return d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()); }
function parseISO(s){ const p = String(s||'').split('-').map(Number); return new Date(p[0], (p[1]||1)-1, p[2]||1); }
function todayKey(){ return isoDate(new Date()); }
function monthKeyOf(dk){ return String(dk).slice(0,7); }
function thisMonth(){ return monthKeyOf(todayKey()); }
function monthLabel(mk){ const [y,m] = mk.split('-').map(Number); return AR_MONTHS[m-1] + ' ' + y; }
function monthShort(mk){ const [y,m] = mk.split('-').map(Number); return AR_MONTHS[m-1]; }
function daysInMonth(y, m0){ return new Date(y, m0+1, 0).getDate(); }
function addMonths(mk, n){ const [y,m] = mk.split('-').map(Number); const d = new Date(y, m-1+n, 1); return d.getFullYear()+'-'+pad2(d.getMonth()+1); }
function monthRange(fromMk, toMk){
  const out = []; let cur = fromMk; let guard = 0;
  while(cur <= toMk && guard++ < 240){ out.push(cur); cur = addMonths(cur, 1); }
  if(!out.length) out.push(toMk);
  return out;
}
function dayName(dk){ return AR_DAYS[parseISO(dk).getDay()]; }
function fmtNum(n){ return Number(n||0).toLocaleString('en-US'); }
function fmtDate(dk){
  if(!dk) return '—';
  const d = parseISO(dk);
  return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}
function uid(p){ return (p||'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }

/* ---------- seed ---------- */
function seedState(){
  const now = new Date();
  const tm = thisMonth();
  const prev = addMonths(tm, -1);
  const dim = daysInMonth(now.getFullYear(), now.getMonth());
  const startOfMonth = now.getFullYear() + '-' + pad2(now.getMonth()+1) + '-01';
  const g1 = uid('g'), g2 = uid('g'), g3 = uid('g');
  const st = [
    { id: uid('s'), name:'محمد سيد',    groupIds:[g1], guardianName:'سيد إبراهيم', guardianPhone:'01012345670', level:'غير محدد', stage:'ابتدائي', startDate: startOfMonth, feeOverride:null, discount:0, active:true, archived:false, notes:'', createdAt: startOfMonth },
    { id: uid('s'), name:'يوسف خالد',   groupIds:[g2], guardianName:'خالد محمود', guardianPhone:'01123456789', level:'غير محدد', stage:'ابتدائي', startDate: startOfMonth, feeOverride:null, discount:0, active:true, archived:false, notes:'', createdAt: startOfMonth },
    { id: uid('s'), name:'أحمد سمير',   groupIds:[g3], guardianName:'سمير فتحي',  guardianPhone:'01234567890', level:'جيد جدًا', stage:'إعدادي', startDate: startOfMonth, feeOverride:null, discount:0, active:true, archived:false, notes:'', createdAt: startOfMonth },
    { id: uid('s'), name:'سارة محمود',  groupIds:[g1], guardianName:'محمود علي',  guardianPhone:'01098765432', level:'ممتاز', stage:'ابتدائي', startDate: startOfMonth, feeOverride:null, discount:0, active:true, archived:false, notes:'', createdAt: startOfMonth },
    { id: uid('s'), name:'مريم حسن',    groupIds:[g2], guardianName:'حسن أحمد',   guardianPhone:'01112223344', level:'غير محدد', stage:'ابتدائي', startDate: startOfMonth, feeOverride:null, discount:0, active:true, archived:false, notes:'', createdAt: startOfMonth }
  ];
  const groups = [
    { id:g1, name:'مجموعة السبت', days:['السبت','الإثنين'], time:'5:00 م', mode:'monthly', fee:400, sessionPrice:60, stage:'ابتدائي', archived:false },
    { id:g2, name:'مجموعة الأحد', days:['الأحد','الأربعاء'], time:'7:00 م', mode:'monthly', fee:400, sessionPrice:60, stage:'ابتدائي', archived:false },
    { id:g3, name:'مجموعة الثلاثاء', days:['الثلاثاء'], time:'6:00 م', mode:'monthly', fee:500, sessionPrice:80, stage:'إعدادي', archived:false }
  ];
  // حضور تجريبي: آخر 5 أيام حصص قبل النهاردة
  const attendance = {};
  const sessionDays = [];
  for(let d = 1; d <= Math.min(now.getDate(), dim); d++){
    const dk = now.getFullYear() + '-' + pad2(now.getMonth()+1) + '-' + pad2(d);
    const dn = dayName(dk);
    if(dn === 'السبت' || dn === 'الإثنين' || dn === 'الأحد' || dn === 'الأربعاء' || dn === 'الثلاثاء'){
      if(dk < todayKey()) sessionDays.push(dk);
    }
  }
  const recent = sessionDays.slice(-5);
  const absentMap = { 0:'s1', 1:'s2', 2:'s3' };
  recent.forEach((dk, i) => {
    attendance[dk] = {};
    st.forEach((s, k) => {
      const g = groups.find(x => x.id === s.groupIds[0]);
      if(!g.days.includes(dayName(dk))) return;
      const isAbsent = (i === recent.length-1 && k === 0) || (i === recent.length-3 && k === 1) || (i === recent.length-2 && k === 2);
      attendance[dk][s.id] = { status: isAbsent ? 'absent' : 'present', stars: isAbsent ? 0 : (2 + (k % 2)), note: '' };
    });
  });
  const payments = [
    { id: uid('p'), studentId: st[0].id, amount: 400, date: startOfMonth, month: tm, note:'رسوم الشهر' },
    { id: uid('p'), studentId: st[1].id, amount: 250, date: todayKey(), month: tm, note:'دفعة' },
    { id: uid('p'), studentId: st[3].id, amount: 400, date: todayKey(), month: tm, note:'رسوم الشهر' },
    { id: uid('p'), studentId: st[0].id, amount: 400, date: prev + '-05', month: prev, note:'رسوم الشهر' }
  ];
  const expenses = [
    { id: uid('e'), amount: 60, date: todayKey(), label:'مواصلات' },
    { id: uid('e'), amount: 45, date: startOfMonth, label:'طباعة مذكرات' }
  ];
  const extras = [
    { id: uid('x'), studentId: st[2].id, amount: 100, date: todayKey(), label:'مذكرة', month: tm }
  ];
  return {
    v: 1,
    settings: {
      teacherName: 'أ. أحمد إبراهيم',
      currency: 'ج.م',
      theme: BRAND.defaultTheme,
      dark: false,
      stageFees: { 'ابتدائي':300, 'إعدادي':400, 'ثانوي':500 },
      demo: true
    },
    groups, students: st, attendance, payments, expenses, extras,
    evaluations: { [tm]: { [st[0].id]: { weeks:[7,8,9,'',''], rating:'', notes:'' } } },
    holidays: {},
    closed: {},
    followups: {},
    sessionsMoved: {},
    extraSessions: {}
  };
}

function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s && s.v === 1){ S = s; return; }
    }
  }catch(e){ console.warn('load failed', e); }
  S = seedState();
  saveState();
}
function saveState(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch(e){ console.warn('save failed', e); }
}
function resetAll(){
  S = seedState();
  S.settings.demo = false;
  saveState();
}
function clearData(){
  S = {
    v:1,
    settings: Object.assign({}, S.settings, { demo:false }),
    groups: [], students: [], attendance: {}, payments: [], expenses: [], extras: [],
    evaluations: {}, holidays: {}, closed: {}, followups: {}, sessionsMoved: {}, extraSessions: {}
  };
  saveState();
}
function applyTheme(){
  document.documentElement.setAttribute('data-theme', S.settings.theme || 'gold');
  document.documentElement.setAttribute('data-dark', S.settings.dark ? '1' : '0');
  const mt = document.querySelector('meta[name="theme-color"]');
  if(mt) mt.setAttribute('content', S.settings.dark ? '#141310' : '#FAF6EC');
}
