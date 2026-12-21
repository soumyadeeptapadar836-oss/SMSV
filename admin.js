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
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { username: 'admin', password: 'smsv1949' };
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

  // Gate & Auth
  const gate = document.getElementById('admin-gate');
  const shell = document.getElementById('admin-shell');
  const gateError = document.getElementById('gate-error');

  function unlockDashboard() {
    gate.style.display = 'none';
    shell.style.display = 'grid';
    hydrateAllForms();
  }

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockDashboard();
  }

  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('admin-user').value.trim();
    const p = document.getElementById('admin-pass').value;
    const creds = loadCreds();
    if (u === creds.username && p === creds.password) {
      sessionStorage.setItem(SESSION_KEY, '1');
      gateError.style.display = 'none';
      unlockDashboard();
      showToast('Welcome back! Admin dashboard unlocked.');
    } else {
      gateError.textContent = 'Invalid username or password. Default demo: admin / smsv1949';
      gateError.style.display = 'block';
    }
  });

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    shell.style.display = 'none';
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

  // Settings: Password, Backup, Reset
  function hydrateSettings() {
    document.getElementById('pf-user').value = loadCreds().username;
  }

  document.getElementById('password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('pf-user').value.trim();
    const password = document.getElementById('pf-new').value;
    if (!username || password.length < 4) {
      showToast('Password must be at least 4 characters.');
      return;
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify({ username, password }));
    document.getElementById('pf-new').value = '';
    showToast('Owner login credentials updated!');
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
