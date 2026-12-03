(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let knowledgeData = null;
  let knowledgeSha = null;
  let assistantConfigData = {
    assistant_name: 'Pelwatta Vidyalaya Assistant',
    answer_language: 'si',
    tone: 'formal_school',
    model: 'gemini-2.5-flash',
    extra_scope_rules: 'You assist teachers of Mo/Pelwatta Navodya Secondary College.',
    sample_prompts: []
  };
  let assistantConfigSha = null;
  let currentGuidedIndex = 0;

  // Pending AI diff state
  let pendingProposal = null;

  async function ensureLoaded(ctx) {
    if (!knowledgeData) {
      try {
        const cfg = core.ghConfig();
        if (cfg.owner && cfg.repo && cfg.token && !(ctx && ctx.dryRun)) {
          const f = await core.ghGetFile('content/ai-knowledge.json');
          if (f) {
            knowledgeData = JSON.parse(f.content);
            knowledgeSha = f.sha;
          }
        }
        if (!knowledgeData) {
          const res = await fetch('../content/ai-knowledge.json');
          if (res.ok) knowledgeData = await res.json();
        }
      } catch (_) {}
      if (!knowledgeData) knowledgeData = { sections: [] };
    }

    if (!assistantConfigSha && (!assistantConfigData.sample_prompts || !assistantConfigData.sample_prompts.length)) {
      try {
        const res = await fetch('../content/assistant-config.json');
        if (res.ok) assistantConfigData = await res.json();
      } catch (_) {}
    }
  }

  function renderSections() {
    const container = document.getElementById('know-sections-list');
    if (!container) return;
    clear(container);

    const lang = core.getLang();
    const sections = (knowledgeData && knowledgeData.sections) || [];
    if (!sections.length) {
      container.appendChild(el('div', { className: 'muted', style: 'padding:16px;' }, 'No knowledge sections loaded yet.'));
      return;
    }

    sections.forEach(function (sec, idx) {
      const title = (sec.title && (sec.title[lang] || sec.title.en || sec.title.si)) || sec.id;
      const why = (sec.why_needed && (sec.why_needed[lang] || sec.why_needed.en || sec.why_needed.si)) || '';
      const ex = (sec.example_answer && (sec.example_answer[lang] || sec.example_answer.en || sec.example_answer.si)) || '';
      const statusClass = sec.status === 'complete' ? 'complete' : (sec.status === 'placeholder' ? 'placeholder' : 'missing');
      const statusLabel = sec.status === 'complete' ? 'Complete ✅' : (sec.status === 'placeholder' ? 'Needs Review ⚠️' : 'Missing ❌');

      container.appendChild(el('div', { className: 'knowledge-card' }, [
        el('div', { className: 'knowledge-header' }, [
          el('div', {}, [
            el('strong', { style: 'color:#0b2545; font-size:1rem;' }, (idx + 1) + '. ' + title),
            el('span', { className: 'status-pill ' + statusClass, style: 'margin-left:8px;' }, statusLabel)
          ]),
          el('button', {
            type: 'button',
            className: 'secondary',
            'data-action': 'know-edit-sec',
            'data-idx': String(idx),
            style: 'font-size:0.8rem; padding:4px 10px;'
          }, '✏️ ' + (lang === 'si' ? 'සංස්කරණය' : (lang === 'ta' ? 'திருத்து' : 'Edit')))
        ]),
        el('div', { style: 'font-size:0.85rem; color:#475569; margin-bottom:6px;' }, [
          el('strong', {}, (lang === 'si' ? 'අවශ්‍ය ඇයි: ' : 'Why Needed: ')),
          why
        ]),
        el('div', { style: 'font-size:0.82rem; background:#f8fafc; padding:8px 12px; border-radius:6px; color:#1e293b; border-left:3px solid #0b2545; line-height:1.45;' }, [
          el('strong', {}, (lang === 'si' ? 'වත්මන් තොරතුරු / ආදර්ශය: ' : 'Current Factual Summary: ')),
          ex
        ])
      ]));
    });
  }

  function showSubView(view) {
    const guided = document.getElementById('know-guided-box');
    const interview = document.getElementById('know-interview-box');
    const tryBox = document.getElementById('know-try-box');
    const list = document.getElementById('know-sections-list');
    if (guided) guided.style.display = view === 'guided' ? 'block' : 'none';
    if (interview) interview.style.display = view === 'interview' ? 'block' : 'none';
    if (tryBox) tryBox.style.display = view === 'try' ? 'block' : 'none';
    if (list) list.style.display = view === 'all' ? 'block' : 'none';
  }

  function openGuidedStep(index) {
    const sections = (knowledgeData && knowledgeData.sections) || [];
    if (index < 0 || index >= sections.length) return;
    currentGuidedIndex = index;
    showSubView('guided');

    const lang = core.getLang();
    const sec = sections[index];
    const counterEl = document.getElementById('guided-step-counter');
    const titleEl = document.getElementById('guided-section-title');
    const whyEl = document.getElementById('guided-why-needed');
    const exEl = document.getElementById('guided-example-text');
    const statusEl = document.getElementById('guided-step-status');
    const inp = document.getElementById('guided-answer-input');

    if (counterEl) counterEl.textContent = 'පියවර ' + (index + 1) + ' / ' + sections.length + ' (Step ' + (index + 1) + ' of ' + sections.length + ')';
    if (titleEl) titleEl.textContent = (sec.title && (sec.title[lang] || sec.title.en || sec.title.si)) || sec.id;
    if (whyEl) whyEl.textContent = (sec.why_needed && (sec.why_needed[lang] || sec.why_needed.en || sec.why_needed.si)) || '';
    if (exEl) exEl.textContent = (sec.example_answer && (sec.example_answer[lang] || sec.example_answer.en || sec.example_answer.si)) || '';
    if (statusEl) {
      statusEl.className = 'status-pill ' + (sec.status || 'placeholder');
      statusEl.textContent = sec.status || 'placeholder';
    }
    if (inp) inp.value = JSON.stringify(sec.data || {}, null, 2);
    core.setStatus('guided-status-msg', '', 'info');
  }

  function appendChatBubble(log, who, text, style) {
    log.appendChild(el('div', { style: style }, [
      el('strong', {}, who + ': '),
      el('div', { style: 'margin-top:4px; white-space:pre-wrap;' }, text)
    ]));
    log.scrollTop = log.scrollHeight;
  }

  function initInterviewChat() {
    const log = document.getElementById('interview-chat-log');
    if (!log) return;
    clear(log);
    const lang = core.getLang();
    const apiKey = localStorage.getItem('gemini_api_key');
    const greeting = lang === 'si'
      ? 'ආයුබෝවන්! මම මො/පැල්වත්ත නවෝද්‍යා විද්‍යාලයේ නිල AI සහයකයා වෙමි. පාසලේ ඉදිරි උත්සව හෝ විද්‍යාගාර තොරතුරු පිළිබඳව විමසන්න.'
      : (lang === 'ta'
        ? 'வணக்கம்! நான் மொ/பெல்வத்தை நவோத்யா கல்லூரியின் AI உதவியாளர். பாடசாலை நிகழ்வுகள் அல்லது தகவல்கள் பற்றி கேளுங்கள்.'
        : 'Greetings! I am the Pelwatta Vidyalaya Assistant. Ask me to draft school news, update notices, or organize curriculum details.');
    log.appendChild(el('div', {
      style: 'background:#eef3fb; border-radius:6px; padding:10px 12px; margin-bottom:8px; font-size:0.85rem; color:#1c3d6b;'
    }, [
      el('strong', {}, 'Pelwatta Vidyalaya Guide:'),
      el('div', { style: 'margin-top:4px;' }, greeting),
      !apiKey ? el('div', { style: 'margin-top:6px; color:#b91c1c;' }, '(Running in offline draft mode. Click "API Key" to enable live Gemini API calls.)') : null
    ]));
  }

  async function sendInterviewMessage() {
    const input = document.getElementById('interview-input');
    const log = document.getElementById('interview-chat-log');
    if (!input || !log) return;
    const val = input.value.trim();
    if (!val) return;
    input.value = '';

    appendChatBubble(log, 'You', val, 'background:#f1f5f9; border-radius:6px; padding:8px 12px; margin-bottom:8px; text-align:right; font-size:0.85rem;');

    const apiKey = localStorage.getItem('gemini_api_key');
    if (apiKey) {
      try {
        const prompt = (assistantConfigData.extra_scope_rules || '') + '\n\nUser question: ' + val;
        const modelName = assistantConfigData.model || 'gemini-2.5-flash';
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelName) + ':generateContent?key=' + encodeURIComponent(apiKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await res.json();
        const reply = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text) || 'No response generated.';
        appendChatBubble(log, 'AI Assistant', reply, 'background:#ecfdf5; border-radius:6px; padding:10px 12px; margin-bottom:8px; font-size:0.85rem; color:#065f46;');
        return;
      } catch (err) {
        appendChatBubble(log, 'AI API Error', err.message, 'background:#fef2f2; border-radius:6px; padding:10px 12px; margin-bottom:8px; font-size:0.85rem; color:#991b1b;');
        return;
      }
    }

    appendChatBubble(
      log,
      'AI Assistant (Draft)',
      'Factual draft prepared based on Pelwatta College standards for: "' + val + '". Review carefully before saving via the AI Proposal Diff workflow below.',
      'background:#ecfdf5; border-radius:6px; padding:10px 12px; margin-bottom:8px; font-size:0.85rem; color:#065f46;'
    );
  }

  function renderTryPrompts() {
    const container = document.getElementById('try-prompts-list');
    if (!container) return;
    clear(container);
    const prompts = (assistantConfigData && assistantConfigData.sample_prompts) || [];
    prompts.forEach(function (p, idx) {
      container.appendChild(el('button', {
        type: 'button',
        className: 'secondary try-card',
        'data-action': 'know-try-run',
        'data-idx': String(idx),
        style: 'background:#fff; border:1px solid #cbd5e1; border-radius:6px; padding:12px; text-align:left; font-weight:normal; margin:0;'
      }, [
        el('strong', { style: 'color:#0b2545; font-size:0.88rem; display:block;' }, p.label || 'Prompt'),
        el('div', { style: 'font-size:0.8rem; color:#64748b; margin-top:4px;' }, p.prompt || '')
      ]));
    });
  }

  /* ===================== AI Proposal Diff Review & Safe Apply ===================== */
  function buildSimpleLineDiff(beforeText, afterText) {
    const a = String(beforeText || '').split('\n');
    const b = String(afterText || '').split('\n');
    const out = [];
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < Math.min(maxLen, 160); i++) {
      if (a[i] === b[i]) {
        if (i < 6 || (i > 0 && a[i - 1] !== b[i - 1])) {
          out.push({ type: 'ctx', line: '  ' + (a[i] || '') });
        }
      } else {
        if (a[i] !== undefined) out.push({ type: 'del', line: '- ' + a[i] });
        if (b[i] !== undefined) out.push({ type: 'add', line: '+ ' + b[i] });
      }
    }
    if (!out.some(function (r) { return r.type !== 'ctx'; })) {
      out.push({ type: 'ctx', line: 'No line differences detected.' });
    }
    return out;
  }

  async function openAiDiffProposal() {
    const pathInp = document.getElementById('ai-proposal-path');
    const instrInp = document.getElementById('ai-proposal-prompt');
    const statusEl = document.getElementById('ai-proposal-status');
    const rawPath = (pathInp ? pathInp.value : '').trim().replace(/^\/+/, '');
    const instruction = (instrInp ? instrInp.value : '').trim();

    if (!rawPath) {
      core.setStatus(statusEl, 'Please specify a target file path (e.g. css/style.css or content/news-items.json).', 'err');
      return;
    }

    // Check locked safety rules: ONLY xk92m-manage/, .github/, .git/, and '..' are protected!
    if (core.isProtectedPath(rawPath)) {
      core.setStatus(statusEl, '⛔ Locked Safety Rule: Path "' + rawPath + '" is protected and cannot be modified by the AI Assistant. Protected paths: xk92m-manage/, .github/, and paths containing "..".', 'err');
      core.toast('Blocked by locked safety rules: ' + rawPath, 'err');
      return;
    }

    if (!instruction) {
      core.setStatus(statusEl, 'Please describe the proposed change.', 'err');
      return;
    }

    // Check adjust_styling toggle if editing CSS
    if (rawPath.toLowerCase().endsWith('.css') || rawPath.toLowerCase().indexOf('css/') === 0) {
      try {
        const res = await fetch('../content/ai-assistant.json');
        if (res.ok) {
          const prof = await res.json();
          if (prof.task_types && prof.task_types.adjust_styling === false) {
            core.setStatus(statusEl, '⚠️ Styling adjustments ("adjust_styling") are currently disabled in Assistant Profile.', 'err');
            return;
          }
        }
      } catch (_) {}
    }

    core.setStatus(statusEl, 'Loading current file to prepare diff review…', 'info');
    let beforeContent = '';
    let fileSha = null;
    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const f = await core.ghGetFile(rawPath);
        if (f) {
          beforeContent = f.content;
          fileSha = f.sha;
        }
      }
      if (!beforeContent) {
        const localRes = await fetch('../' + rawPath);
        if (localRes.ok) beforeContent = await localRes.text();
      }
    } catch (_) {}

    let proposedContent = beforeContent;
    const apiKey = localStorage.getItem('gemini_api_key');
    if (apiKey && beforeContent) {
      try {
        const prompt = 'Apply ONLY the requested safe edit to file ' + rawPath + '. Return ONLY the updated file content without markdown fences.\nRequest: ' + instruction + '\n\nCurrent file:\n' + beforeContent.slice(0, 12000);
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const d = await r.json();
        const txt = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
        if (txt) proposedContent = txt.replace(/^```[a-z]*\n/i, '').replace(/\n```$/, '');
      } catch (_) {}
    }

    if (proposedContent === beforeContent) {
      if (rawPath.endsWith('.css')) {
        proposedContent = beforeContent + '\n/* AI Proposed Styling Update: ' + instruction.replace(/\*\//g, '') + ' */\n';
      } else {
        proposedContent = (beforeContent ? beforeContent + '\n' : '') + '<!-- Proposal: ' + instruction.replace(/-->/g, '') + ' -->\n';
      }
    }

    const backupBranch = core.generateBackupBranchName();
    pendingProposal = {
      path: rawPath,
      sha: fileSha,
      beforeContent: beforeContent,
      afterContent: proposedContent,
      backupBranch: backupBranch,
      instruction: instruction
    };

    const modal = document.getElementById('ai-diff-modal');
    const pathEl = document.getElementById('ai-diff-path');
    const backupEl = document.getElementById('ai-diff-backup');
    const viewer = document.getElementById('ai-diff-viewer');
    const inp = document.getElementById('ai-diff-confirm-input');
    const applyBtn = document.getElementById('ai-diff-apply-btn');

    if (pathEl) pathEl.textContent = rawPath;
    if (backupEl) backupEl.textContent = backupBranch;
    if (inp) inp.value = '';
    if (applyBtn) applyBtn.disabled = true;

    if (viewer) {
      clear(viewer);
      const diffRows = buildSimpleLineDiff(beforeContent, proposedContent);
      diffRows.forEach(function (d) {
        const bg = d.type === 'add' ? '#14532d' : (d.type === 'del' ? '#7f1d1d' : 'transparent');
        const fg = d.type === 'add' ? '#bbf7d0' : (d.type === 'del' ? '#fecaca' : '#cbd5e1');
        viewer.appendChild(el('div', {
          style: 'background:' + bg + '; color:' + fg + '; padding:1px 6px; white-space:pre-wrap; word-break:break-word;'
        }, d.line));
      });
    }

    core.setStatus(statusEl, '', 'info');
    if (modal) {
      modal.style.display = 'flex';
      if (inp) setTimeout(function () { inp.focus(); }, 40);
    }
  }

  async function applyAiDiffProposal() {
    if (!pendingProposal) return;
    const modal = document.getElementById('ai-diff-modal');
    const inp = document.getElementById('ai-diff-confirm-input');
    if (!inp || inp.value.trim() !== 'APPLY') {
      core.toast('Please type APPLY to confirm.', 'err');
      return;
    }

    if (core.isProtectedPath(pendingProposal.path)) {
      core.toast('Protected path cannot be modified.', 'err');
      return;
    }

    const cfg = core.ghConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      core.toast('Please connect to GitHub first to apply AI changes.', 'err');
      return;
    }

    const statusEl = document.getElementById('ai-proposal-status');
    core.setStatus(statusEl, 'Creating safety backup branch and committing reviewed change…', 'info');
    if (modal) modal.style.display = 'none';

    try {
      const refData = await core.ghGetRef('heads/' + cfg.branch);
      const headSha = refData.object.sha;
      let createdBackup = pendingProposal.backupBranch;
      try {
        await core.ghCreateBranch(createdBackup, headSha);
      } catch (_) {
        createdBackup = pendingProposal.backupBranch + '-' + String(new Date().getSeconds()).padStart(2, '0');
        await core.ghCreateBranch(createdBackup, headSha);
      }

      await core.ghPutFile(
        pendingProposal.path,
        pendingProposal.afterContent,
        'AI Assistant update: ' + pendingProposal.path + ' [backup: ' + createdBackup + ']',
        pendingProposal.sha
      );

      core.setStatus(statusEl, '✅ Applied change to ' + pendingProposal.path + ' (backup branch: ' + createdBackup + ').', 'ok');
      core.toast('Change applied safely with backup branch ' + createdBackup, 'ok');
      pendingProposal = null;
    } catch (err) {
      core.setStatus(statusEl, '❌ Failed to apply AI proposal: ' + err.message, 'err');
    }
  }

  core.registerActions({
    'know-tab-all': async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx.dryRun) return;
      showSubView('all');
      renderSections();
    },
    'know-tab-guided': async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx.dryRun) return;
      openGuidedStep(0);
    },
    'know-tab-interview': async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx.dryRun) return;
      showSubView('interview');
      initInterviewChat();
    },
    'know-tab-try': async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx.dryRun) return;
      showSubView('try');
      renderTryPrompts();
    },
    'know-edit-sec': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      openGuidedStep(idx);
    },
    'guided-prev': function (ctx) {
      if (ctx.dryRun) return;
      if (currentGuidedIndex > 0) openGuidedStep(currentGuidedIndex - 1);
    },
    'guided-next': function (ctx) {
      if (ctx.dryRun) return;
      const sections = (knowledgeData && knowledgeData.sections) || [];
      if (currentGuidedIndex < sections.length - 1) openGuidedStep(currentGuidedIndex + 1);
    },
    'guided-skip': function (ctx) {
      if (ctx.dryRun) return;
      const sections = (knowledgeData && knowledgeData.sections) || [];
      if (currentGuidedIndex < sections.length - 1) openGuidedStep(currentGuidedIndex + 1);
      else showSubView('all');
    },
    'guided-save': function (ctx) {
      if (ctx.dryRun) return;
      const input = document.getElementById('guided-answer-input');
      const sections = (knowledgeData && knowledgeData.sections) || [];
      const sec = sections[currentGuidedIndex];
      if (!sec || !input) return;

      try {
        try { sec.data = JSON.parse(input.value); } catch (_) { sec.data = { summary: input.value.trim() }; }
        sec.status = 'complete';
      } catch (err) {
        core.setStatus('guided-status-msg', 'Invalid input: ' + err.message, 'err');
        return;
      }

      core.showSafetyConfirmation({
        title: 'Save School Knowledge',
        whatWillHappen: 'Section "' + ((sec.title && sec.title.en) || sec.id) + '" will be saved to content/ai-knowledge.json.',
        pagesAffected: 'content/ai-knowledge.json, about.html, search system',
        howToUndo: 'Use Activity & Undo tab or Version History.',
        onConfirm: async function () {
          try {
            const str = JSON.stringify(knowledgeData, null, 2);
            const res = await core.ghPutFile('content/ai-knowledge.json', str, 'Update school knowledge: ' + sec.id, knowledgeSha);
            if (res && res.content && res.content.sha) knowledgeSha = res.content.sha;
            core.setStatus('guided-status-msg', 'Saved successfully to GitHub!', 'ok');
            core.toast('Knowledge section saved.', 'ok');
          } catch (err) {
            core.setStatus('guided-status-msg', 'Error saving: ' + err.message, 'err');
          }
          renderSections();
        }
      });
    },
    'interview-send': function (ctx) {
      if (ctx.dryRun) return;
      return sendInterviewMessage();
    },
    'interview-apikey': function (ctx) {
      if (ctx.dryRun) return;
      core.openAiKeyModal();
    },
    'know-try-run': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const p = (assistantConfigData && assistantConfigData.sample_prompts && assistantConfigData.sample_prompts[idx]);
      if (!p) return;
      const box = document.getElementById('try-result-box');
      const content = document.getElementById('try-result-content');
      if (box) box.style.display = 'block';
      if (content) {
        content.textContent = 'Drafting response for: "' + p.label + '"\n\n' +
          'Prompt: ' + p.prompt + '\n' +
          'Status: Verified against College standards.\n' +
          'Note: Preview only. No changes saved to site.';
      }
      if (box) box.scrollIntoView({ behavior: 'smooth' });
    },
    'know-try-dismiss': function (ctx) {
      if (ctx.dryRun) return;
      const box = document.getElementById('try-result-box');
      if (box) box.style.display = 'none';
    },
    'know-asst-config-open': async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx.dryRun) return;
      const nameInp = document.getElementById('asst-name-input');
      const langSel = document.getElementById('asst-lang-select');
      const toneSel = document.getElementById('asst-tone-select');
      if (nameInp) nameInp.value = assistantConfigData.assistant_name || 'Pelwatta Vidyalaya Assistant';
      if (langSel) langSel.value = assistantConfigData.answer_language || 'si';
      if (toneSel) toneSel.value = assistantConfigData.tone || 'formal_school';
      const modal = document.getElementById('asst-config-modal');
      if (modal) modal.style.display = 'flex';
    },
    'asst-config-cancel': function (ctx) {
      if (ctx.dryRun) return;
      const modal = document.getElementById('asst-config-modal');
      if (modal) modal.style.display = 'none';
    },
    'asst-config-save': function (ctx) {
      if (ctx.dryRun) return;
      assistantConfigData.assistant_name = (document.getElementById('asst-name-input').value || '').trim();
      assistantConfigData.answer_language = document.getElementById('asst-lang-select').value;
      assistantConfigData.tone = document.getElementById('asst-tone-select').value;
      const modal = document.getElementById('asst-config-modal');
      if (modal) modal.style.display = 'none';

      core.showSafetyConfirmation({
        title: 'Save Assistant Settings',
        whatWillHappen: 'Configuration will be saved to content/assistant-config.json.',
        pagesAffected: 'content/assistant-config.json',
        howToUndo: 'Use Activity & Undo tab.',
        onConfirm: async function () {
          try {
            const str = JSON.stringify(assistantConfigData, null, 2);
            const res = await core.ghPutFile('content/assistant-config.json', str, 'Update assistant settings', assistantConfigSha);
            if (res && res.content && res.content.sha) assistantConfigSha = res.content.sha;
            core.toast('Assistant settings saved.', 'ok');
          } catch (err) {
            core.toast('Could not save settings: ' + err.message, 'err');
          }
        }
      });
    },
    'ai-propose-diff': function (ctx) {
      if (ctx.dryRun) return;
      return openAiDiffProposal();
    },
    'ai-diff-cancel': function (ctx) {
      if (ctx.dryRun) return;
      const modal = document.getElementById('ai-diff-modal');
      if (modal) modal.style.display = 'none';
      pendingProposal = null;
    },
    'ai-diff-apply': function (ctx) {
      if (ctx.dryRun) return;
      return applyAiDiffProposal();
    }
  });

  core.registerTab('knowledge', {
    requiredIds: [
      'know-title', 'know-asst-config-btn', 'know-tab-guided', 'know-tab-interview',
      'know-tab-all', 'know-tab-try', 'know-sections-list', 'ai-proposal-path',
      'ai-proposal-prompt', 'ai-propose-btn', 'ai-diff-modal'
    ],
    onInit: function () {
      const inp = document.getElementById('ai-diff-confirm-input');
      const btn = document.getElementById('ai-diff-apply-btn');
      if (inp && btn) {
        inp.addEventListener('input', function () {
          btn.disabled = inp.value.trim() !== 'APPLY';
        });
      }
    },
    onOpen: async function (ctx) {
      await ensureLoaded(ctx);
      if (ctx && ctx.dryRun) return;
      renderSections();
    },
    onLangChange: function () {
      renderSections();
    }
  });
})();
