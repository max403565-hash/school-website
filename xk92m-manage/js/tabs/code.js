(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let codeCurrentPath = null;
  let codeCurrentSha = null;
  let codeRepositoryFiles = [];
  let codeTreeLoaded = false;

  const DEFAULT_KNOWN_CODE_FILES = [
    'index.html', 'about.html', 'academic.html', 'student-life.html', 'gallery.html',
    'news.html', 'news-detail.html', 'notices.html', 'page.html', 'admissions.html',
    'contact.html', 'downloads.html', 'sds-parents.html', 'privacy.html', 'terms.html', '404.html',
    'css/style.css', 'js/common.js', 'js/i18n.js', 'assets/app.js', 'assets/style.css',
    'content/translations.json', 'content/notices.json', 'content/events.json',
    'content/settings.json', 'content/menu.json', 'content/custom-pages.json',
    'content/pages/home.json', 'content/pages/about.json', 'content/pages/academic.json',
    'content/pages/student-life.json', 'content/pages/admissions.json', 'content/pages/contact.json',
    'content/news-items.json', 'content/gallery-items.json', 'content/common.json'
  ];

  function getFileBadge(path) {
    const ext = String(path).split('.').pop().toLowerCase();
    const colors = { html: '#2563eb', css: '#7c3aed', js: '#d97706', json: '#059669', svg: '#dc2626', md: '#4b5563', txt: '#4b5563', xml: '#0f766e' };
    return el('span', {
      style: 'background:' + (colors[ext] || '#64748b') + '; color:#fff; font-size:0.65rem; font-weight:700; padding:1px 5px; border-radius:3px; text-transform:uppercase;'
    }, ext);
  }

  function updateCodeStats() {
    const ta = document.getElementById('code-textarea');
    const stats = document.getElementById('code-char-stats');
    if (!ta || !stats) return;
    const lines = ta.value.split('\n').length;
    stats.textContent = lines + ' lines, ' + ta.value.length.toLocaleString() + ' chars';
  }

  function renderCodeFileList(filterText) {
    const listEl = document.getElementById('code-file-list');
    const countEl = document.getElementById('code-file-count');
    if (!listEl) return;
    clear(listEl);

    const query = (filterText || '').trim().toLowerCase();
    const filtered = codeRepositoryFiles.filter(function (f) { return f.path.toLowerCase().indexOf(query) !== -1; });
    if (countEl) countEl.textContent = filtered.length + ' of ' + codeRepositoryFiles.length + ' files';

    if (!filtered.length) {
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:12px; font-size:0.85rem;' }, 'No matching text files found.'));
      return;
    }

    filtered.forEach(function (f) {
      const isActive = f.path === codeCurrentPath;
      const itemBtn = el('button', {
        type: 'button',
        'data-action': 'code-open-file',
        'data-path': f.path,
        style: 'width:100%; display:flex; justify-content:space-between; align-items:center; padding:7px 10px; border:0; border-bottom:1px solid #f1f5f9; border-radius:0; text-align:left; font-weight:normal; margin:0; cursor:pointer; background:' + (isActive ? '#eff6ff' : '#fff') + '; border-left:' + (isActive ? '4px solid #2563eb' : '4px solid transparent') + '; font-size:0.82rem;'
      }, [
        el('div', { style: 'display:flex; align-items:center; gap:6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' }, [
          getFileBadge(f.path),
          el('span', { style: 'font-family:monospace; color:#1e293b;', title: f.path }, f.path)
        ]),
        f.size ? el('span', { className: 'muted', style: 'font-size:0.7rem; font-family:monospace; flex-shrink:0;' }, core.formatBytes(f.size)) : null
      ]);
      listEl.appendChild(itemBtn);
    });
  }

  async function fetchCodeRepoFiles(ctx) {
    const listEl = document.getElementById('code-file-list');
    if (listEl && !(ctx && ctx.dryRun)) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:12px; font-size:0.85rem;' }, 'Fetching repository files…'));
    }

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token && !(ctx && ctx.dryRun)) {
        const tree = await core.ghGetTree();
        codeRepositoryFiles = tree.filter(function (b) { return b.type === 'blob' && !core.isBinaryFile(b.path); })
          .map(function (b) { return { path: b.path, size: b.size, sha: b.sha }; });
        codeTreeLoaded = true;
      } else {
        throw new Error('Offline file list fallback');
      }
    } catch (_) {
      codeRepositoryFiles = DEFAULT_KNOWN_CODE_FILES.map(function (p) { return { path: p, size: null, sha: null }; });
    }

    codeRepositoryFiles.sort(function (a, b) { return a.path.localeCompare(b.path); });
    const searchEl = document.getElementById('code-search-input');
    renderCodeFileList(searchEl ? searchEl.value : '');
  }

  async function loadCodeFile(path) {
    if (!path) return;
    codeCurrentPath = path.trim().replace(/^\/+/, '');
    const pathDisplay = document.getElementById('code-path-display');
    const shaDisplay = document.getElementById('code-sha-display');
    const ta = document.getElementById('code-textarea');

    if (pathDisplay) pathDisplay.textContent = 'Loading ' + codeCurrentPath + '…';
    if (shaDisplay) shaDisplay.textContent = '';
    core.setStatus('code-status', 'Fetching file…', 'info');

    const searchEl = document.getElementById('code-search-input');
    renderCodeFileList(searchEl ? searchEl.value : '');

    try {
      const cfg = core.ghConfig();
      let file = null;
      if (cfg.owner && cfg.repo && cfg.token) {
        file = await core.ghGetFile(codeCurrentPath);
      }
      if (!file) {
        const localRes = await fetch('../' + codeCurrentPath);
        if (localRes.ok) {
          const txt = await localRes.text();
          if (ta) ta.value = txt;
          codeCurrentSha = null;
          if (pathDisplay) pathDisplay.textContent = codeCurrentPath;
          if (shaDisplay) shaDisplay.textContent = '[local copy]';
          core.setStatus('code-status', 'Loaded local file copy.', 'info');
          updateCodeStats();
          return;
        }
        throw new Error("File '" + codeCurrentPath + "' not found.");
      }

      if (ta) ta.value = file.content;
      codeCurrentSha = file.sha;
      if (pathDisplay) pathDisplay.textContent = codeCurrentPath;
      if (shaDisplay) shaDisplay.textContent = 'SHA: ' + file.sha.slice(0, 10);
      core.setStatus('code-status', 'File loaded successfully.', 'ok');
      updateCodeStats();
    } catch (err) {
      core.setStatus('code-status', 'Failed to load file: ' + err.message, 'err');
      if (pathDisplay) pathDisplay.textContent = codeCurrentPath + ' (load error)';
    }
  }

  function starterForTemplate(tpl) {
    if (tpl === 'html') {
      return '<!DOCTYPE html>\n<html lang="si" class="lang-si">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>New Page</title>\n  <link rel="stylesheet" href="css/style.css">\n</head>\n<body>\n  <div id="site-header-root"></div>\n  <main id="main" class="container">\n    <h1>Page Title</h1>\n    <p>Content goes here...</p>\n  </main>\n  <footer class="site-footer" id="site-footer"></footer>\n  <script src="js/i18n.js"><\/script>\n  <script src="js/common.js"><\/script>\n</body>\n</html>\n';
    }
    if (tpl === 'json') return '{\n  "title": { "si": "", "ta": "", "en": "" },\n  "items": []\n}\n';
    if (tpl === 'css') return '/* Custom Stylesheet */\n';
    if (tpl === 'js') return '// Custom JavaScript Module\n';
    return '';
  }

  core.registerActions({
    'code-refresh-tree': function (ctx) {
      return fetchCodeRepoFiles(ctx);
    },
    'code-open-file': function (ctx) {
      if (ctx.dryRun) return;
      return loadCodeFile(ctx.element.getAttribute('data-path'));
    },
    'code-reload': async function (ctx) {
      if (ctx.dryRun) return;
      if (codeCurrentPath) {
        const ok = await core.confirmDialog({
          title: 'Reload File?',
          message: 'Discard unsaved edits and reload "' + codeCurrentPath + '"?',
          confirmLabel: 'Reload'
        });
        if (ok) await loadCodeFile(codeCurrentPath);
      } else if (codeRepositoryFiles.length) {
        await loadCodeFile(codeRepositoryFiles[0].path);
      }
    },
    'code-new-toggle': function (ctx) {
      if (ctx.dryRun) return;
      const box = document.getElementById('code-new-file-box');
      if (!box) return;
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
      if (box.style.display === 'block') {
        const inp = document.getElementById('code-new-name');
        if (inp) inp.focus();
      }
    },
    'code-new-cancel': function (ctx) {
      if (ctx.dryRun) return;
      const box = document.getElementById('code-new-file-box');
      if (box) box.style.display = 'none';
    },
    'code-new-confirm': function (ctx) {
      if (ctx.dryRun) return;
      const nameInp = document.getElementById('code-new-name');
      const path = (nameInp ? nameInp.value : '').trim().replace(/^\/+/, '');
      if (!path) {
        core.toast('Please enter a file path/name.', 'err');
        return;
      }
      if (core.isProtectedPath(path)) {
        core.toast('Protected path cannot be created or edited: ' + path, 'err');
        return;
      }
      const tpl = document.getElementById('code-new-template').value;
      const content = starterForTemplate(tpl);
      codeCurrentPath = path;
      codeCurrentSha = null;
      document.getElementById('code-textarea').value = content;
      document.getElementById('code-path-display').textContent = path + ' [new file]';
      document.getElementById('code-sha-display').textContent = '[not yet committed]';
      core.setStatus('code-status', 'New file ready in editor. Click Commit & Save File to save.', 'info');
      updateCodeStats();

      if (!codeRepositoryFiles.some(function (f) { return f.path === path; })) {
        codeRepositoryFiles.unshift({ path: path, size: content.length, sha: null });
        const searchEl = document.getElementById('code-search-input');
        renderCodeFileList(searchEl ? searchEl.value : '');
      }
      document.getElementById('code-new-file-box').style.display = 'none';
      if (nameInp) nameInp.value = '';
    },
    'code-save': async function (ctx) {
      if (ctx.dryRun) return;
      if (!codeCurrentPath) {
        core.setStatus('code-status', 'No file selected.', 'err');
        return;
      }
      if (core.isProtectedPath(codeCurrentPath)) {
        core.setStatus('code-status', 'Protected path cannot be modified: ' + codeCurrentPath, 'err');
        return;
      }
      const ok = await core.confirmDialog({
        title: 'Commit & Save ' + codeCurrentPath + '?',
        message: 'Editing core files directly affects the live site. Previous versions remain recoverable via Version History.',
        confirmLabel: 'Commit File'
      });
      if (!ok) return;

      core.setStatus('code-status', 'Committing changes to GitHub…', 'info');
      try {
        const text = document.getElementById('code-textarea').value;
        let sha = codeCurrentSha;
        try {
          const check = await core.ghGetFile(codeCurrentPath);
          if (check && check.sha) sha = check.sha;
        } catch (_) {}
        const result = await core.ghPutFile(codeCurrentPath, text, 'Update ' + codeCurrentPath + ' via Code Editor', sha);
        if (result && result.content && result.content.sha) {
          codeCurrentSha = result.content.sha;
          document.getElementById('code-sha-display').textContent = 'SHA: ' + codeCurrentSha.slice(0, 10);
        }
        core.setStatus('code-status', 'Saved and committed ' + codeCurrentPath + ' successfully!', 'ok');
        core.toast('Committed ' + codeCurrentPath, 'ok');
      } catch (err) {
        core.setStatus('code-status', 'Commit failed: ' + err.message, 'err');
      }
    }
  });

  core.registerTab('code', {
    requiredIds: [
      'code-new-btn', 'code-refresh-tree', 'code-search-input', 'code-file-list',
      'code-path-display', 'code-textarea', 'code-save-btn', 'code-reload', 'code-status'
    ],
    onInit: function () {
      const ta = document.getElementById('code-textarea');
      if (ta) ta.addEventListener('input', updateCodeStats);
      const search = document.getElementById('code-search-input');
      if (search) search.addEventListener('input', function () { renderCodeFileList(search.value); });
    },
    onOpen: async function (ctx) {
      if (!codeTreeLoaded || (ctx && !ctx.dryRun)) {
        await fetchCodeRepoFiles(ctx);
        if (!(ctx && ctx.dryRun) && !codeCurrentPath && codeRepositoryFiles.length) {
          await loadCodeFile(codeRepositoryFiles[0].path);
        }
      }
    }
  });
})();
