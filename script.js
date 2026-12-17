/* ==========================================================================
   Abu Ayoub Dental Clinic - script.js
   السلوك: اللغة، القائمة، التمرير، التحقق من النموذج، WhatsApp، النوافذ
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. إعدادات العيادة (عدّل هنا فقط) ---------- */
  const CLINIC = {
    // رقم الهاتف بصيغة دولية بدون + ولا مسافات (مثال الجزائر: 213550000000)
    whatsappNumber: '213550000000',
    phoneDisplay: '+213 55 00 00 00',
    phoneTel: '+213550000000',
    // العنوان الحقيقي للعيادة (يظهر في الخريطة)
    addressQuery: 'Algiers, Algeria',
    mapsUrl: 'https://www.google.com/maps?q=Algiers,+Algeria',
    mapsEmbed: 'https://www.google.com/maps?q=Algiers,+Algeria&output=embed',
    social: {
      facebook: '#',
      instagram: '#',
      tiktok: '#'
    },
    // ساعات العمل: day = 0 (الأحد) ... 6 (السبت). null = مغلق
    hours: [
      { day: 0, ar: 'الأحد',    fr: 'Dimanche',  open: '09:00', close: '17:00' },
      { day: 1, ar: 'الإثنين',  fr: 'Lundi',     open: '09:00', close: '17:00' },
      { day: 2, ar: 'الثلاثاء', fr: 'Mardi',     open: '09:00', close: '17:00' },
      { day: 3, ar: 'الأربعاء', fr: 'Mercredi',  open: '09:00', close: '17:00' },
      { day: 4, ar: 'الخميس',   fr: 'Jeudi',     open: '09:00', close: '15:00' },
      { day: 5, ar: 'الجمعة',   fr: 'Vendredi',  open: null,    close: null },
      { day: 6, ar: 'السبت',    fr: 'Samedi',    open: '09:00', close: '14:00' }
    ],
    // الخدمات: يجب أن تطابق قيم <select> في index.html
    services: {
      caries:      { ar: 'علاج تسوس الأسنان', fr: 'Traitement des caries',
                     descAr: 'تشخيص دقيق وعلاج مريح للتسوس للحفاظ على سنك الطبيعي.',
                     descFr: 'Diagnostic précis et traitement confortable des caries.' },
      cleaning:    { ar: 'تنظيف الأسنان', fr: 'Détartrage',
                     descAr: 'إزالة الجير والبلاك للحصول على أسنان نظيفة ولثة صحية.',
                     descFr: 'Élimination du tartre et de la plaque pour des gencives saines.' },
      whitening:   { ar: 'تبييض الأسنان', fr: 'Blanchiment',
                     descAr: 'جلسات تبييض آمنة تناسب حساسية أسنانك.',
                     descFr: 'Séances de blanchiment sûres et adaptées.' },
      orthodontics:{ ar: 'تقويم الأسنان', fr: 'Orthodontie',
                     descAr: 'حلول تقويم للأطفال والكبار لتحسين الإطباق.',
                     descFr: 'Solutions d\'orthodontie pour enfants et adultes.' },
      implants:    { ar: 'زراعة الأسنان', fr: 'Implants dentaires',
                     descAr: 'تعويض الأسنان المفقودة بزراعات تعمل كالأسنان الطبيعية.',
                     descFr: 'Remplacement des dents manquantes par des implants.' },
      gums:        { ar: 'علاج اللثة', fr: 'Soins des gencives',
                     descAr: 'علاج التهابات اللثة ومشاكل النزيف.',
                     descFr: 'Traitement des gingivites et saignements.' },
      prosthetics: { ar: 'التركيبات السنية', fr: 'Prothèses dentaires',
                     descAr: 'تركيبات متحركة وثابتة بمواد عالية الجودة.',
                     descFr: 'Prothèses fixes et amovibles de haute qualité.' },
      rootcanal:   { ar: 'علاج عصب الأسنان', fr: 'Traitement de canal',
                     descAr: 'إنقاذ السن المصاب بعلاج دقيق وهادئ.',
                     descFr: 'Sauvegarde de la dent par un traitement précis.' },
      kids:        { ar: 'طب أسنان الأطفال', fr: 'Dentisterie pédiatrique',
                     descAr: 'بيئة مرحة وآمنة لعلاج أسنان الأطفال.',
                     descFr: 'Un environnement ludique et sûr pour les enfants.' }
    }
  };

  /* ---------- 2. أدوات مساعدة ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const root = document.documentElement;
  root.classList.add('js-ready'); // يفعّل حركات الظهور في CSS

  /* ---------- 3. اللغة (عربي / فرنسي) ---------- */
  const LANG_KEY = 'abuAyoubLang'; // يحفظ اختيار اللغة فقط (ليست بيانات مريض)

  function getStoredLang() {
    try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; }
  }

  function storeLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* تجاهل */ }
  }

  function applyLang(lang) {
    const isAr = lang === 'ar';

    root.lang = isAr ? 'ar' : 'fr';
    root.dir = isAr ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-fr', !isAr);

    // تبديل النصوص المزدوجة
    $$('[data-ar]').forEach((el) => {
      const text = el.getAttribute(isAr ? 'data-ar' : 'data-fr');
      if (text !== null) el.textContent = text;
    });

    // تبديل placeholder للحقول
    $$('[data-ar-ph]').forEach((el) => {
      const ph = el.getAttribute(isAr ? 'data-ar-ph' : 'data-fr-ph');
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    // زر اللغة يعرض اللغة الأخرى
    const langBtn = $('#langToggle');
    if (langBtn) {
      langBtn.textContent = isAr ? 'FR' : 'عربي';
      langBtn.setAttribute('aria-label', isAr ? 'Changer la langue' : 'تغيير اللغة');
    }

    // تحديث جدول الساعات والخرائط حسب اللغة
    renderHours(lang);
    updateMapLink();

    // تحديث عنوان الصفحة حسب اللغة
    document.title = isAr
      ? 'Abu Ayoub Dental Clinic | عيادة أبو أيوب لطب الأسنان'
      : 'Abu Ayoub Dental Clinic | Clinique dentaire Abu Ayoub';

    // إعادة تحديث رسائل الأخطاء المعروضة إن وجدت
    $$('.error-msg').forEach((el) => { el.textContent = ''; });
    $$('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

    storeLang(lang);
  }

  function currentLang() {
    return root.lang === 'fr' ? 'fr' : 'ar';
  }

  /* ---------- 4. ساعات العمل ---------- */
  const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // السبت أولاً (ترتيب الأسبوع في الجزائر)

  function renderHours(lang) {
    const list = $('#hoursList');
    if (!list) return;
    const isAr = lang === 'ar';

    list.innerHTML = '';
    WEEK_ORDER.forEach((d) => {
      const h = CLINIC.hours.find((x) => x.day === d);
      if (!h) return;

      const li = document.createElement('li');
      const name = document.createElement('span');
      const time = document.createElement('span');

      name.textContent = isAr ? h.ar : h.fr;

      if (h.open && h.close) {
        time.textContent = `${h.open} - ${h.close}`;
      } else {
        time.textContent = isAr ? 'مغلق' : 'Fermé';
        li.classList.add('closed');
      }

      li.appendChild(name);
      li.appendChild(time);
      list.appendChild(li);
    });
  }

  /* ---------- 5. روابط الهاتف و WhatsApp والخريطة ---------- */
  function buildWhatsappUrl(text) {
    const base = `https://wa.me/${CLINIC.whatsappNumber}`;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
  }

  function setupContactLinks() {
    const phoneLink = $('#callLink');
    if (phoneLink) {
      phoneLink.href = `tel:${CLINIC.phoneTel}`;
      phoneLink.textContent = CLINIC.phoneDisplay;
    }

    const waLink = $('#contactWhatsapp');
    if (waLink) {
      waLink.href = buildWhatsappUrl();
      waLink.textContent = CLINIC.phoneDisplay;
    }

    const heroWa = $('#heroWhatsapp');
    if (heroWa) heroWa.href = buildWhatsappUrl();

    const floatWa = $('#floatingWhatsapp');
    if (floatWa) floatWa.href = buildWhatsappUrl();

    const mapFrame = $('#mapFrame');
    if (mapFrame) mapFrame.src = CLINIC.mapsEmbed;

    // روابط التواصل الاجتماعي من الإعدادات
    const socials = $$('.social-links a');
    const keys = ['facebook', 'instagram', 'tiktok'];
    socials.forEach((a, i) => {
      const url = CLINIC.social[keys[i]];
      if (url && url !== '#') {
        a.href = url;
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.classList.add('is-disabled');
      }
    });
  }

  function updateMapLink() {
    const mapLink = $('#mapLink');
    if (mapLink) mapLink.href = CLINIC.mapsUrl;
  }

  /* ---------- 6. القائمة في الجوال ---------- */
  function setupMenu() {
    const btn = $('#menuBtn');
    const nav = $('#mainNav');
    if (!btn || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    }

    btn.addEventListener('click', () => {
      setOpen(!nav.classList.contains('open'));
    });

    // إغلاق القائمة عند اختيار رابط
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setOpen(false));
    });

    // إغلاق القائمة عند الضغط خارجها
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false);
      }
    });

    // إغلاق القائمة عند تكبير الشاشة
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900) setOpen(false);
    });
  }

  /* ---------- 7. الهيدر والتمرير وزر العودة للأعلى ---------- */
  function setupScrollEffects() {
    const header = $('.site-header');
    const backBtn = $('#backToTop');

    let ticking = false;
    function onScroll() {
      const y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('scrolled', y > 10);
      if (backBtn) backBtn.classList.toggle('visible', y > 500);
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    onScroll();
  }

  /* ---------- 8. حركات الظهور عند التمرير ---------- */
  function setupReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- 9. نافذة تفاصيل الخدمة ---------- */
  function setupServiceModal() {
    const modal = $('#serviceModal');
    const title = $('#modalTitle');
    const text = $('#modalText');
    const bookBtn = $('#modalBook');
    const closeBtn = $('#modalClose');
    if (!modal || !title || !text) return;

    function openModal(key) {
      const s = CLINIC.services[key];
      if (!s) return;
      const isAr = currentLang() === 'ar';

      title.textContent = isAr ? s.ar : s.fr;
      text.textContent = isAr ? s.descAr : s.descFr;

      // اختيار الخدمة مسبقاً في نموذج الحجز
      const select = $('#service');
      if (select) select.value = key;

      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
    }

    $$('[data-service]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.getAttribute('data-service')));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    if (bookBtn) {
      bookBtn.addEventListener('click', () => closeModal());
    }
  }

  /* ---------- 10. نموذج الحجز: التحقق ---------- */
  const MESSAGES = {
    ar: {
      required: 'هذا الحقل مطلوب',
      nameShort: 'الاسم قصير جداً (حرفان على الأقل)',
      nameInvalid: 'يرجى إدخال اسم صحيح',
      phoneInvalid: 'يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل)',
      dateInvalid: 'يرجى اختيار تاريخ صحيح',
      datePast: 'لا يمكن اختيار تاريخ سابق',
      dateClosed: 'العيادة مغلقة في هذا اليوم، اختر يوماً آخر',
      timeClosed: 'هذا الوقت خارج ساعات العمل في هذا اليوم',
      notesLong: 'الملاحظات طويلة جداً'
    },
    fr: {
      required: 'Ce champ est obligatoire',
      nameShort: 'Le nom est trop court (2 caractères minimum)',
      nameInvalid: 'Veuillez saisir un nom valide',
      phoneInvalid: 'Veuillez saisir un numéro valide (8 chiffres minimum)',
      dateInvalid: 'Veuillez choisir une date valide',
      datePast: 'Impossible de choisir une date passée',
      dateClosed: 'La clinique est fermée ce jour-là, choisissez un autre jour',
      timeClosed: "Cette heure est hors des horaires d'ouverture ce jour-là",
      notesLong: 'Remarques trop longues'
    }
  };

  function msg(key) {
    return MESSAGES[currentLang()][key];
  }

  function setFieldError(name, text) {
    const field = $(`[name="${name}"]`);
    const err = $(`.error-msg[data-for="${name}"]`);
    if (field) field.classList.toggle('is-invalid', Boolean(text));
    if (err) err.textContent = text || '';
    return !text;
  }

  // تنظيف الرقم من المسافات والرموز للتحقق
  function normalizePhone(value) {
    return value.replace(/[\s\-().]/g, '');
  }

  function isValidPhone(value) {
    const cleaned = normalizePhone(value);
    return /^\+?\d{8,15}$/.test(cleaned);
  }

  // التحقق من أن اليوم مفتوح
  function isClinicOpenOn(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    const dayIndex = d.getDay();
    const h = CLINIC.hours.find((x) => x.day === dayIndex);
    return Boolean(h && h.open && h.close);
  }

  // التحقق من أن الساعة المختارة داخل ساعات العمل لذلك اليوم
  function isTimeWithinHours(dateStr, time) {
    const d = new Date(dateStr + 'T00:00:00');
    const h = CLINIC.hours.find((x) => x.day === d.getDay());
    if (!h || !h.open || !h.close) return false;
    return time >= h.open && time < h.close;
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function validateBooking(form) {
    const data = {
      fullName: form.fullName.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      date: form.date.value,
      time: form.time.value,
      notes: form.notes.value.trim()
    };

    let ok = true;

    // الاسم
    if (!data.fullName) {
      ok = setFieldError('fullName', msg('required')) && ok;
    } else if (data.fullName.length < 2) {
      ok = setFieldError('fullName', msg('nameShort')) && ok;
    } else if (!/^[\p{L}\s.'-]+$/u.test(data.fullName)) {
      ok = setFieldError('fullName', msg('nameInvalid')) && ok;
    } else {
      setFieldError('fullName', '');
    }

    // الهاتف
    if (!data.phone) {
      ok = setFieldError('phone', msg('required')) && ok;
    } else if (!isValidPhone(data.phone)) {
      ok = setFieldError('phone', msg('phoneInvalid')) && ok;
    } else {
      setFieldError('phone', '');
    }

    // الخدمة
    if (!data.service) {
      ok = setFieldError('service', msg('required')) && ok;
    } else {
      setFieldError('service', '');
    }

    // التاريخ
    if (!data.date) {
      ok = setFieldError('date', msg('required')) && ok;
    } else if (Number.isNaN(new Date(data.date + 'T00:00:00').getTime())) {
      ok = setFieldError('date', msg('dateInvalid')) && ok;
    } else if (data.date < todayISO()) {
      ok = setFieldError('date', msg('datePast')) && ok;
    } else if (!isClinicOpenOn(data.date)) {
      ok = setFieldError('date', msg('dateClosed')) && ok;
    } else {
      setFieldError('date', '');
    }

    // الوقت (يجب أن يكون ضمن ساعات العمل لليوم المختار)
    if (!data.time) {
      ok = setFieldError('time', msg('required')) && ok;
    } else if (data.date && isClinicOpenOn(data.date) && !isTimeWithinHours(data.date, data.time)) {
      ok = setFieldError('time', msg('timeClosed')) && ok;
    } else {
      setFieldError('time', '');
    }

    // الملاحظات
    if (data.notes.length > 500) {
      ok = setFieldError('notes', msg('notesLong')) && ok;
    }

    return { ok, data };
  }

  /* ---------- 11. نموذج الحجز: الإرسال ---------- */
  const SUBMIT_COOLDOWN_MS = 8000; // منع الإرسال المتكرر السريع
  let lastSubmitAt = 0;
  let lastMessage = '';

  function serviceLabel(key, lang) {
    const s = CLINIC.services[key];
    if (!s) return key;
    return lang === 'fr' ? s.fr : s.ar;
  }

  function buildRequestText(data, lang) {
    const isAr = lang === 'ar';
    const lines = isAr
      ? [
          'طلب موعد جديد (طلب فقط، بانتظار تأكيد العيادة)',
          `الاسم: ${data.fullName}`,
          `الهاتف: ${data.phone}`,
          `الخدمة: ${serviceLabel(data.service, 'ar')}`,
          `التاريخ: ${data.date}`,
          `الوقت: ${data.time}`
        ]
      : [
          'Nouvelle demande de rendez-vous (demande uniquement, en attente de confirmation)',
          `Nom : ${data.fullName}`,
          `Téléphone : ${data.phone}`,
          `Service : ${serviceLabel(data.service, 'fr')}`,
          `Date : ${data.date}`,
          `Heure : ${data.time}`
        ];

    if (data.notes) {
      lines.push(isAr ? `ملاحظات: ${data.notes}` : `Remarques : ${data.notes}`);
    }
    return lines.join('\n');
  }

  function setupBookingForm() {
    const form = $('#bookingForm');
    if (!form) return;

    const submitBtn = $('#submitBtn');
    const successBox = $('#successBox');
    const sendWa = $('#sendWhatsapp');

    // تعطيل التواريخ الماضية من التقويم
    form.date.min = todayISO();

    // إزالة رسائل الخطأ عند الكتابة
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('input', () => {
        el.classList.remove('is-invalid');
        const err = form.querySelector(`.error-msg[data-for="${el.name}"]`);
        if (err) err.textContent = '';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // حماية Honeypot: إذا امتلأ الحقل المخفي فهو روبوت
      if (form.website && form.website.value.trim() !== '') {
        return; // نتجاهل الطلب بصمت
      }

      // منع الإرسال السريع المتكرر
      const now = Date.now();
      if (now - lastSubmitAt < SUBMIT_COOLDOWN_MS) {
        return;
      }

      const { ok, data } = validateBooking(form);
      if (!ok) {
        // التركيز على أول حقل خاطئ
        const firstBad = form.querySelector('.is-invalid');
        if (firstBad) firstBad.focus();
        return;
      }

      lastSubmitAt = now;
      lastMessage = buildRequestText(data, currentLang());

      // ملاحظة صادقة: لا يوجد خادم، الطلب يُرسل عبر WhatsApp
      if (submitBtn) submitBtn.disabled = true;

      if (sendWa) {
        sendWa.href = buildWhatsappUrl(lastMessage);
      }

      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      // إعادة تفعيل الزر بعد فترة التهدئة
      setTimeout(() => {
        if (submitBtn) submitBtn.disabled = false;
      }, SUBMIT_COOLDOWN_MS);
    });

    // إخفاء رسالة النجاح عند تعديل النموذج
    form.addEventListener('input', () => {
      if (successBox && !successBox.hidden) successBox.hidden = true;
    });
  }

  /* ---------- 12. تهيئة الصفحة ---------- */
  function setupLanguageToggle() {
    const btn = $('#langToggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      applyLang(currentLang() === 'ar' ? 'fr' : 'ar');
    });
  }

  function init() {
    // اللغة المحفوظة أو العربية افتراضياً
    const saved = getStoredLang();
    applyLang(saved === 'fr' ? 'fr' : 'ar');

    setupContactLinks();
    setupLanguageToggle();
    setupMenu();
    setupScrollEffects();
    setupReveal();
    setupServiceModal();
    setupBookingForm();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
