(function () {
  var E = AA.esc;
  var out = document.getElementById('out'), msg = document.getElementById('msg'), stepsEl = document.getElementById('steps');
  var STEPS = [['intro', 'شروع'], ['mbti', 'آزمون MBTI'], ['position', 'موقعیت شغلی'], ['form', 'مشخصات'], ['resume', 'رزومه'], ['interview', 'مصاحبه'], ['review', 'ثبت نهایی']];
  var app = null, jobs = [], view = null;
  function idx(s) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i][0] === s) return i; return STEPS.length; }
  function clearMsg() { msg.className = 'hidden'; msg.textContent = ''; }
  function err(r) { AA.notice(msg, 'err', (r.data && r.data.error) || 'خطا. دوباره امتحان کنید.'); msg.scrollIntoView({ block: 'center' }); }
  function save(body) { return AA.api('/abadis-academy-preview/api/apply', { method: 'PUT', json: body }).then(function (r) { if (!r.ok) { err(r); return null; } app = r.data.application; return app; }); }
  function go(s) { view = s; render(); window.scrollTo(0, 0); }
  function job(id) { return jobs.filter(function (j) { return j.id === id; })[0]; }

  function renderSteps() {
    var reached = app.status === 'draft' ? idx(app.step) : STEPS.length;
    stepsEl.innerHTML = STEPS.map(function (s, i) {
      var cls = s[0] === view ? 'cur' : (i < reached ? 'done' : '');
      return '<li class="' + cls + '">' + (i < reached && app.status === 'draft' && s[0] !== view ? '<a href="#" data-go="' + s[0] + '" style="color:inherit">' + s[1] + '</a>' : s[1]) + '</li>';
    }).join('');
  }

  var R = {
    intro: function () {
      return '<h2>پیش از شروع</h2><p>مراحل درخواست: آزمون شخصیت MBTI، انتخاب موقعیت شغلی، فرم مشخصات، بارگذاری رزومه، مصاحبهٔ متنی و ثبت نهایی. هر مرحله ذخیره می‌شود و می‌توانید بعداً از همان‌جا ادامه دهید.</p>' +
        '<h3>نحوهٔ استفاده از اطلاعات شما</h3><ul><li>اطلاعات و رزومهٔ شما فقط برای بررسی همین درخواست و فقط توسط منابع انسانی آبادیس دیده می‌شود.</li><li>نتیجهٔ MBTI جداگانه نمایش داده می‌شود و به‌تنهایی مبنای تصمیم نیست.</li><li>تصمیم استخدام با مسئول منابع انسانی است.</li></ul>' +
        '<label style="display:flex;gap:10px;align-items:flex-start;margin:14px 0"><input type="checkbox" id="consent"' + (app.consent ? ' checked' : '') + '> <span>توضیحات بالا را خواندم و با استفاده از اطلاعاتم برای بررسی درخواست موافقم.</span></label>' +
        '<button class="btn" data-act="intro">ادامه</button>';
    },
    mbti: function () {
      return '<p class="notice ph">نسخهٔ آزمایشی: آزمون MBTI معتبر پس از تأیید منابع انسانی اضافه می‌شود. فعلاً این مرحله فقط ثبت نمایشی است.</p>' +
        '<h2>آزمون شخصیت MBTI</h2><p>این آزمون حدود ۱۵ دقیقه طول می‌کشد. پاسخ درست یا غلط ندارد.</p>' +
        (app.mbti ? '<p class="notice ok">این مرحله ثبت شده است.</p><button class="btn" data-go="position">ادامه</button>' : '<button class="btn" data-act="mbti">تکمیل نسخهٔ آزمایشی و ادامه</button>');
    },
    position: function () {
      var open = jobs.filter(function (j) { return j.open; });
      return '<h2>موقعیت شغلی</h2><p>موقعیت مورد نظر را انتخاب یا تأیید کنید.</p>' +
        open.map(function (j) {
          return '<label class="card" style="display:flex;gap:12px;align-items:flex-start;margin-bottom:10px;cursor:pointer"><input type="radio" name="pos" value="' + E(j.id) + '"' + (app.positionId === j.id ? ' checked' : '') + '>' +
            '<span><strong>' + E(j.title) + '</strong>' + (j.placeholder ? ' <span class="badge ph">نمونه</span>' : '') + '<br><span class="meta">' + E(j.summary) + '</span></span></label>';
        }).join('') + '<button class="btn" data-act="position">ادامه</button>';
    },
    form: function () {
      var f = app.form || {};
      var inp = function (k, label, attrs) { return '<div class="field"><label class="f" for="f-' + k + '">' + label + '</label><input id="f-' + k + '" name="' + k + '" value="' + E(f[k] || '') + '" ' + (attrs || '') + '></div>'; };
      var ta = function (k, label, hint) { return '<div class="field"><label class="f" for="f-' + k + '">' + label + '</label><textarea id="f-' + k + '" name="' + k + '">' + E(f[k] || '') + '</textarea>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>'; };
      return '<h2>مشخصات و سوابق</h2><form id="pf">' +
        inp('fullName', 'نام و نام خانوادگی *', 'autocomplete="name"') + inp('phone', 'شمارهٔ همراه *', 'type="tel" inputmode="tel" autocomplete="tel" dir="ltr"') +
        inp('email', 'ایمیل', 'type="email" autocomplete="email" dir="ltr"') + inp('city', 'شهر محل سکونت', 'autocomplete="address-level2"') +
        inp('birthYear', 'سال تولد', 'inputmode="numeric"') + inp('education', 'آخرین مدرک و رشتهٔ تحصیلی') +
        ta('experience', 'سوابق کاری', 'نام شرکت، سمت، مدت و مهم‌ترین کار شما در هر مورد') + ta('skills', 'مهارت‌های مرتبط با این شغل') +
        '</form><div class="btn-row"><button class="btn ghost" data-act="form-save">ذخیره</button><button class="btn" data-act="form">ذخیره و ادامه</button></div>';
    },
    resume: function () {
      var r = app.resume;
      return '<h2>رزومه</h2><p>فایل PDF یا Word، حداکثر ۵ مگابایت.</p>' +
        (r ? '<div class="notice ok">فایل فعلی: <strong>' + E(r.name) + '</strong> (' + AA.fmtSize(r.size) + ')</div>' +
          '<div class="btn-row" style="margin-bottom:16px"><a class="btn ghost small" href="/abadis-academy-preview/api/apply/resume" target="_blank" rel="noopener">مشاهدهٔ فایل</a><button class="btn ghost small" data-act="resume-del">حذف</button></div>' : '') +
        '<div class="field"><label class="f" for="file">' + (r ? 'جایگزینی با فایل دیگر' : 'انتخاب فایل') + '</label><input type="file" id="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div>' +
        '<div class="btn-row"><button class="btn ghost" data-act="resume-up">بارگذاری</button>' + (r ? '<button class="btn" data-act="resume">ادامه</button>' : '') + '</div>';
    },
    interview: function () {
      var j = job(app.positionId);
      var c = j && j.competencies && j.competencies[0];
      return '<p class="notice ph">نسخهٔ آزمایشی: مصاحبهٔ متنی هوش مصنوعی هنوز فعال نیست و پس از تأیید سرویس و هزینه اضافه می‌شود.</p>' +
        '<h2>مصاحبهٔ متنی</h2><p>در نسخهٔ نهایی، سامانه بر پایهٔ فرم شایستگی تأییدشدهٔ همین شغل سؤال می‌پرسد.</p>' +
        (c ? '<div class="card" style="background:var(--brand-soft)"><p class="meta">نمونهٔ سؤال برای شایستگی «' + E(c.name) + '»</p><p>لطفاً یک مورد واقعی را شرح دهید: موقعیت چه بود، شما چه اقدامی کردید و نتیجه چه شد؟ (' + E(c.evidence) + ')</p></div>' : '') +
        '<div class="btn-row mt"><button class="btn" data-act="interview">ادامه</button></div>';
    },
    review: function () {
      var j = job(app.positionId), f = app.form || {};
      var row = function (k, v, s) { return '<tr><th>' + k + '</th><td>' + (v ? E(v) : '<span style="color:#8a1c13">کامل نشده</span>') + (s ? ' <a href="#" data-go="' + s + '">ویرایش</a>' : '') + '</td></tr>'; };
      return '<h2>بازبینی و ثبت نهایی</h2><div class="table-scroll"><table class="t"><tbody>' +
        row('موقعیت شغلی', j && j.title, 'position') + row('نام', f.fullName, 'form') + row('شمارهٔ همراه', f.phone, 'form') +
        row('رزومه', app.resume && app.resume.name, 'resume') + row('MBTI', app.mbti ? 'ثبت شده (آزمایشی)' : '', 'mbti') +
        '</tbody></table></div><p class="meta mt">پس از ثبت نهایی، امکان ویرایش وجود ندارد.</p><button class="btn" data-act="submit">ثبت نهایی درخواست</button>';
    },
    done: function () {
      var j = job(app.positionId);
      var st = { submitted: 'دریافت شد — در انتظار بررسی', reviewing: 'در حال بررسی', accepted: 'پذیرفته شد', rejected: 'پذیرفته نشد' }[app.status] || app.status;
      return '<h2>درخواست شما ثبت شد</h2><p class="notice ok">تأیید دریافت: درخواست شما برای «' + E(j ? j.title : '') + '» ثبت شد.</p>' +
        '<p><strong>وضعیت درخواست:</strong> ' + E(st) + '</p><p class="meta">نتیجه از طریق همین صفحه و شمارهٔ تماس شما اعلام می‌شود.</p>';
    },
  };

  function render() {
    clearMsg();
    if (app.status !== 'draft') view = 'done';
    renderSteps();
    out.innerHTML = R[view]();
  }

  function act(a) {
    if (a === 'intro') {
      if (!document.getElementById('consent').checked) { AA.notice(msg, 'err', 'برای ادامه، موافقت با نحوهٔ استفاده از اطلاعات لازم است.'); return; }
      save({ consent: true, step: idx(app.step) > 1 ? app.step : 'mbti' }).then(function (x) { if (x) go('mbti'); });
    } else if (a === 'mbti') {
      AA.api('/abadis-academy-preview/api/apply/mbti', { method: 'POST' }).then(function (r) { if (!r.ok) return err(r); app = r.data.application; go('position'); });
    } else if (a === 'position') {
      var p = out.querySelector('input[name=pos]:checked');
      if (!p) { AA.notice(msg, 'err', 'یک موقعیت را انتخاب کنید.'); return; }
      save({ positionId: p.value, step: idx(app.step) > 3 ? app.step : 'form' }).then(function (x) { if (x) go('form'); });
    } else if (a === 'form' || a === 'form-save') {
      var f = document.getElementById('pf'), d = {};
      ['fullName', 'phone', 'email', 'city', 'birthYear', 'education', 'experience', 'skills'].forEach(function (k) { d[k] = f[k].value.trim(); });
      if (a === 'form' && (!d.fullName || !d.phone)) { AA.notice(msg, 'err', 'نام و شمارهٔ همراه لازم است.'); return; }
      save({ form: d, step: a === 'form' && idx(app.step) < 4 ? 'resume' : undefined }).then(function (x) {
        if (!x) return;
        if (a === 'form') go('resume'); else AA.notice(msg, 'ok', 'ذخیره شد.');
      });
    } else if (a === 'resume-up') {
      var file = document.getElementById('file').files[0];
      if (!file) { AA.notice(msg, 'err', 'ابتدا فایل را انتخاب کنید.'); return; }
      if (file.size > 5 * 1024 * 1024) { AA.notice(msg, 'err', 'حجم فایل باید کمتر از ۵ مگابایت باشد.'); return; }
      var fd = new FormData(); fd.append('file', file);
      AA.notice(msg, 'info', 'در حال بارگذاری…');
      AA.api('/abadis-academy-preview/api/apply/resume', { method: 'POST', form: fd }).then(function (r) { if (!r.ok) return err(r); app = r.data.application; render(); AA.notice(msg, 'ok', 'رزومه بارگذاری شد. پیش از ادامه می‌توانید آن را ببینید یا جایگزین کنید.'); });
    } else if (a === 'resume-del') {
      AA.api('/abadis-academy-preview/api/apply/resume', { method: 'DELETE' }).then(function (r) { if (!r.ok) return err(r); app = r.data.application; render(); });
    } else if (a === 'resume') {
      save({ step: idx(app.step) < 5 ? 'interview' : undefined }).then(function (x) { if (x) go('interview'); });
    } else if (a === 'interview') {
      AA.api('/abadis-academy-preview/api/apply/interview', { method: 'POST' }).then(function (r) { if (!r.ok) return err(r); app = r.data.application; go('review'); });
    } else if (a === 'submit') {
      AA.api('/abadis-academy-preview/api/apply/submit', { method: 'POST' }).then(function (r) { if (!r.ok) return err(r); app = r.data.application; go('done'); });
    }
  }

  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.getAttribute('data-go')); return; }
    var a = e.target.closest('[data-act]');
    if (a) { e.preventDefault(); act(a.getAttribute('data-act')); }
  });

  AA.me().then(function (u) {
    if (!u) { location.replace('/abadis-academy-preview/register/?kind=applicant&next=' + encodeURIComponent(AA.here())); return; }
    if (u.role !== 'applicant') { out.innerHTML = '<p class="notice info">این بخش برای حساب متقاضی همکاری است. شما با حساب «' + E(AA.roleLabel(u)) + '» وارد شده‌اید.</p><a class="btn ghost" href="/abadis-academy-preview/account/">حساب من</a>'; return; }
    Promise.all([AA.json('/abadis-academy-preview/data/jobs.json'), AA.api('/abadis-academy-preview/api/apply')]).then(function (r) {
      jobs = r[0].jobs;
      if (!r[1].ok) { out.innerHTML = ''; err(r[1]); return; }
      app = r[1].data.application;
      var want = AA.param('job');
      var pre = (want && app.status === 'draft' && !app.positionId && job(want) && job(want).open) ? save({ positionId: want }) : Promise.resolve(app);
      pre.then(function () { view = app.status === 'draft' ? (app.step === 'done' ? 'review' : app.step) : 'done'; render(); });
    });
  });
})();
