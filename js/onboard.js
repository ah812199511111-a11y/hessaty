/* ===== أول تشغيل + شاشة القفل ===== */
SCREENS.setup = {
  title: '',
  chrome: false,
  render(){
    return '<div class="gate">' +
      '<div class="gate-logo"><img src="icons/icon-192.png" alt="' + esc(BRAND.name) + '"></div>' +
      '<div class="gate-brand"><span class="bname">' + esc(BRAND.name) + '</span><span class="bmark">' + esc(BRAND.mark) + '</span></div>' +
      '<p class="gate-sub">خطوتين وتكون جاهز</p>' +
      '<div class="card">' +
        '<div class="field"><label>اسم المدرس (هيظهر في التقارير والإيصالات)</label>' +
          '<input class="input" data-f="teacherName" placeholder="مثال: أ. أحمد إبراهيم" autocomplete="name"></div>' +
        '<div class="grid2">' +
          '<div class="field"><label>العملة</label><input class="input" data-f="currency" value="ج.م"></div>' +
          '<div class="field"><label>رسوم ابتدائي</label><input class="input num" type="number" inputmode="decimal" data-f="fee0" placeholder="اختياري"></div>' +
        '</div>' +
        '<div class="grid2">' +
          '<div class="field"><label>رسوم إعدادي</label><input class="input num" type="number" inputmode="decimal" data-f="fee1" placeholder="اختياري"></div>' +
          '<div class="field"><label>رسوم ثانوي</label><input class="input num" type="number" inputmode="decimal" data-f="fee2" placeholder="اختياري"></div>' +
        '</div>' +
        '<div class="hr"></div>' +
        '<div class="field"><label>باسوورد التطبيق (٤ أرقام أو نص)</label>' +
          '<input class="input" type="password" data-f="pass" autocomplete="new-password" placeholder="اختياري"></div>' +
        '<div class="field"><label>أكّد الباسوورد</label>' +
          '<input class="input" type="password" data-f="pass2" autocomplete="new-password"></div>' +
        '<button class="btn btn-block btn-gold" data-action="setup.finish">ابدأ</button>' +
      '</div>' +
      '<p class="small-note" style="text-align:center;margin-top:12px">بياناتك بتتحفظ على جهازك بس — مفيش سيرفر ومفيش حساب.</p>' +
      '</div>';
  },
  after(){
    const inp = document.querySelector('[data-f="pass2"]');
    if(inp) inp.addEventListener('keydown', e => { if(e.key === 'Enter') ACTIONS['setup.finish'](); });
  }
};

action('setup.finish', () => {
  const get = k => { const el = document.querySelector('[data-f="' + k + '"]'); return el ? el.value.trim() : ''; };
  const name = get('teacherName');
  if(!name){ toast('اكتب اسم المدرس'); return; }
  const p1 = get('pass'), p2 = get('pass2');
  if(p1 && p1.length < 4){ toast('الباسوورد ٤ حروف/أرقام على الأقل'); return; }
  if(p1 !== p2){ toast('الباسوورد مش متطابق'); return; }
  S.settings.teacherName = name;
  S.settings.currency = get('currency') || 'ج.م';
  S.settings.stageFees = {
    'ابتدائي': Number(get('fee0') || 0),
    'إعدادي': Number(get('fee1') || 0),
    'ثانوي': Number(get('fee2') || 0)
  };
  S.settings.passHash = p1 ? hashPass(p1) : '';
  S.settings.setupDone = true;
  unlocked = true;
  saveState();
  go('/home');
  toast('أهلاً بيك');
});

SCREENS.lock = {
  title: '',
  chrome: false,
  render(){
    return '<div class="gate">' +
      '<div class="gate-logo"><img src="icons/icon-192.png" alt="' + esc(BRAND.name) + '"></div>' +
      '<div class="gate-brand"><span class="bname">' + esc(BRAND.name) + '</span><span class="bmark">' + esc(BRAND.mark) + '</span></div>' +
      '<p class="gate-sub">' + (S.settings.teacherName ? esc(S.settings.teacherName) : '') + '</p>' +
      '<div class="card">' +
        '<div class="field" style="margin-bottom:12px"><label>الباسوورد</label>' +
          '<input class="input lock-input" type="password" data-f="pass" autocomplete="current-password" style="text-align:center;font-size:20px;letter-spacing:6px"></div>' +
        '<button class="btn btn-block btn-gold" data-action="lock.open">فتح التطبيق</button>' +
        '<div class="spacer"></div>' +
        '<button class="btn btn-block btn-soft" data-action="lock.forgot">نسيت الباسوورد</button>' +
      '</div>' +
      '</div>';
  },
  after(){
    const inp = document.querySelector('[data-f="pass"]');
    if(inp){
      setTimeout(() => inp.focus(), 200);
      inp.addEventListener('keydown', e => { if(e.key === 'Enter') ACTIONS['lock.open'](); });
    }
  }
};

action('lock.open', () => {
  const el = document.querySelector('[data-f="pass"]');
  const val = el ? el.value : '';
  if(hashPass(val) === S.settings.passHash){
    unlocked = true;
    rerender();
  } else {
    toast('الباسوورد غلط');
    if(el){ el.value = ''; el.focus(); }
  }
});

action('lock.forgot', () => {
  confirmSheet('نسيت الباسوورد؟', 'مفيش طريقة لاسترجاعه. الحل الوحيد إننا نمسح بيانات التطبيق ونبدأ من الأول — كل الطلبة والدفعات هتتشال.', 'امسح وابدأ من جديد', () => {
    clearData({ freshSetup: true });
    unlocked = false;
    go('/home');
  }, true);
});
