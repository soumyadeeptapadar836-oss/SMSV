/* ==========================================================================
   Sarenga Mahatmaji Smriti Vidyapith (H.S.) — Interactive App Logic
   Authentic school data extracted from Banglar Shiksha (UDISE: 19131705902)
   ========================================================================== */

(() => {
  'use strict';

  const SCHOOL_EMBLEM_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0b192c"/>
            <stop offset="100%" stop-color="#1e4b85"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="24" fill="url(#g)"/>
        <circle cx="60" cy="60" r="46" fill="none" stroke="#e6b325" stroke-width="3"/>
        <path d="M32 72c10-6 18-6 28 0 10-6 18-6 28 0V44c-10-6-18-6-28 0-10-6-18-6-28 0Z" fill="none" stroke="#fde68a" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="60" y1="44" x2="60" y2="72" stroke="#fde68a" stroke-width="3"/>
        <text x="60" y="96" text-anchor="middle" fill="#facc15" font-family="Georgia,serif" font-size="13" font-weight="bold" letter-spacing="1.5">1949</text>
      </svg>
    `);

  // Attach crisp SVG fallback for school emblem
  document.querySelectorAll('img[data-fallback-emblem]').forEach((img) => {
    img.addEventListener('error', function handleError() {
      img.removeEventListener('error', handleError);
      img.src = SCHOOL_EMBLEM_SVG;
    });
  });

  // ---------------- Load Admin CMS Overrides (Live Sync from admin.html) ----------------
  const CONFIG_KEY = 'smsv-site-config-v1';
  let SITE_CONFIG = null;
  try {
    const rawCfg = localStorage.getItem(CONFIG_KEY);
    if (rawCfg) SITE_CONFIG = JSON.parse(rawCfg);
  } catch (e) {}

  let ACTIVE_FEES = {
    form: SITE_CONFIG?.fees?.form ?? 20,
    base: SITE_CONFIG?.fees?.base ?? 240,
    xiLab: SITE_CONFIG?.fees?.xiLab ?? 150,
    xiiLab: SITE_CONFIG?.fees?.xiiLab ?? 50
  };

  function applyAdminOverrides(cfg) {
    if (!cfg) return;
    if (cfg.details) {
      const d = cfg.details;
      const logoTitle = document.querySelector('.logo-school-title');
      if (logoTitle && d.name) logoTitle.textContent = d.name;
      const logoSub = document.querySelector('.logo-school-sub');
      if (logoSub && d.est && d.udise) logoSub.textContent = `Est. ${d.est} · H.S. Since 1960 · UDISE: ${d.udise} · Bankura, WB`;
      const heroTitle = document.querySelector('.hero-title');
      if (heroTitle && d.name) heroTitle.textContent = d.name;
      const heroMotto = document.querySelector('.hero-motto strong');
      if (heroMotto && d.motto) heroMotto.textContent = `“${d.motto}”`;
      document.querySelectorAll('.utility-badge').forEach((el) => {
        if (d.udise) el.textContent = `UDISE: ${d.udise}`;
      });
      document.querySelectorAll('a[href^="tel:8537833093"]').forEach((a) => {
        if (d.phone) {
          a.href = `tel:${d.phone}`;
          a.textContent = d.phone;
        }
      });
      document.querySelectorAll('a[href^="tel:9732216216"]').forEach((a) => {
        if (d.hmPhone) {
          a.href = `tel:${d.hmPhone}`;
          a.textContent = a.textContent.includes('Call HM') ? `Call HM Office: ${d.hmPhone}` : d.hmPhone;
        }
      });
      document.querySelectorAll('a[href^="mailto:sarengamsv1949@gmail.com"]').forEach((a) => {
        if (d.email) {
          a.href = `mailto:${d.email}`;
          a.textContent = d.email;
        }
      });
      // Sync timings, uniform, and address in utility bar & School Profile & Contact cards
      document.querySelectorAll('.utility-group .utility-item.utility-hide-sm').forEach((el) => {
        if (el.tagName === 'SPAN' && d.timings) el.textContent = d.timings;
      });
      document.querySelectorAll('.fact-row').forEach((row) => {
        const label = row.querySelector('.fact-label')?.textContent?.trim();
        const val = row.querySelector('.fact-value');
        if (!val) return;
        if (label === 'Full Name' && d.name) val.textContent = d.name;
        if (label === 'UDISE Code' && d.udise) val.textContent = d.udise;
        if (label === 'School Shift' && d.timings) val.textContent = d.timings;
        if (label === 'Uniform' && d.uniform) val.textContent = d.uniform;
        if (label === 'Location' && d.address) val.textContent = d.address;
      });
      const addressCardSpan = document.querySelector('#contact .contact-info-card span');
      if (addressCardSpan && d.address) addressCardSpan.textContent = d.address;
      const heroSubCaption = document.getElementById('hero-caption-text');
      if (heroSubCaption && d.address) heroSubCaption.textContent = d.address;
      const footerAddr = document.querySelector('.site-footer .footer-grid > div:last-child p');
      if (footerAddr && d.name && d.address && d.udise) {
        footerAddr.innerHTML = `${d.name}<br>${d.address}<br><strong style="color:#ffffff;">UDISE:</strong> ${d.udise}`;
      }
      document.querySelectorAll('.stat-card').forEach((card) => {
        const label = card.querySelector('.stat-label')?.textContent?.trim();
        const val = card.querySelector('.stat-value');
        if (label === 'Year Founded' && val && d.est) val.textContent = d.est;
      });
    }
    if (cfg.hoi) {
      const hoiNameEl = document.querySelector('.hoi-name');
      const hoiRoleEl = document.querySelector('.hoi-role');
      const hoiBodyEl = document.getElementById('hoi-message-text');
      if (hoiNameEl && cfg.hoi.name) hoiNameEl.textContent = cfg.hoi.name;
      if (hoiRoleEl && cfg.hoi.role) hoiRoleEl.textContent = cfg.hoi.role;
      if (hoiBodyEl && cfg.hoi.message) {
        hoiBodyEl.innerHTML = cfg.hoi.message
          .split(/\n\s*\n/)
          .filter(Boolean)
          .map((p) => `<p style="margin-bottom:14px;">${p}</p>`)
          .join('');
      }
    }
    if (cfg.fees) {
      ACTIVE_FEES = {
        form: Number(cfg.fees.form ?? ACTIVE_FEES.form),
        base: Number(cfg.fees.base ?? ACTIVE_FEES.base),
        xiLab: Number(cfg.fees.xiLab ?? ACTIVE_FEES.xiLab),
        xiiLab: Number(cfg.fees.xiiLab ?? ACTIVE_FEES.xiiLab)
      };
      const rows = document.querySelectorAll('.fee-table tbody tr .fee-amount');
      if (rows.length >= 4) {
        rows[0].textContent = `₹${ACTIVE_FEES.form}/-`;
        rows[1].textContent = `₹${ACTIVE_FEES.base}/-`;
        rows[2].textContent = `₹${ACTIVE_FEES.base}/- + ₹${ACTIVE_FEES.xiLab}/lab`;
        rows[3].textContent = `₹${ACTIVE_FEES.base}/- + ₹${ACTIVE_FEES.xiiLab}/lab`;
      }
      const formLabel = document.querySelector('#calc-form + span');
      if (formLabel) formLabel.textContent = `Include Admission Form (₹${ACTIVE_FEES.form})`;
    }
    if (Array.isArray(cfg.evaluations)) {
      const evalTimeline = document.querySelector('.eval-timeline');
      if (evalTimeline) {
        evalTimeline.innerHTML = cfg.evaluations.map((ev) => `
          <div class="eval-item">
            <div>
              <strong style="display:block;">${ev.title}</strong>
              <span style="color:#94a3b8;">${ev.date}</span>
            </div>
            <span class="eval-status ${ev.status === 'closed' ? 'closed' : 'due'}">${ev.statusLabel || ev.status}</span>
          </div>
        `).join('');
      }
    }
  }

  // ---------------- Data (100% authentic from Banglar Shiksha) ----------------
  const HERO_SLIDES = [
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/530833.jpg',
      alt: 'Main entrance gate of Sarenga Mahatmaji Smriti Vidyapith',
      caption: 'School Entrance & Campus — Serving Generations Since 1949'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/965946.jpg',
      alt: 'Flag hoisting ceremony at Sarenga M.S. Vidyapith',
      caption: 'Pride, Discipline & Celebration of National Heritage'
    }
  ];

  const DEFAULT_NOTICES = [
    {
      title: 'Central Sector National Means-Cum-Merit Scholarship Examination, 2024',
      desc: 'Official scholarship advertisement for meritorious students currently studying in Class VIII.',
      tag: 'Scholarship',
      href: 'https://banglarshiksha.gov.in/readwrite/WEBSITE%20ADVT%20OF%20NMMSE.pdf',
      portalHref: 'https://banglarshiksha.wb.gov.in/scholarships',
      portalLabel: 'WB Scholarships Portal ↗',
      sourceLabel: 'Banglar Shiksha / Directorate of School Education',
      action: 'View Official PDF',
      isPdf: true,
      helpline: false
    },
    {
      title: 'National Fellowship for Higher Education of ST Students (FY 2023-24)',
      desc: 'Government fellowship circular detailing eligibility and application guidance for ST scholars.',
      tag: 'Fellowship',
      href: 'https://banglarshiksha.gov.in/readwrite/National%20Fellowship%20for%20Higher%20Education%20of%20ST%20students%20for%20the%20FY%202023-24.pdf',
      portalHref: 'https://fellowship.tribal.gov.in/',
      portalLabel: 'National Tribal Fellowship Portal ↗',
      sourceLabel: 'Ministry of Tribal Affairs / Govt. of India',
      action: 'View Official PDF',
      isPdf: true,
      helpline: false
    },
    {
      title: '24 × 7 Helpline for Women in Distress: 7827170170',
      desc: 'Immediate support helpline issued by the Government. Direct tap-to-call enabled (fixing the mislinked PDF on the old portal).',
      tag: '24×7 Helpline',
      href: 'tel:7827170170',
      action: 'Call 7827170170',
      isPdf: false,
      helpline: true
    }
  ];

  let NOTICES = Array.isArray(SITE_CONFIG?.notices) ? SITE_CONFIG.notices : DEFAULT_NOTICES;

  const ACADEMICS = [
    {
      id: 'secondary',
      label: 'Secondary (V–X)',
      title: 'Secondary & NSQF Program',
      badge: 'WBBSE Curriculum · Classes V–X',
      desc: 'Strong foundational learning across languages, mathematics, sciences, and humanities — enriched with NSQF vocational electives in Classes IX & X.',
      subjects: [
        { name: 'Core Languages', tag: 'Bengali & English', icon: 'Aa' },
        { name: 'Mathematics', tag: 'Classes V–X', icon: '∑' },
        { name: 'Science & Life Science', tag: 'Physical & Biological', icon: '⚗' },
        { name: 'History & Geography', tag: 'Social Studies', icon: '◎' },
        { name: 'Healthcare (NSQF)', tag: 'Additional · Class IX–X', icon: '+' },
        { name: 'Retail (NSQF)', tag: 'Additional · Class IX–X', icon: '◈' }
      ]
    },
    {
      id: 'arts',
      label: 'H.S. Arts',
      title: 'Higher Secondary — Arts Stream',
      badge: 'WBCHSE · Classes XI–XII',
      desc: 'A broad, intellectually stimulating humanities curriculum building critical thinking, communication, and social awareness.',
      subjects: [
        { name: 'Bengali', tag: 'First Language', icon: 'ব' },
        { name: 'English', tag: 'Second Language', icon: 'En' },
        { name: 'History', tag: 'Humanities', icon: '⌛' },
        { name: 'Geography', tag: 'Lab-Based', icon: '◎' },
        { name: 'Anthropology', tag: 'Social Science', icon: '☍' },
        { name: 'Philosophy', tag: 'Critical Thought', icon: 'Φ' },
        { name: 'Education', tag: 'Core Elective', icon: '✎' },
        { name: 'Sanskrit', tag: 'Classical Language', icon: 'स' },
        { name: 'Political Science', tag: 'Governance & Law', icon: '⚖' },
        { name: 'Healthcare', tag: 'NSQF Vocational', icon: '+' },
        { name: 'Retail', tag: 'NSQF Vocational', icon: '◈' }
      ]
    },
    {
      id: 'science',
      label: 'H.S. Science',
      title: 'Higher Secondary — Science Stream',
      badge: 'WBCHSE · Classes XI–XII',
      desc: 'Rigorous theoretical and laboratory-driven science education preparing students for engineering, medicine, research, and higher studies.',
      subjects: [
        { name: 'Bengali', tag: 'First Language', icon: 'ব' },
        { name: 'English', tag: 'Second Language', icon: 'En' },
        { name: 'Mathematics', tag: 'Core Science', icon: '∑' },
        { name: 'Physics', tag: 'Lab-Based', icon: '⚛' },
        { name: 'Chemistry', tag: 'Lab-Based', icon: '⚗' },
        { name: 'Biology', tag: 'Lab-Based', icon: '⌘' },
        { name: 'Geography', tag: 'Lab-Based', icon: '◎' },
        { name: 'Healthcare', tag: 'NSQF Vocational', icon: '+' },
        { name: 'Retail', tag: 'NSQF Vocational', icon: '◈' }
      ]
    },
    {
      id: 'vocational',
      label: 'Vocational Unit',
      title: 'Vocational Education Trades',
      badge: 'Skill & Career Readiness',
      desc: 'Hands-on vocational training equipping students with practical technical and agricultural competencies right alongside formal schooling.',
      subjects: [
        { name: 'DPSR', tag: 'VIII+ Level Trade', icon: '⚙' },
        { name: 'ET (Engineering & Tech)', tag: 'X+2 Level Trade', icon: '⚡' },
        { name: 'Agriculture', tag: 'X+2 Level Trade', icon: '✿' },
        { name: 'CSS-VSE Healthcare', tag: 'NSQF Skill Pathway', icon: '+' },
        { name: 'CSS-VSE Retail', tag: 'NSQF Skill Pathway', icon: '◈' }
      ]
    }
  ];

  // Authentic 39 teaching & non-teaching staff from /our_teachers/19131705902
  const STAFF = [
    { name: 'Tushar Kanti Tapadar', role: 'Headmaster (M.Sc., B.Ed)', group: 'Leadership' },
    { name: 'Pinaki Sankar Bhunia', role: 'Assistant Headmaster (AHM)', group: 'Leadership' },
    { name: 'Tarun Tudu', role: 'Faculty (HM legacy portal tag)', group: 'Leadership' },
    { name: 'Abhijit Mahata', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Animesh Biswas', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Anjan Dhibar', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Avijit Garai', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Bappaditya Nandi', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Biplab Kumar Panda', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Biplab Saren', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Bipul Kumar Sarkar', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Champa Sangiri Satpati', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Dhirendra Nath Murmu', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Jyotirmoy Mallick', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Kartick Mahata', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Koushik Misra', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Manas Kumar Mandal', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Nihar Kanti Sinhamahapatra', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Nirmal Mahata', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Pradip Kumar Mandal', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Prasanta Lohar', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Prasun Kumar Mandal', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Riya Chaudhuri', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Samsul Alam', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Santi Nath Pati', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Soumyadip Datta', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Sudhanshu Hansda', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Tapan Kumar Bhuina', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Tara Chand Mandi', role: 'Assistant Teacher', group: 'Assistant Teachers' },
    { name: 'Jharna Pande', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Kisor Kumar Chakraborty', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Munmun Chowdhury', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Nanigopal Pramanik', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Prativa Sen Sarkar', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Tanusree Mal', role: 'Para Teacher', group: 'Para Teachers' },
    { name: 'Sujit Kumar Pal', role: 'Clerk (Office Staff)', group: 'Admin & Support' },
    { name: 'Dipak Sangiri', role: 'Group D Staff', group: 'Admin & Support' },
    { name: 'Jhunu Dule', role: 'Group D Staff', group: 'Admin & Support' },
    { name: 'Sujit Kumar Praharaj', role: 'Group D Staff', group: 'Admin & Support' }
  ];

  const COMMITTEE = [
    { name: 'Mantu Das', role: 'President', phone: '9932776128' },
    { name: 'Tushar Kanti Tapadar', role: 'Headmaster cum Secretary', phone: '9732216216' },
    { name: 'Amar Lohar', role: 'P.I.E.', phone: '9832106460' },
    { name: 'Gopal De', role: 'P.I.E.', phone: '9732213125' },
    { name: 'Ranjit Kumar Mandi', role: 'Guardian Representative', phone: '9732289097' },
    { name: 'Vacant', role: 'Guardian Representative', phone: '—' },
    { name: 'Anil Baran Panda', role: 'TR Member', phone: '9531646368' },
    { name: 'Arup Mandal', role: 'TR Member', phone: 'Not listed' }
  ];

  // ALL 21 real uploaded photos from school.banglarshiksha.gov.in
  // (Latest Activities + Homepage Gallery + Campus Load More + /gallery/19131705902)
  const GALLERY = [
    // Latest Activity Photos (3)
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/110242.jpg',
      title: 'Office & Library Buildings',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/249232.jpg',
      title: 'Annual Sports Meet',
      category: 'Activities'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/462976.jpg',
      title: 'Flower Garden',
      category: 'Campus'
    },
    // Homepage Gallery — ALL & Laboratory & Campus (6)
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/303929.jpg',
      title: 'School Science Laboratory',
      category: 'Laboratory'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/146386.jpg',
      title: 'School Compound View',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/594118.jpg',
      title: 'School Moment 1',
      category: 'Activities'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/252722.jpg',
      title: 'School Moment 2',
      category: 'Activities'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/448105.jpg',
      title: 'School Moment 3',
      category: 'Activities'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/812346.jpg',
      title: 'School Moment 4',
      category: 'Activities'
    },
    // Campus "Load More" Photos (7)
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/309888.jpg',
      title: 'Campus View 1',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/81880.jpg',
      title: 'Campus View 2',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/170498.jpg',
      title: 'Campus View 3',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/726655.jpg',
      title: 'Campus View 4',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/464942.jpg',
      title: 'Campus View 5',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/175325.jpg',
      title: 'Campus View 6',
      category: 'Campus'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/835494.jpg',
      title: 'Campus View 7',
      category: 'Campus'
    },
    // Gallery Subpage /ws/website/gallery/19131705902 (5)
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/702069.jpg',
      title: 'School Gallery Photo 1',
      category: 'Gallery'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/694920.jpg',
      title: 'School Gallery Photo 2',
      category: 'Gallery'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/868626.jpg',
      title: 'School Gallery Photo 3',
      category: 'Gallery'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/309134.jpg',
      title: 'School Gallery Photo 4',
      category: 'Gallery'
    },
    {
      src: 'https://school.banglarshiksha.gov.in/sms/templates/uploads/ws/56615/970414.jpg',
      title: 'School Gallery Photo 5',
      category: 'Gallery'
    }
  ];

  // ---------------- Theme Toggle ----------------
  const themeBtn = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('theme-icon-sun');
  const iconMoon = document.getElementById('theme-icon-moon');

  function syncThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    iconSun.style.display = isDark ? 'none' : 'block';
    iconMoon.style.display = isDark ? 'block' : 'none';
  }
  syncThemeIcons();

  themeBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('smsv-theme', next); } catch (e) {}
    syncThemeIcons();
    showToast(next === 'dark' ? 'Midnight Heritage mode enabled' : 'Light Heritage mode enabled');
  });

  // ---------------- Toast Helper ----------------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // ---------------- Header & Back-to-top ----------------
  const header = document.getElementById('site-header');
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 24);
    backToTop.classList.toggle('visible', y > 480);
  }, { passive: true });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------------- Mobile Drawer ----------------
  const drawer = document.getElementById('mobile-drawer');
  const menuOpen = document.getElementById('mobile-menu-open');
  const menuClose = document.getElementById('mobile-menu-close');

  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    menuOpen.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuOpen.addEventListener('click', () => setDrawer(true));
  menuClose.addEventListener('click', () => setDrawer(false));
  drawer.addEventListener('click', (e) => { if (e.target === drawer) setDrawer(false); });
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  // ---------------- Hero Carousel ----------------
  const heroSlidesEl = document.getElementById('hero-slides');
  const heroDotsEl = document.getElementById('hero-dots');
  const heroCaptionText = document.getElementById('hero-caption-text');
  let currentSlide = 0;
  let slideTimer = null;

  HERO_SLIDES.forEach((slide, idx) => {
    const div = document.createElement('div');
    div.className = 'hero-slide' + (idx === 0 ? ' active' : '');
    const img = document.createElement('img');
    img.src = slide.src;
    img.alt = slide.alt;
    img.loading = idx === 0 ? 'eager' : 'lazy';
    div.appendChild(img);
    heroSlidesEl.appendChild(div);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'hero-dot-btn' + (idx === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
    dot.addEventListener('click', () => goToSlide(idx, true));
    heroDotsEl.appendChild(dot);
  });

  function goToSlide(idx, resetTimer = false) {
    const slides = heroSlidesEl.querySelectorAll('.hero-slide');
    const dots = heroDotsEl.querySelectorAll('.hero-dot-btn');
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = (idx + HERO_SLIDES.length) % HERO_SLIDES.length;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    heroCaptionText.textContent = HERO_SLIDES[currentSlide].caption;
    if (resetTimer) startAutoSlide();
  }

  function startAutoSlide() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => goToSlide(currentSlide + 1), 6500);
  }
  document.getElementById('hero-prev').addEventListener('click', () => goToSlide(currentSlide - 1, true));
  document.getElementById('hero-next').addEventListener('click', () => goToSlide(currentSlide + 1, true));
  startAutoSlide();

  function renderAllNotices() {
    const tickerTrack = document.getElementById('ticker-track');
    const tickerHTML = NOTICES.map((n) => `
      <a class="ticker-item" href="${n.href}" ${n.href && n.href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
        <span class="ticker-pill">${n.tag}</span>
        <span>${n.title}</span>
      </a>
    `).join('');
    tickerTrack.innerHTML = tickerHTML + tickerHTML;

    const noticesList = document.getElementById('notices-list');
    noticesList.innerHTML = NOTICES.map((n, idx) => `
      <article class="notice-card ${n.helpline ? 'helpline' : ''}">
        <div>
          <div class="notice-meta">
            <span class="notice-tag">${n.tag}</span>
            <span>${n.sourceLabel || 'Official Notice'}</span>
          </div>
          <h3 class="notice-title">${n.title}</h3>
          <p class="notice-desc">${n.desc}</p>
          ${n.portalHref ? `<a href="${n.portalHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;font-size:0.82rem;font-weight:600;color:var(--accent-gold);">${n.portalLabel || 'Official Portal ↗'}</a>` : ''}
        </div>
        ${n.isPdf
          ? `<button type="button" class="btn btn-outline btn-sm" data-pdf-idx="${idx}">${n.action}</button>`
          : `<a class="btn btn-primary btn-sm" href="${n.href || '#notices'}" ${n.href && n.href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${n.action}</a>`
        }
      </article>
    `).join('');

    noticesList.querySelectorAll('[data-pdf-idx]').forEach((btn) => {
      btn.addEventListener('click', () => openPdfViewer(Number(btn.dataset.pdfIdx)));
    });
  }

  // ---------------- Ticker & Notices ----------------
  renderAllNotices();

  // In-page Official PDF Viewer Modal
  const pdfDialog = document.getElementById('pdf-dialog');
  const pdfFrame = document.getElementById('pdf-frame');
  const pdfTitle = document.getElementById('pdf-dialog-title');
  const pdfTag = document.getElementById('pdf-dialog-tag');
  const pdfOpenNew = document.getElementById('pdf-open-new');
  const pdfPortalLink = document.getElementById('pdf-portal-link');
  const pdfSourceLabel = document.getElementById('pdf-source-label');

  function openPdfViewer(idx) {
    const notice = NOTICES[idx];
    if (!notice || !notice.isPdf) return;
    pdfTitle.textContent = notice.title;
    pdfTag.textContent = notice.tag;
    pdfOpenNew.href = notice.href;
    pdfPortalLink.href = notice.portalHref || notice.href;
    pdfPortalLink.textContent = notice.portalLabel || 'Official Portal ↗';
    pdfSourceLabel.textContent = notice.sourceLabel || '';
    // Use Google Docs Viewer fallback URL or direct PDF in iframe
    pdfFrame.src = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(notice.href)}`;
    if (!pdfDialog.open) pdfDialog.showModal();
  }

  document.getElementById('pdf-close-btn').addEventListener('click', () => {
    pdfFrame.src = 'about:blank';
    pdfDialog.close();
  });
  pdfDialog.addEventListener('click', (e) => {
    if (e.target === pdfDialog) {
      pdfFrame.src = 'about:blank';
      pdfDialog.close();
    }
  });
  pdfDialog.addEventListener('close', () => { pdfFrame.src = 'about:blank'; });

  // Also wire Welfare Posters to open inside the Lightbox preview
  document.querySelectorAll('.posters-grid img').forEach((poster) => {
    poster.addEventListener('click', () => {
      lightboxImg.src = poster.src;
      lightboxImg.alt = poster.alt;
      lightboxTitle.textContent = poster.dataset.posterTitle || 'Student Welfare Poster';
      lightboxCat.textContent = 'Student Benefits';
      lightboxCounter.textContent = 'Poster Preview';
      if (!lightbox.open) lightbox.showModal();
    });
  });

  // ---------------- Headmaster's Read More ----------------
  const hoiBody = document.getElementById('hoi-message-text');
  const hoiBtn = document.getElementById('hoi-read-more');
  hoiBtn.addEventListener('click', () => {
    const isCollapsed = hoiBody.classList.toggle('collapsed');
    hoiBtn.textContent = isCollapsed ? 'Read Full Message' : 'Show Less';
    hoiBtn.setAttribute('aria-expanded', String(!isCollapsed));
  });

  // ---------------- Academics Stream Tabs ----------------
  const streamTabsEl = document.getElementById('stream-tabs');
  const streamPanelEl = document.getElementById('stream-panel');

  function renderStream(id) {
    const stream = ACADEMICS.find((s) => s.id === id) || ACADEMICS[0];
    streamTabsEl.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.dataset.id === stream.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    streamPanelEl.innerHTML = `
      <div class="stream-panel-header">
        <div style="max-width:640px;">
          <h3 class="stream-panel-title">${stream.title}</h3>
          <p style="color:var(--text-secondary);font-size:0.96rem;">${stream.desc}</p>
        </div>
        <span class="stream-badge">${stream.badge}</span>
      </div>
      <div class="subjects-grid">
        ${stream.subjects.map((sub) => `
          <div class="subject-card">
            <span class="subject-icon" aria-hidden="true">${sub.icon}</span>
            <div>
              <span class="subject-name">${sub.name}</span>
              <span class="subject-tag">${sub.tag}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  ACADEMICS.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.role = 'tab';
    btn.dataset.id = s.id;
    btn.textContent = s.label;
    btn.addEventListener('click', () => renderStream(s.id));
    streamTabsEl.appendChild(btn);
  });
  renderStream('secondary');

  // ---------------- Interactive Fee Calculator ----------------
  const calcClass = document.getElementById('calc-class');
  const calcLabs = document.getElementById('calc-labs');
  const calcLabGroup = document.getElementById('calc-lab-group');
  const calcLabCount = document.getElementById('calc-lab-count');
  const calcForm = document.getElementById('calc-form');
  const calcTotal = document.getElementById('calc-total');
  const calcBreakdown = document.getElementById('calc-breakdown');

  function updateFeeCalc() {
    const cls = calcClass.value;
    const labs = Number(calcLabs.value);
    const includeForm = calcForm.checked;
    const base = ACTIVE_FEES.base;
    const formFee = includeForm ? ACTIVE_FEES.form : 0;
    let labRate = 0;

    if (cls === 'xi') labRate = ACTIVE_FEES.xiLab;
    else if (cls === 'xii') labRate = ACTIVE_FEES.xiiLab;

    calcLabGroup.style.display = labRate === 0 ? 'none' : 'block';
    calcLabCount.textContent = String(labs);

    const labTotal = labs * labRate;
    const total = base + labTotal + formFee;

    const parts = [`Base ₹${base}`];
    if (labRate > 0 && labs > 0) parts.push(`${labs} lab${labs > 1 ? 's' : ''} (₹${labTotal})`);
    if (includeForm) parts.push(`Form ₹${formFee}`);

    calcTotal.textContent = `₹${total}`;
    calcBreakdown.textContent = parts.join(' + ');
  }

  calcClass.addEventListener('change', updateFeeCalc);
  calcLabs.addEventListener('input', updateFeeCalc);
  calcForm.addEventListener('change', updateFeeCalc);
  updateFeeCalc();

  // ---------------- Faculty & Managing Committee ----------------
  const dirStaffBtn = document.getElementById('dir-tab-staff');
  const dirCommBtn = document.getElementById('dir-tab-committee');
  const staffView = document.getElementById('directory-staff-view');
  const commView = document.getElementById('directory-committee-view');

  dirStaffBtn.addEventListener('click', () => {
    dirStaffBtn.classList.add('active');
    dirStaffBtn.setAttribute('aria-selected', 'true');
    dirCommBtn.classList.remove('active');
    dirCommBtn.setAttribute('aria-selected', 'false');
    staffView.style.display = 'block';
    commView.style.display = 'none';
  });

  dirCommBtn.addEventListener('click', () => {
    dirCommBtn.classList.add('active');
    dirCommBtn.setAttribute('aria-selected', 'true');
    dirStaffBtn.classList.remove('active');
    dirStaffBtn.setAttribute('aria-selected', 'false');
    commView.style.display = 'block';
    staffView.style.display = 'none';
  });

  const staffGroups = ['All', 'Leadership', 'Assistant Teachers', 'Para Teachers', 'Admin & Support'];
  let activeStaffGroup = 'All';
  const staffFiltersEl = document.getElementById('staff-filters');
  const staffGridEl = document.getElementById('staff-grid');
  const staffSearchEl = document.getElementById('staff-search');

  function getInitials(name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase();
  }

  function avatarClass(group) {
    if (group === 'Leadership') return 'lead';
    if (group === 'Para Teachers') return 'para';
    if (group === 'Admin & Support') return 'admin';
    return '';
  }

  function renderStaff() {
    const query = staffSearchEl.value.trim().toLowerCase();
    const filtered = STAFF.filter((person) => {
      const matchesGroup = activeStaffGroup === 'All' || person.group === activeStaffGroup;
      const matchesQuery =
        !query ||
        person.name.toLowerCase().includes(query) ||
        person.role.toLowerCase().includes(query);
      return matchesGroup && matchesQuery;
    });

    if (!filtered.length) {
      staffGridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--text-muted);background:var(--bg-surface);border-radius:var(--radius-md);border:1px dashed var(--border-strong);">No staff members match &ldquo;${query}&rdquo;. Try a different name or filter.</div>`;
      return;
    }

    staffGridEl.innerHTML = filtered.map((person) => `
      <div class="staff-card">
        <div class="staff-avatar ${avatarClass(person.group)}" aria-hidden="true">${getInitials(person.name)}</div>
        <div>
          <div class="staff-name">${person.name}</div>
          <div class="staff-role">${person.role}</div>
        </div>
      </div>
    `).join('');
  }

  staffGroups.forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn' + (g === 'All' ? ' active' : '');
    btn.textContent = g;
    btn.addEventListener('click', () => {
      activeStaffGroup = g;
      staffFiltersEl.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b.textContent === g));
      renderStaff();
    });
    staffFiltersEl.appendChild(btn);
  });
  staffSearchEl.addEventListener('input', renderStaff);
  renderStaff();

  document.getElementById('committee-grid').innerHTML = COMMITTEE.map((m) => `
    <div class="committee-card">
      <span class="committee-role">${m.role}</span>
      <span class="committee-name">${m.name}</span>
      <span class="committee-phone">
        ${/^\d{10}$/.test(m.phone) ? `<a href="tel:${m.phone}" style="color:var(--accent-gold);font-weight:600;">${m.phone}</a>` : m.phone}
      </span>
    </div>
  `).join('');

  // ---------------- Gallery & Native Dialog Lightbox ----------------
  const galleryCats = ['All', 'Campus', 'Activities', 'Laboratory', 'Gallery'];
  let activeGalleryCat = 'All';
  let visibleGallery = [...GALLERY];
  let lightboxIndex = 0;

  const galleryFiltersEl = document.getElementById('gallery-filters');
  const galleryGridEl = document.getElementById('gallery-grid');
  const galleryCountNote = document.getElementById('gallery-count-note');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCat = document.getElementById('lightbox-cat');
  const lightboxCounter = document.getElementById('lightbox-counter');

  function openLightbox(idx) {
    lightboxIndex = (idx + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxCat.textContent = item.category;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${visibleGallery.length}`;
    if (!lightbox.open) lightbox.showModal();
  }

  function renderGallery() {
    visibleGallery = GALLERY.filter((g) => activeGalleryCat === 'All' || g.category === activeGalleryCat);
    galleryGridEl.innerHTML = '';
    visibleGallery.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-card';
      btn.setAttribute('aria-label', `Preview ${item.title}`);

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.loading = 'lazy';

      const cap = document.createElement('div');
      cap.className = 'gallery-caption';
      cap.innerHTML = `
        <div>
          <div class="gallery-cat">${item.category}</div>
          <div class="gallery-title">${item.title}</div>
        </div>
        <span aria-hidden="true" style="font-size:1.1rem;opacity:0.85;">⤢</span>
      `;

      btn.appendChild(img);
      btn.appendChild(cap);
      btn.addEventListener('click', () => openLightbox(idx));
      galleryGridEl.appendChild(btn);
    });
    if (galleryCountNote) {
      galleryCountNote.textContent = `Showing ${visibleGallery.length} of ${GALLERY.length} authentic school photos from Banglar Shiksha (zero generated or placeholder images).`;
    }
  }

  galleryCats.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn' + (cat === 'All' ? ' active' : '');
    const count = cat === 'All' ? GALLERY.length : GALLERY.filter((g) => g.category === cat).length;
    btn.textContent = `${cat} (${count})`;
    btn.dataset.cat = cat;
    btn.addEventListener('click', () => {
      activeGalleryCat = cat;
      galleryFiltersEl.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.cat === cat));
      renderGallery();
    });
    galleryFiltersEl.appendChild(btn);
  });
  renderGallery();

  document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
  document.getElementById('lightbox-prev').addEventListener('click', () => openLightbox(lightboxIndex - 1));
  document.getElementById('lightbox-next').addEventListener('click', () => openLightbox(lightboxIndex + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.open) return;
    if (e.key === 'ArrowLeft') openLightbox(lightboxIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(lightboxIndex + 1);
  });

  // ---------------- Copy Email & Contact Form ----------------
  document.getElementById('copy-email-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('sarengamsv1949@gmail.com');
      showToast('Email copied: sarengamsv1949@gmail.com');
    } catch (e) {
      showToast('Email: sarengamsv1949@gmail.com');
    }
  });

  document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const name = document.getElementById('cf-name').value.trim();
    form.reset();
    showToast(`Thank you, ${name}! Your message has been recorded in this demo.`);
  });

  // ---------------- Scroll Reveal Animations ----------------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Animated Counters
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        if (!target) return;
        const start = target > 100 ? target - 60 : 0;
        const duration = 900;
        const t0 = performance.now();

        function tick(now) {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${prefix}${Math.round(start + (target - start) * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll('[data-count]').forEach((el) => countObserver.observe(el));

  // ---------------- SMS Sign-In Modal (Banglar Shiksha /sms/) ----------------
  const loginDialog = document.getElementById('login-dialog');
  const loginForm = document.getElementById('sms-login-form');
  const loginError = document.getElementById('login-error');
  const diseField = document.getElementById('login-dise-field');
  const diseInput = document.getElementById('login-disecode');
  const userField = document.getElementById('login-username-field');
  const userInput = document.getElementById('login-username');
  const passInput = document.getElementById('login-password');
  const togglePassBtn = document.getElementById('toggle-password-btn');
  const pwEyeOpen = document.getElementById('pw-eye-open');
  const pwEyeOff = document.getElementById('pw-eye-off');
  const captchaQuestion = document.getElementById('captcha-question');
  const captchaInput = document.getElementById('login-captcha');
  let captchaAnswer = 0;

  function generateCaptcha() {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    captchaAnswer = a + b;
    captchaQuestion.textContent = `${a} + ${b} = ?`;
    captchaInput.value = '';
  }

  function syncLoginRoleFields() {
    const role = loginForm.querySelector('input[name="login_as"]:checked').value;
    const showDise = role === 'teacher' || role === 'school';
    const showUser = role === 'teacher' || role === 'admin';

    diseField.style.display = showDise ? 'flex' : 'none';
    diseInput.required = showDise;
    userField.style.display = showUser ? 'flex' : 'none';
    userInput.required = showUser;
    loginError.style.display = 'none';
  }

  function openLoginModal() {
    setDrawer(false);
    generateCaptcha();
    syncLoginRoleFields();
    if (!loginDialog.open) loginDialog.showModal();
  }

  document.getElementById('nav-login-btn').addEventListener('click', openLoginModal);
  document.getElementById('mobile-login-btn').addEventListener('click', openLoginModal);
  document.getElementById('login-close-btn').addEventListener('click', () => loginDialog.close());
  loginDialog.addEventListener('click', (e) => { if (e.target === loginDialog) loginDialog.close(); });
  document.getElementById('captcha-refresh-btn').addEventListener('click', generateCaptcha);

  loginForm.querySelectorAll('input[name="login_as"]').forEach((radio) => {
    radio.addEventListener('change', syncLoginRoleFields);
  });

  togglePassBtn.addEventListener('click', () => {
    const showing = passInput.type === 'text';
    passInput.type = showing ? 'password' : 'text';
    pwEyeOpen.style.display = showing ? 'block' : 'none';
    pwEyeOff.style.display = showing ? 'none' : 'block';
    togglePassBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginError.style.display = 'none';

    const role = loginForm.querySelector('input[name="login_as"]:checked').value;
    if ((role === 'teacher' || role === 'school') && !/^\d{11}$/.test(diseInput.value.trim())) {
      loginError.textContent = 'Please enter a valid 11-digit DISE Code (e.g. 19131705902).';
      loginError.style.display = 'block';
      diseInput.focus();
      return;
    }
    if ((role === 'teacher' || role === 'admin') && !userInput.value.trim()) {
      loginError.textContent = 'Please enter your username.';
      loginError.style.display = 'block';
      userInput.focus();
      return;
    }
    if (!passInput.value) {
      loginError.textContent = 'Please enter your password.';
      loginError.style.display = 'block';
      passInput.focus();
      return;
    }
    if (Number(captchaInput.value) !== captchaAnswer) {
      loginError.textContent = 'Security check answer is incorrect. Please try again.';
      loginError.style.display = 'block';
      generateCaptcha();
      captchaInput.focus();
      return;
    }

    // Never store or transmit passwords from this static frontend preview
    passInput.value = '';
    generateCaptcha();
    loginDialog.close();
    showToast('Verified! Redirecting you to the official Banglar Shiksha SMS portal…');
    window.open('https://school.banglarshiksha.gov.in/sms/', '_blank', 'noopener,noreferrer');
  });

  // Apply saved admin changes immediately on load & listen for live cross-tab edits
  applyAdminOverrides(SITE_CONFIG);
  updateFeeCalc();

  window.addEventListener('storage', (e) => {
    if (e.key === CONFIG_KEY) {
      try {
        SITE_CONFIG = e.newValue ? JSON.parse(e.newValue) : null;
        NOTICES = Array.isArray(SITE_CONFIG?.notices) ? SITE_CONFIG.notices : DEFAULT_NOTICES;
        renderAllNotices();
        applyAdminOverrides(SITE_CONFIG);
        updateFeeCalc();
        showToast('Site updated live from Admin Panel!');
      } catch (err) {}
    }
  });

  // Footer Year
  document.getElementById('current-year').textContent = String(new Date().getFullYear());
})();
