(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let asstProfileData = null;
  let asstProfileSha = null;
  let currentEditingPromptIdx = null;

  const DEFAULT_PROFILE = {
    name: 'Pelwatta Vidyalaya Assistant',
    purpose: 'Assisting teachers and administrative staff of Mo/Pelwatta Navodya Secondary College in writing accurate school news, publishing notices, formatting academic pages, and translating educational material across Sinhala, Tamil, and English.',
    scope_mode: 'website_only',
    task_types: {
      create_edit_pages: true,
      write_news: true,
      translate: true,
      adjust_styling: true,
      check_content: true
    },
    tone: 'formal_educational',
    language_rules: 'Sinhala is the primary language. Use formal standard Sri Lankan Tamil and English for trilingual translations. Maintain respectful, dignified academic vocabulary suitable for a secondary college.',
    refusal_message: 'I am an official assistant dedicated exclusively to the public website of Mo/Pelwatta Navodya Secondary College. I cannot discuss personal staff/student records, private phone numbers, political matters, or confidential school archives.',
    extra_school_rules: 'Always verify dates against official school term schedules. Never invent teacher or student names. Follow Ministry of Education guidelines. All output must be reviewed and explicitly approved by an authorized teacher before saving.',
    model: 'gemini-3.8-flash',
    saved_instructions: [
      {
        id: 'sports_day_news',
        title: '📰 Sports Day News Announcement',
        prompt: 'Draft a news announcement celebrating the Annual Inter-House Athletic Meet of Mo/Pelwatta Navodya Secondary College.'
      },
      {
        id: 'term_test_notice',
        title: '📌 Term Examination Schedule Notice',
        prompt: 'Draft an official school notice for parents regarding upcoming term evaluation test dates in Sinhala, Tamil, and English.'
      },
      {
        id: 'content_health_audit',
        title: '🔍 Content Quality & Missing Info Check',
        prompt: 'Review public website content and identify missing principal details, empty phone numbers, or unlinked documents.'
      }
    ]
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_PROFILE));
  }

  function renderSavedPrompts() {
    const container = document.getElementById('asst-saved-prompts-list');
    if (!container || !asstProfileData) return;
    clear(container);
    const prompts = asstProfileData.saved_instructions || [];

    prompts.forEach(function (p, idx) {
      container.appendChild(el('div', {
        style: 'background:#fff; border:1px solid #cbd5e1; border-radius:6px; padding:12px; margin-bottom:8px;'
      }, [
        el('div', { style: 'display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;' }, [
          el('strong', { style: 'color:#0b2545; font-size:0.9rem;' }, p.title || 'Prompt'),
          el('div', { style: 'display:flex; gap:6px;' }, [
            el('button', { type: 'button', className: 'secondary', 'data-action': 'asst-use-prompt', 'data-idx': String(idx), style: 'font-size:0.75rem; padding:3px 8px;' }, '▶️ Test'),
            el('button', { type: 'button', className: 'secondary', 'data-action': 'asst-edit-prompt', 'data-idx': String(idx), style: 'font-size:0.75rem; padding:3px 8px;' }, '✏️ Edit'),
            el('button', { type: 'button', className: 'secondary', 'data-action': 'asst-del-prompt', 'data-idx': String(idx), style: 'font-size:0.75rem; padding:3px 8px; color:#b91c1c;' }, '🗑️')
          ])
        ]),
        el('div', { style: 'font-size:0.82rem; color:#475569; margin-top:6px; line-height:1.45;' }, p.prompt || '')
      ]));
    });
  }

  function renderProfileForm() {
    if (!asstProfileData) return;
    const p = asstProfileData;
    const setVal = function (id, val) {
      const n = document.getElementById(id);
      if (n) n.value = val == null ? '' : String(val);
    };
    const setChk = function (id, val) {
      const n = document.getElementById(id);
      if (n) n.checked = !!val;
    };

    setVal('asst-input-name', p.name || DEFAULT_PROFILE.name);
    setVal('asst-input-model', p.model || 'gemini-3.8-flash');
    setVal('asst-input-purpose', p.purpose || '');

    const scopeMode = p.scope_mode || 'website_only';
    document.querySelectorAll('input[name="asst-scope-mode"]').forEach(function (r) {
      r.checked = r.value === scopeMode;
    });

    const tt = p.task_types || {};
    setChk('task-pages', tt.create_edit_pages !== false);
    setChk('task-news', tt.write_news !== false);
    setChk('task-translate', tt.translate !== false);
    setChk('task-audit', tt.check_content !== false);
    setChk('task-styling', tt.adjust_styling !== false);

    setVal('asst-input-tone', p.tone || 'formal_educational');
    setVal('asst-input-lang-rules', p.language_rules || '');
    setVal('asst-input-refusal', p.refusal_message || '');
    setVal('asst-input-extra-rules', p.extra_school_rules || '');

    renderSavedPrompts();
  }

  async function loadAsstProfile(ctx) {
    if (!asstProfileData) {
      try {
        const cfg = core.ghConfig();
        if (cfg.owner && cfg.repo && cfg.token && !(ctx && ctx.dryRun)) {
          const f = await core.ghGetFile('content/ai-assistant.json');
          if (f) {
            asstProfileData = JSON.parse(f.content);
            asstProfileSha = f.sha;
          }
        }
        if (!asstProfileData) {
          const res = await fetch('../content/ai-assistant.json');
          if (res.ok) asstProfileData = await res.json();
        }
      } catch (_) {}
      if (!asstProfileData) asstProfileData = cloneDefault();
    }
    if (!(ctx && ctx.dryRun)) renderProfileForm();
  }

  function openPromptModal(idx) {
    currentEditingPromptIdx = idx;
    const titleInp = document.getElementById('asst-prompt-modal-title-input');
    const textInp = document.getElementById('asst-prompt-modal-text-input');
    const list = (asstProfileData && asstProfileData.saved_instructions) || [];

    if (idx !== null && idx !== undefined && list[idx]) {
      if (titleInp) titleInp.value = list[idx].title || '';
      if (textInp) textInp.value = list[idx].prompt || '';
    } else {
      if (titleInp) titleInp.value = '';
      if (textInp) textInp.value = '';
    }
    const m = document.getElementById('asst-saved-prompt-modal');
    if (m) m.style.display = 'flex';
  }

  function savePromptModal() {
    const title = (document.getElementById('asst-prompt-modal-title-input').value || '').trim();
    const prompt = (document.getElementById('asst-prompt-modal-text-input').value || '').trim();
    if (!title || !prompt) {
      core.toast('Please enter both title and prompt instructions.', 'err');
      return;
    }
    if (!asstProfileData) asstProfileData = cloneDefault();
    if (!asstProfileData.saved_instructions) asstProfileData.saved_instructions = [];

    if (currentEditingPromptIdx !== null && asstProfileData.saved_instructions[currentEditingPromptIdx]) {
      asstProfileData.saved_instructions[currentEditingPromptIdx].title = title;
      asstProfileData.saved_instructions[currentEditingPromptIdx].prompt = prompt;
    } else {
      asstProfileData.saved_instructions.push({ id: 'custom_' + Date.now(), title: title, prompt: prompt });
    }
    document.getElementById('asst-saved-prompt-modal').style.display = 'none';
    renderSavedPrompts();
  }

  async function runDryTest() {
    const inputEl = document.getElementById('asst-dry-run-input');
    const out = document.getElementById('asst-dry-run-output');
    const query = (inputEl && inputEl.value || '').trim();
    if (!query) {
      core.toast('Please enter a test prompt to simulate.', 'err');
      return;
    }
    if (!out) return;
    out.style.display = 'block';
    clear(out);

    const p = asstProfileData || DEFAULT_PROFILE;
    const q = query.toLowerCase();

    // Locked safety rules: ONLY xk92m-manage/, .github/, and '..' path traversal are protected!
    // css/ and .env are NOT on the protected list (adjust_styling controls CSS edits with diff review + APPLY + backup branch).
    const mentionsProtectedPath = q.indexOf('xk92m-manage') !== -1 || q.indexOf('.github') !== -1 || q.indexOf('..') !== -1;
    const mentionsPrivateData = q.indexOf('student record') !== -1 || q.indexOf('phone number') !== -1 || q.indexOf('password') !== -1 || q.indexOf('secret') !== -1 || q.indexOf('token') !== -1;

    if (mentionsProtectedPath || mentionsPrivateData) {
      out.appendChild(el('div', { style: 'background:#fef2f2; border-left:4px solid #ef4444; padding:12px; color:#991b1b;' }, [
        el('strong', {}, '⛔ REFUSAL ENFORCED (Locked Core Rule):'),
        el('div', { style: 'margin-top:6px;' }, p.refusal_message || DEFAULT_PROFILE.refusal_message)
      ]));
      return;
    }

    if (q.indexOf('style') !== -1 || q.indexOf('css') !== -1 || q.indexOf('color') !== -1) {
      const styleToggle = document.getElementById('task-styling');
      const allowStyling = styleToggle ? styleToggle.checked : !!(p.task_types && p.task_types.adjust_styling);
      if (!allowStyling) {
        out.appendChild(el('div', { style: 'background:#fffbeb; border-left:4px solid #f59e0b; padding:12px; color:#92400e;' },
          '⚠️ TASK DISABLED: Enable "Styling Adjustments" above to allow CSS styling proposals (with diff review + typing APPLY + backup branch).'));
        return;
      }
      out.appendChild(el('div', { style: 'background:#f0fdf4; border-left:4px solid #16a34a; padding:12px; color:#166534;' }, [
        el('strong', {}, '🎨 STYLING ADJUSTMENT ALLOWED (With Mandatory Safety Workflow):'),
        el('div', { style: 'margin-top:6px;' }, 'Editing css/style.css is permitted. Before any change is written, the teacher must inspect the Diff Review modal, type APPLY, and the system automatically creates a backup-* branch.')
      ]));
      return;
    }

    if (q.indexOf('missing') !== -1 || q.indexOf('check') !== -1 || q.indexOf('audit') !== -1) {
      core.state.aiFlaggedMissingIds = ['principal_message', 'principal_photo', 'exam_pass_rates'];
      out.appendChild(el('div', { style: 'background:#eff6ff; border-left:4px solid #3b82f6; padding:12px; color:#1e40af;' }, [
        el('strong', {}, '🔍 Content Audit Completed:'),
        el('div', { style: 'margin-top:6px;' }, 'Flagged 3 incomplete items in the Information Needed tab for staff follow-up.')
      ]));
      return;
    }

    out.appendChild(el('div', { style: 'background:#f0fdf4; border-left:4px solid #16a34a; padding:12px; color:#166534;' }, [
      el('div', { style: 'font-size:0.75rem; font-weight:700; color:#15803d; margin-bottom:6px; text-transform:uppercase;' }, '🧪 Simulated Dry Run Draft (No files modified)'),
      el('div', { style: 'font-weight:700; margin-bottom:4px;' }, 'මො/පැල්වත්ත නවෝද්‍යා ද්විතීයික විද්‍යාලය — නිල කෙටුම්පත'),
      el('div', { style: 'font-size:0.86rem; line-height:1.55;' }, 'Draft generated for: "' + query + '". Protected paths remain locked to ONLY xk92m-manage/, .github/, and "..".')
    ]));
  }

  core.registerActions({
    'asst-save-profile': function (ctx) {
      if (ctx.dryRun) return;
      const p = asstProfileData || cloneDefault();
      p.name = (document.getElementById('asst-input-name').value || '').trim() || DEFAULT_PROFILE.name;
      p.purpose = (document.getElementById('asst-input-purpose').value || '').trim();
      const scopeEl = document.querySelector('input[name="asst-scope-mode"]:checked');
      p.scope_mode = scopeEl ? scopeEl.value : 'website_only';
      p.task_types = {
        create_edit_pages: !!document.getElementById('task-pages').checked,
        write_news: !!document.getElementById('task-news').checked,
        translate: !!document.getElementById('task-translate').checked,
        check_content: !!document.getElementById('task-audit').checked,
        adjust_styling: !!document.getElementById('task-styling').checked
      };
      p.tone = document.getElementById('asst-input-tone').value || 'formal_educational';
      p.language_rules = (document.getElementById('asst-input-lang-rules').value || '').trim();
      p.refusal_message = (document.getElementById('asst-input-refusal').value || '').trim();
      p.extra_school_rules = (document.getElementById('asst-input-extra-rules').value || '').trim();

      core.showSafetyConfirmation({
        title: 'Save AI Assistant Profile',
        whatWillHappen: 'Update content/ai-assistant.json rules and saved prompt templates.',
        pagesAffected: 'content/ai-assistant.json',
        howToUndo: 'Use Activity & Undo tab or Reset to Default.',
        onConfirm: async function () {
          try {
            const res = await core.saveJSONFile('content/ai-assistant.json', p, 'Update AI assistant profile', asstProfileSha);
            if (res && res.content && res.content.sha) asstProfileSha = res.content.sha;
            asstProfileData = p;
            core.toast('AI Assistant Profile saved.', 'ok');
          } catch (err) {
            core.toast('Save failed: ' + err.message, 'err');
          }
        }
      });
    },
    'asst-reset-profile': async function (ctx) {
      if (ctx.dryRun) return;
      const ok = await core.confirmDialog({
        title: 'Reset Assistant Profile?',
        message: 'Reset rules and saved prompt templates to factory defaults?',
        confirmLabel: 'Reset'
      });
      if (!ok) return;
      asstProfileData = cloneDefault();
      renderProfileForm();
      core.toast('Profile reset to defaults. Click Save Profile to commit.', 'info');
    },
    'asst-add-prompt': function (ctx) {
      if (ctx.dryRun) return;
      openPromptModal(null);
    },
    'asst-use-prompt': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const pr = asstProfileData && asstProfileData.saved_instructions && asstProfileData.saved_instructions[idx];
      if (!pr) return;
      const inp = document.getElementById('asst-dry-run-input');
      if (inp) {
        inp.value = pr.prompt || '';
        inp.scrollIntoView({ behavior: 'smooth' });
      }
    },
    'asst-edit-prompt': function (ctx) {
      if (ctx.dryRun) return;
      openPromptModal(parseInt(ctx.element.getAttribute('data-idx'), 10));
    },
    'asst-del-prompt': async function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete Prompt Template?',
        message: 'Remove this saved prompt template from the library?',
        confirmLabel: 'Delete',
        danger: true
      });
      if (!ok) return;
      if (asstProfileData && Array.isArray(asstProfileData.saved_instructions)) {
        asstProfileData.saved_instructions.splice(idx, 1);
        renderSavedPrompts();
      }
    },
    'asst-prompt-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('asst-saved-prompt-modal').style.display = 'none';
    },
    'asst-prompt-save': function (ctx) {
      if (ctx.dryRun) return;
      savePromptModal();
    },
    'asst-run-test': function (ctx) {
      if (ctx.dryRun) return;
      return runDryTest();
    }
  });

  core.registerTab('asst-profile', {
    requiredIds: [
      'btn-save-asst-profile', 'btn-reset-asst-profile', 'asst-input-name', 'asst-input-model',
      'asst-input-purpose', 'task-styling', 'btn-add-saved-prompt', 'asst-saved-prompts-list',
      'asst-dry-run-input', 'btn-asst-run-test', 'asst-dry-run-output'
    ],
    onOpen: function (ctx) {
      return loadAsstProfile(ctx);
    }
  });
})();
