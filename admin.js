/* ==========================================================================
   Sarenga M.S. Vidyapith (H.S.) — Owner Admin Panel Logic
   Saves all updates to localStorage ('smsv-site-config-v1') for live sync
   with index.html (including instant cross-tab updates).
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG_KEY = 'smsv-site-config-v1';
  const AUTH_KEY = 'smsv-admin-creds-v1';
  const SESSION_KEY = 'smsv-admin-session-v1';

  const DEFAULT_CONFIG = {
    updatedAt: null,
    details: {
      name: 'Sarenga Mahatmaji Smriti Vidyapith (H.S.)',
      udise: '19131705902',
      est: '1949',
      motto: 'Achievement for All',
      phone: '8537833093',
      hmPhone: '9732216216',
      email: 'sarengamsv1949@gmail.com',
      timings: 'Mon–Fri: 10:30 AM – 4:30 PM · Sat: 10:30 AM – 1:15 PM',
      uniform: 'Boys: Blue pant & Sky shirt · Girls: White churidar',
      address: 'Vill + PO: Sarenga, CLRC: Sarenga(S), Block: Sarenga, Sub-Div: Khatra, Dist: Bankura, WB — 722150'
    },
    hoi: {
      name: 'Tushar Kanti Tapadar',
      role: 'Headmaster cum Secretary · M.Sc. (Physics), B.Ed',
      message:
        'I feel immense pleasure and joy in being a part of this glorious institution. With the help of education-minded people of this area, this school was founded in 1949. It was upgraded to a Madhyamik school in 1949 and attained the status of a Higher Secondary school in 1960.\n\n' +
        'From the very beginning, it has played the role of the torch bearer of education for the people of a vast region. Considering both academic performance and overall institutional growth, we proudly regard it as a premier institution of Bankura district.\n\n' +
        'Led by renowned and eminent persons who decked the chair of the Headmaster, this institution has attained its present bright position. The motto of our school is “Achievement for All.” Here children are given the opportunity to discover and develop their talents across a broadly based, academically stimulating curriculum that promotes intellectual, artistic, aesthetic, physical, and social development — ensuring all pupils learn, grow, and succeed.'
    },
    fees: {
      form: 20,
      base: 240,
      xiLab: 150,
      xiiLab: 50
    },
    notices: [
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
        portalHref: '',
        portalLabel: '',
        sourceLabel: '',
        action: 'Call 7827170170',
        isPdf: false,
        helpline: true
      }
    ],
    evaluations: [
      { title: '1st Summative Evaluation', date: '30th June, 2026', status: 'closed', statusLabel: 'Closed' },
      { title: '2nd Summative Evaluation', date: '15th October, 2026', status: 'closed', statusLabel: 'Closed' },
      { title: '3rd Summative Evaluation', date: '31st December, 2026', status: 'due', statusLabel: 'Due next' }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return deepClone(DEFAULT_CONFIG);
      const parsed = JSON.parse(raw);
      return {
        ...deepClone(DEFAULT_CONFIG),
        ...parsed,
        details: { ...DEFAULT_CONFIG.details, ...(parsed.details || {}) },
        hoi: { ...DEFAULT_CONFIG.hoi, ...(parsed.hoi || {}) },
        fees: { ...DEFAULT_CONFIG.fees, ...(parsed.fees || {}) },
        notices: Array.isArray(parsed.notices) ? parsed.notices : deepClone(DEFAULT_CONFIG.notices),
        evaluations: Array.isArray(parsed.evaluations) ? parsed.evaluations : deepClone(DEFAULT_CONFIG.evaluations)
      };
    } catch (e) {
      return deepClone(DEFAULT_CONFIG);
    }
  }

  function saveConfig(cfg) {
    cfg.updatedAt = new Date().toISOString();
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    renderOverview();
  }

  function loadCreds() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          username: parsed.username || 'admin',
          password: parsed.password || 'smsv1949',
          phone: parsed.phone || '',
          email: parsed.email || '',
          phoneVerified: Boolean(parsed.phoneVerified),
          emailVerified: Boolean(parsed.emailVerified)
        };
      }
    } catch (e) {}
    return {
      username: 'admin',
      password: 'smsv1949',
      phone: '',
      email: '',
      phoneVerified: false,
      emailVerified: false
    };
  }

  function saveCreds(creds) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(creds));
  }

  function contactsAreVerified(creds) {
    return Boolean(creds.phone && creds.email && creds.phoneVerified && creds.emailVerified);
  }

  function makeOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function maskPhone(p) {
    if (!p || p.length < 4) return p || 'Not set';
    return `+91 ${'•'.repeat(Math.max(0, p.length - 4))}${p.slice(-4)}`;
  }

  function maskEmail(e) {
    if (!e || !e.includes('@')) return e || 'Not set';
    const [local, domain] = e.split('@');
    return `${local.slice(0, 2)}${'•'.repeat(Math.max(2, local.length - 2))}@${domain}`;
  }

  let config = loadConfig();

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // Gate, Step-2 OTP Verification Gate & Auth
  const gate = document.getElementById('admin-gate');
  const verifyGate = document.getElementById('admin-verify-gate');
  const shell = document.getElementById('admin-shell');
  const gateError = document.getElementById('gate-error');
  const verifyError = document.getElementById('verify-error');

  let pendingCreds = null;
  let vpOtp = null; // { code, expiresAt, phone }
  let veOtp = null; // { code, expiresAt, email }
  let pwOtp = null; // { code, expiresAt, channel }

  function showVerifyGate() {
    const creds = loadCreds();
    pendingCreds = { ...creds };
    gate.style.display = 'none';
    shell.style.display = 'none';
    verifyGate.style.display = 'flex';
    verifyError.style.display = 'none';

    document.getElementById('vp-input').value = pendingCreds.phone || '';
    document.getElementById('ve-input').value = pendingCreds.email || '';
    document.getElementById('vp-otp-wrap').classList.remove('show');
    document.getElementById('ve-otp-wrap').classList.remove('show');
    syncVerifyUI();
  }

  function syncVerifyUI() {
    if (!pendingCreds) return;
    const pCard = document.getElementById('verify-phone-card');
    const pStatus = document.getElementById('verify-phone-status');
    const eCard = document.getElementById('verify-email-card');
    const eStatus = document.getElementById('verify-email-status');
    const contBtn = document.getElementById('verify-continue-btn');

    pCard.classList.toggle('verified', pendingCreds.phoneVerified);
    pStatus.className = 'otp-status-pill' + (pendingCreds.phoneVerified ? ' done' : (vpOtp ? ' pending' : ''));
    pStatus.textContent = pendingCreds.phoneVerified ? 'Verified ✓' : (vpOtp ? 'OTP Sent' : 'Not Verified');

    eCard.classList.toggle('verified', pendingCreds.emailVerified);
    eStatus.className = 'otp-status-pill' + (pendingCreds.emailVerified ? ' done' : (veOtp ? ' pending' : ''));
    eStatus.textContent = pendingCreds.emailVerified ? 'Verified ✓' : (veOtp ? 'OTP Sent' : 'Not Verified');

    const ready = pendingCreds.phoneVerified && pendingCreds.emailVerified;
    contBtn.disabled = !ready;
    contBtn.textContent = ready
      ? 'Continue to Admin Dashboard →'
      : 'Verify Both Phone & Email to Continue';
  }

  function unlockDashboard() {
    gate.style.display = 'none';
    verifyGate.style.display = 'none';
    shell.style.display = 'grid';
    hydrateAllForms();
  }

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    if (contactsAreVerified(loadCreds())) {
      unlockDashboard();
    } else {
      showVerifyGate();
    }
  }

  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('admin-user').value.trim();
    const p = document.getElementById('admin-pass').value;
    const creds = loadCreds();
    if (u === creds.username && p === creds.password) {
      sessionStorage.setItem(SESSION_KEY, '1');
      gateError.style.display = 'none';
      if (contactsAreVerified(creds)) {
        unlockDashboard();
        showToast('Welcome back! Admin dashboard unlocked.');
      } else {
        showVerifyGate();
        showToast('Step 2: Please verify your Phone Number & Email via OTP.');
      }
    } else {
      gateError.textContent = 'Invalid username or password. Default demo: admin / smsv1949';
      gateError.style.display = 'block';
    }
  });

  // Step 2: Send & Verify Phone OTP
  document.getElementById('vp-send-btn').addEventListener('click', () => {
    verifyError.style.display = 'none';
    const phone = document.getElementById('vp-input').value.trim();
    if (!/^\d{10}$/.test(phone)) {
      verifyError.textContent = 'Please enter a valid 10-digit phone number.';
      verifyError.style.display = 'block';
      return;
    }
    vpOtp = { code: makeOtp(), expiresAt: Date.now() + 120000, phone };
    pendingCreds.phone = phone;
    pendingCreds.phoneVerified = false;
    document.getElementById('vp-demo-code').textContent = vpOtp.code;
    document.getElementById('vp-otp-wrap').classList.add('show');
    document.getElementById('vp-otp-input').value = '';
    document.getElementById('vp-send-btn').textContent = 'Resend OTP';
    syncVerifyUI();
    showToast(`SMS OTP sent to ${maskPhone(phone)} (shown in demo box).`);
  });

  document.getElementById('vp-confirm-btn').addEventListener('click', () => {
    verifyError.style.display = 'none';
    const entered = document.getElementById('vp-otp-input').value.trim();
    if (!vpOtp || Date.now() > vpOtp.expiresAt) {
      verifyError.textContent = 'Phone OTP expired. Please click Resend OTP.';
      verifyError.style.display = 'block';
      return;
    }
    if (entered !== vpOtp.code) {
      verifyError.textContent = 'Incorrect Phone OTP. Please check the 6-digit code.';
      verifyError.style.display = 'block';
      return;
    }
    pendingCreds.phone = vpOtp.phone;
    pendingCreds.phoneVerified = true;
    vpOtp = null;
    document.getElementById('vp-otp-wrap').classList.remove('show');
    saveCreds(pendingCreds);
    syncVerifyUI();
    showToast('Phone number verified ✓');
  });

  // Step 2: Send & Verify Email OTP
  document.getElementById('ve-send-btn').addEventListener('click', () => {
    verifyError.style.display = 'none';
    const email = document.getElementById('ve-input').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      verifyError.textContent = 'Please enter a valid email address.';
      verifyError.style.display = 'block';
      return;
    }
    veOtp = { code: makeOtp(), expiresAt: Date.now() + 120000, email };
    pendingCreds.email = email;
    pendingCreds.emailVerified = false;
    document.getElementById('ve-demo-code').textContent = veOtp.code;
    document.getElementById('ve-otp-wrap').classList.add('show');
    document.getElementById('ve-otp-input').value = '';
    document.getElementById('ve-send-btn').textContent = 'Resend OTP';
    syncVerifyUI();
    showToast(`Email OTP sent to ${maskEmail(email)} (shown in demo box).`);
  });

  document.getElementById('ve-confirm-btn').addEventListener('click', () => {
    verifyError.style.display = 'none';
    const entered = document.getElementById('ve-otp-input').value.trim();
    if (!veOtp || Date.now() > veOtp.expiresAt) {
      verifyError.textContent = 'Email OTP expired. Please click Resend OTP.';
      verifyError.style.display = 'block';
      return;
    }
    if (entered !== veOtp.code) {
      verifyError.textContent = 'Incorrect Email OTP. Please check the 6-digit code.';
      verifyError.style.display = 'block';
      return;
    }
    pendingCreds.email = veOtp.email;
    pendingCreds.emailVerified = true;
    veOtp = null;
    document.getElementById('ve-otp-wrap').classList.remove('show');
    saveCreds(pendingCreds);
    syncVerifyUI();
    showToast('Email address verified ✓');
  });

  document.getElementById('verify-continue-btn').addEventListener('click', () => {
    if (!pendingCreds || !pendingCreds.phoneVerified || !pendingCreds.emailVerified) return;
    saveCreds(pendingCreds);
    unlockDashboard();
    showToast('Both Phone & Email verified! Welcome to the Admin Dashboard.');
  });

  document.getElementById('verify-cancel-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    verifyGate.style.display = 'none';
    gate.style.display = 'flex';
    document.getElementById('admin-pass').value = '';
  });

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    shell.style.display = 'none';
    verifyGate.style.display = 'none';
    gate.style.display = 'flex';
    document.getElementById('admin-pass').value = '';
    showToast('Signed out from Admin Portal.');
  });

  document.getElementById('quick-theme-btn').addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('smsv-theme', next); } catch (e) {}
  });

  // Panel Switching
  const panelTitles = {
    overview: 'Dashboard Overview',
    notices: 'Notices & Circulars',
    details: 'School Details & Contacts',
    hoi: "Headmaster's Desk",
    fees: 'Admission Fee Structure',
    evaluations: 'Evaluation Timeline',
    settings: 'Backup & Password'
  };

  function switchPanel(name) {
    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.panel === name);
    });
    document.querySelectorAll('.admin-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${name}`);
    });
    document.getElementById('admin-page-title').textContent = panelTitles[name] || 'Dashboard';
  }

  document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
  });
  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.jump));
  });

  // Overview
  function renderOverview() {
    document.getElementById('kpi-notices').textContent = String(config.notices.length);
    document.getElementById('kpi-base-fee').textContent = `₹${config.fees.base}`;
    document.getElementById('kpi-est').textContent = config.details.est;
    document.getElementById('kpi-saved').textContent = config.updatedAt
      ? new Date(config.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Default';
  }

  // Notices Manager
  const noticeListEl = document.getElementById('admin-notice-list');
  const nfIndex = document.getElementById('nf-index');
  const nfHeading = document.getElementById('notice-form-heading');
  const nfSubmitBtn = document.getElementById('nf-submit-btn');
  const nfCancelBtn = document.getElementById('nf-cancel-btn');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderNoticesAdmin() {
    if (!config.notices.length) {
      noticeListEl.innerHTML = `<div style="padding:24px;text-align:center;color:var(--text-muted);border:1px dashed var(--border-strong);border-radius:var(--radius-md);">No notices published yet. Use the form above to publish one!</div>`;
      return;
    }

    noticeListEl.innerHTML = config.notices.map((n, idx) => `
      <div class="admin-notice-row">
        <div style="min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <span class="notice-tag" style="${n.helpline ? 'background:rgba(190,18,60,0.12);color:var(--accent-rose);' : ''}">${escapeHtml(n.tag)}</span>
            ${n.isPdf ? '<span style="font-size:0.72rem;font-weight:700;color:var(--text-muted);">PDF Viewer</span>' : ''}
          </div>
          <div style="font-weight:700;font-size:0.96rem;">${escapeHtml(n.title)}</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);margin-top:2px;">${escapeHtml(n.desc)}</div>
        </div>
        <div class="admin-notice-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-notice="${idx}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-delete-notice="${idx}">Delete</button>
        </div>
      </div>
    `).join('');

    noticeListEl.querySelectorAll('[data-edit-notice]').forEach((btn) => {
      btn.addEventListener('click', () => startEditNotice(Number(btn.dataset.editNotice)));
    });
    noticeListEl.querySelectorAll('[data-delete-notice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.deleteNotice);
        config.notices.splice(i, 1);
        saveConfig(config);
        renderNoticesAdmin();
        showToast('Notice removed and synced with index.html');
      });
    });
  }

  function resetNoticeForm() {
    document.getElementById('notice-form').reset();
    nfIndex.value = '-1';
    document.getElementById('nf-action').value = 'View Details';
    nfHeading.textContent = 'Publish New Notice';
    nfSubmitBtn.textContent = 'Publish Notice';
    nfCancelBtn.style.display = 'none';
  }

  function startEditNotice(idx) {
    const n = config.notices[idx];
    if (!n) return;
    nfIndex.value = String(idx);
    document.getElementById('nf-title').value = n.title || '';
    document.getElementById('nf-desc').value = n.desc || '';
    document.getElementById('nf-tag').value = n.tag || 'Notice';
    document.getElementById('nf-action').value = n.action || 'View Details';
    document.getElementById('nf-href').value = n.href || '';
    document.getElementById('nf-portal').value = n.portalHref || '';
    document.getElementById('nf-is-pdf').checked = Boolean(n.isPdf);
    document.getElementById('nf-helpline').checked = Boolean(n.helpline);
    nfHeading.textContent = 'Edit Published Notice';
    nfSubmitBtn.textContent = 'Save Notice Changes';
    nfCancelBtn.style.display = 'inline-flex';
    document.getElementById('nf-title').focus();
  }

  nfCancelBtn.addEventListener('click', resetNoticeForm);

  document.getElementById('notice-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const idx = Number(nfIndex.value);
    const href = document.getElementById('nf-href').value.trim();
    const portalHref = document.getElementById('nf-portal').value.trim();
    const item = {
      title: document.getElementById('nf-title').value.trim(),
      desc: document.getElementById('nf-desc').value.trim(),
      tag: document.getElementById('nf-tag').value,
      action: document.getElementById('nf-action').value.trim() || 'View Details',
      href: href || '#notices',
      portalHref,
      portalLabel: portalHref ? 'Official Portal ↗' : '',
      sourceLabel: 'Published via School Owner Admin Panel',
      isPdf: Boolean(document.getElementById('nf-is-pdf').checked && href),
      helpline: document.getElementById('nf-helpline').checked
    };

    if (idx >= 0) {
      config.notices[idx] = item;
      showToast('Notice updated live!');
    } else {
      config.notices.unshift(item);
      showToast('New notice published live!');
    }
    saveConfig(config);
    renderNoticesAdmin();
    resetNoticeForm();
  });

  // Details Form
  function hydrateDetails() {
    document.getElementById('df-name').value = config.details.name;
    document.getElementById('df-udise').value = config.details.udise;
    document.getElementById('df-est').value = config.details.est;
    document.getElementById('df-motto').value = config.details.motto;
    document.getElementById('df-phone').value = config.details.phone;
    document.getElementById('df-hm-phone').value = config.details.hmPhone;
    document.getElementById('df-email').value = config.details.email;
    document.getElementById('df-timings').value = config.details.timings;
    document.getElementById('df-uniform').value = config.details.uniform;
    document.getElementById('df-address').value = config.details.address;
  }

  document.getElementById('details-form').addEventListener('submit', (e) => {
    e.preventDefault();
    config.details = {
      name: document.getElementById('df-name').value.trim(),
      udise: document.getElementById('df-udise').value.trim(),
      est: document.getElementById('df-est').value.trim(),
      motto: document.getElementById('df-motto').value.trim(),
      phone: document.getElementById('df-phone').value.trim(),
      hmPhone: document.getElementById('df-hm-phone').value.trim(),
      email: document.getElementById('df-email').value.trim(),
      timings: document.getElementById('df-timings').value.trim(),
      uniform: document.getElementById('df-uniform').value.trim(),
      address: document.getElementById('df-address').value.trim()
    };
    saveConfig(config);
    showToast('School details saved and synced live!');
  });

  // HOI Form
  function hydrateHoi() {
    document.getElementById('hf-name').value = config.hoi.name;
    document.getElementById('hf-role').value = config.hoi.role;
    document.getElementById('hf-message').value = config.hoi.message;
  }

  document.getElementById('hoi-form').addEventListener('submit', (e) => {
    e.preventDefault();
    config.hoi = {
      name: document.getElementById('hf-name').value.trim(),
      role: document.getElementById('hf-role').value.trim(),
      message: document.getElementById('hf-message').value.trim()
    };
    saveConfig(config);
    showToast("Headmaster's message updated live!");
  });

  // Fees Form
  function hydrateFees() {
    document.getElementById('ff-form').value = config.fees.form;
    document.getElementById('ff-base').value = config.fees.base;
    document.getElementById('ff-xi-lab').value = config.fees.xiLab;
    document.getElementById('ff-xii-lab').value = config.fees.xiiLab;
  }

  document.getElementById('fees-form').addEventListener('submit', (e) => {
    e.preventDefault();
    config.fees = {
      form: Number(document.getElementById('ff-form').value) || 0,
      base: Number(document.getElementById('ff-base').value) || 0,
      xiLab: Number(document.getElementById('ff-xi-lab').value) || 0,
      xiiLab: Number(document.getElementById('ff-xii-lab').value) || 0
    };
    saveConfig(config);
    showToast('Fee structure updated! Calculator synced automatically.');
  });

  // Evaluation Timeline Form
  function hydrateEvals() {
    const container = document.getElementById('eval-rows-container');
    container.innerHTML = config.evaluations.map((ev, i) => `
      <div class="admin-eval-row">
        <div class="form-field" style="margin-bottom:0;">
          <label for="ev-title-${i}">Evaluation Name</label>
          <input id="ev-title-${i}" type="text" value="${escapeHtml(ev.title)}" required>
        </div>
        <div class="form-field" style="margin-bottom:0;">
          <label for="ev-date-${i}">Deadline Date</label>
          <input id="ev-date-${i}" type="text" value="${escapeHtml(ev.date)}" required>
        </div>
        <div class="form-field" style="margin-bottom:0;">
          <label for="ev-status-${i}">Status</label>
          <select id="ev-status-${i}" class="calc-select">
            <option value="closed" ${ev.status === 'closed' ? 'selected' : ''}>Closed</option>
            <option value="due" ${ev.status === 'due' ? 'selected' : ''}>Due next</option>
            <option value="open" ${ev.status === 'open' ? 'selected' : ''}>Open now</option>
          </select>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('eval-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const labelMap = { closed: 'Closed', due: 'Due next', open: 'Open now' };
    config.evaluations = config.evaluations.map((_, i) => {
      const status = document.getElementById(`ev-status-${i}`).value;
      return {
        title: document.getElementById(`ev-title-${i}`).value.trim(),
        date: document.getElementById(`ev-date-${i}`).value.trim(),
        status,
        statusLabel: labelMap[status] || 'Due next'
      };
    });
    saveConfig(config);
    showToast('Evaluation dates saved and synced to SMS Log In modal!');
  });

  // Settings: Verified Contacts, OTP-Protected Password Change, Backup, Reset
  function hydrateSettings() {
    const creds = loadCreds();
    document.getElementById('pf-user').value = creds.username;
    document.getElementById('settings-phone-display').textContent = creds.phone ? maskPhone(creds.phone) : 'Not set';
    document.getElementById('settings-email-display').textContent = creds.email ? maskEmail(creds.email) : 'Not set';
    document.getElementById('pw-phone-hint').textContent = creds.phone ? maskPhone(creds.phone) : 'Not verified';
    document.getElementById('pw-email-hint').textContent = creds.email ? maskEmail(creds.email) : 'Not verified';
    document.getElementById('pw-otp-error').style.display = 'none';
  }

  document.getElementById('reverify-contacts-btn').addEventListener('click', () => {
    const creds = loadCreds();
    creds.phoneVerified = false;
    creds.emailVerified = false;
    saveCreds(creds);
    showVerifyGate();
    showToast('Re-verify both Phone Number & Email via OTP.');
  });

  document.getElementById('pw-send-otp-btn').addEventListener('click', () => {
    const errEl = document.getElementById('pw-otp-error');
    errEl.style.display = 'none';
    const creds = loadCreds();
    const channel = document.querySelector('input[name="pw_otp_channel"]:checked').value;

    if (channel === 'phone' && !creds.phoneVerified) {
      errEl.textContent = 'Phone number is not verified yet.';
      errEl.style.display = 'block';
      return;
    }
    if (channel === 'email' && !creds.emailVerified) {
      errEl.textContent = 'Email address is not verified yet.';
      errEl.style.display = 'block';
      return;
    }

    const dest = channel === 'phone' ? maskPhone(creds.phone) : maskEmail(creds.email);
    pwOtp = { code: makeOtp(), expiresAt: Date.now() + 120000, channel };
    document.getElementById('pw-demo-label').textContent = `Simulated ${channel === 'phone' ? 'SMS' : 'Email'} OTP (${dest})`;
    document.getElementById('pw-demo-code').textContent = pwOtp.code;
    document.getElementById('pw-otp-wrap').classList.add('show');
    document.getElementById('pw-otp-input').value = '';
    document.getElementById('pw-otp-status').textContent = `OTP sent to ${dest}. Valid for 2 minutes.`;
    showToast(`Password-change OTP sent via ${channel === 'phone' ? 'SMS' : 'Email'}!`);
  });

  document.getElementById('password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const errEl = document.getElementById('pw-otp-error');
    errEl.style.display = 'none';
    const username = document.getElementById('pf-user').value.trim();
    const password = document.getElementById('pf-new').value;
    const enteredOtp = document.getElementById('pw-otp-input').value.trim();

    if (!username || password.length < 4) {
      errEl.textContent = 'Username is required and password must be at least 4 characters.';
      errEl.style.display = 'block';
      return;
    }
    if (!pwOtp || Date.now() > pwOtp.expiresAt) {
      errEl.textContent = 'Please click "Send Verification OTP" first (or resend if expired).';
      errEl.style.display = 'block';
      return;
    }
    if (enteredOtp !== pwOtp.code) {
      errEl.textContent = 'Incorrect OTP code. Password was NOT changed.';
      errEl.style.display = 'block';
      return;
    }

    const creds = loadCreds();
    creds.username = username;
    creds.password = password;
    saveCreds(creds);
    pwOtp = null;
    document.getElementById('pf-new').value = '';
    document.getElementById('pw-otp-input').value = '';
    document.getElementById('pw-otp-wrap').classList.remove('show');
    document.getElementById('pw-otp-status').textContent = 'Click to send a 6-digit code to your chosen channel.';
    showToast('OTP verified! Owner login credentials updated successfully.');
  });

  document.getElementById('export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smsv-school-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported!');
  });

  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        localStorage.setItem(CONFIG_KEY, JSON.stringify(parsed));
        config = loadConfig();
        hydrateAllForms();
        showToast('Backup restored and synced with index.html!');
      } catch (err) {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('reset-defaults-btn').addEventListener('click', () => {
    if (!confirm('Reset all notices, school details, fees, and messages back to the original Banglar Shiksha defaults?')) return;
    localStorage.removeItem(CONFIG_KEY);
    config = deepClone(DEFAULT_CONFIG);
    hydrateAllForms();
    showToast('Restored original Banglar Shiksha defaults.');
  });

  function hydrateAllForms() {
    renderOverview();
    renderNoticesAdmin();
    hydrateDetails();
    hydrateHoi();
    hydrateFees();
    hydrateEvals();
    hydrateSettings();
  }
})();
