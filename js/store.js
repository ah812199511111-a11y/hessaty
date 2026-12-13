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

/* ---------- حالة فاضية ---------- */
function emptyState(){
  return {
    v: 1,
    settings: {
      teacherName: '',
      currency: 'ج.م',
      theme: BRAND.defaultTheme,
      dark: false,
      stageFees: { 'ابتدائي':0, 'إعدادي':0, 'ثانوي':0 },
      setupDone: false,
      passHash: '',
      demo: false
    },
    groups: [], students: [], attendance: {}, payments: [], expenses: [], extras: [],
    evaluations: {}, holidays: {}, closed: {}, followups: {}, sessionsMoved: {}, extraSessions: {}
  };
}
let unlocked = false;

function hashPass(p){
  let h = 5381;
  const s = 'hessaty|' + String(p || '');
  for(let i = 0; i < s.length; i++){ h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; }
  return 'h' + h.toString(16) + s.length.toString(16);
}

function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s && s.v === 1){ S = s; return; }
    }
  }catch(e){ console.warn('load failed', e); }
  S = emptyState();
  saveState();
}
function saveState(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch(e){ console.warn('save failed', e); }
}
function resetAll(){
  const settings = Object.assign({}, S.settings);
  S = emptyState();
  S.settings = settings;
  saveState();
}
function clearData(opts){
  const fresh = !!(opts && opts.freshSetup);
  const st = Object.assign({}, S.settings, { demo:false });
  if(fresh){ st.setupDone = false; st.passHash = ''; }
  S = {
    v:1,
    settings: st,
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
