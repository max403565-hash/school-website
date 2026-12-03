(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let downloadsIndexData = null;
  let downloadsIndexSha = null;
  let academicData = null;
  let academicSha = null;

  function renderExistingDownloads() {
    const container = document.getElementById('downloads-existing-list');
    if (!container) return;
    clear(container);

    const docs = (downloadsIndexData && Array.isArray(downloadsIndexData.documents)) ? downloadsIndexData.documents : [];
    const acad = (academicData && Array.isArray(academicData.downloads)) ? academicData.downloads : [];

    if (docs.length === 0 && acad.length === 0) {
      container.appendChild(el('div', { className: 'muted' }, 'No download documents listed yet.'));
      return;
    }

    docs.forEach(function (doc, idx) {
      const titleEn = (doc.title && (doc.title.en || doc.title.si)) || doc.filename;
      const row = el('div', { className: 'item-box', style: 'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;' }, [
        el('div', {}, [
          el('strong', { style: 'color:#0b2545;' }, titleEn),
          el('div', { className: 'muted', style: 'font-family:monospace;' }, 'downloads/' + (doc.filename || '') + (doc.size ? (' · ' + doc.size) : '') + (doc.date ? (' · ' + doc.date) : ''))
        ]),
        el('button', {
          type: 'button',
          className: 'danger',
          'data-action': 'downloads-remove',
          'data-idx': String(idx),
          style: 'font-size:0.78rem; padding:4px 10px;'
        }, 'Remove Link')
      ]);
      container.appendChild(row);
    });
  }

  async function loadDownloadsTab(ctx) {
    const container = document.getElementById('downloads-existing-list');
    if (container) {
      clear(container);
      container.appendChild(el('div', { className: 'muted' }, 'Loading existing downloads…'));
    }
    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const dFile = await core.ghGetFile('content/downloads/index.json');
        downloadsIndexData = dFile ? JSON.parse(dFile.content) : { documents: [] };
        downloadsIndexSha = dFile ? dFile.sha : null;
        const aFile = await core.ghGetFile('content/pages/academic.json');
        academicData = aFile ? JSON.parse(aFile.content) : null;
        academicSha = aFile ? aFile.sha : null;
      } else {
        const r1 = await fetch('../content/downloads/index.json');
        downloadsIndexData = r1.ok ? await r1.json() : { documents: [] };
        const r2 = await fetch('../content/pages/academic.json');
        academicData = r2.ok ? await r2.json() : null;
      }
      if (!ctx || !ctx.dryRun) renderExistingDownloads();
    } catch (err) {
      if (container) {
        clear(container);
        container.appendChild(el('div', { className: 'status err' }, 'Failed to load downloads: ' + err.message));
      }
    }
  }

  core.registerActions({
    'pdf-upload': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const fileInput = document.getElementById('pdf-file');
      const statusEl = document.getElementById('pdf-status');
      if (!fileInput || !fileInput.files || !fileInput.files[0]) {
        core.setStatus(statusEl, 'Choose a PDF file first.', 'err');
        return;
      }

      const file = fileInput.files[0];
      const lblSi = (document.getElementById('pdf-label-si')?.value || '').trim() || file.name;
      const lblTa = (document.getElementById('pdf-label-ta')?.value || '').trim() || lblSi;
      const lblEn = (document.getElementById('pdf-label-en')?.value || '').trim() || lblSi;

      core.showSafetyConfirmation({
        title: 'ලේඛනය උඩුගත කිරීම (Upload PDF Circular)',
        whatWillHappen: 'Upload PDF and update both content/downloads/index.json and content/pages/academic.json.',
        pagesAffected: 'downloads.html, academic.html',
        howToUndo: 'Use Activity tab or remove link below.',
        onConfirm: async function () {
          core.setStatus(statusEl, 'Uploading PDF…', 'info');
          try {
            const reader = new FileReader();
            const base64 = await new Promise(function (resolve, reject) {
              reader.onload = function () { resolve(String(reader.result).split(',')[1]); };
              reader.onerror = function () { reject(new Error('Could not read file')); };
              reader.readAsDataURL(file);
            });

            const safeName = Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9.\-]/g, '_');
            const path = 'downloads/' + safeName;
            await core.ghPutBinaryFile(path, base64, 'Upload document via content editor', null);

            // Sync content/downloads/index.json
            const dFile = await core.ghGetFile('content/downloads/index.json');
            const dObj = dFile ? JSON.parse(dFile.content) : { documents: [] };
            if (!Array.isArray(dObj.documents)) dObj.documents = [];
            dObj.documents.unshift({
              id: 'doc-' + Date.now(),
              filename: safeName,
              size: core.formatBytes(file.size),
              category: 'circular',
              date: new Date().toISOString().slice(0, 10),
              title: { si: lblSi, ta: lblTa, en: lblEn }
            });
            const dRes = await core.ghPutFile('content/downloads/index.json', JSON.stringify(dObj, null, 2), 'Add download link', dFile ? dFile.sha : null);
            downloadsIndexData = dObj;
            downloadsIndexSha = dRes && dRes.content ? dRes.content.sha : null;

            // Sync content/pages/academic.json
            const aFile = await core.ghGetFile('content/pages/academic.json');
            if (aFile) {
              const aObj = JSON.parse(aFile.content);
              aObj.downloads = Array.isArray(aObj.downloads) ? aObj.downloads : [];
              aObj.downloads.push({
                label: { si: lblSi, ta: lblTa, en: lblEn },
                file: path
              });
              const aRes = await core.ghPutFile('content/pages/academic.json', JSON.stringify(aObj, null, 2), 'Add new download link to academic page', aFile.sha);
              academicData = aObj;
              academicSha = aRes && aRes.content ? aRes.content.sha : null;
            }

            fileInput.value = '';
            core.setStatus(statusEl, 'Uploaded and added to Downloads & Academic pages.', 'ok');
            core.toast('PDF uploaded and linked.', 'ok');
            renderExistingDownloads();
          } catch (err) {
            core.setStatus(statusEl, err.message, 'err');
          }
        }
      });
    },
    'downloads-remove': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      if (!downloadsIndexData || !Array.isArray(downloadsIndexData.documents) || !downloadsIndexData.documents[idx]) return;
      const item = downloadsIndexData.documents[idx];

      const ok = await core.confirmDialog({
        title: 'Remove Download Link?',
        message: 'Remove "' + ((item.title && item.title.en) || item.filename) + '" from public downloads list?',
        confirmLabel: 'Remove',
        danger: true
      });
      if (!ok) return;

      try {
        downloadsIndexData.documents.splice(idx, 1);
        const res = await core.saveJSONFile('content/downloads/index.json', downloadsIndexData, 'Remove download link', downloadsIndexSha);
        if (res && res.content && res.content.sha) downloadsIndexSha = res.content.sha;

        if (academicData && Array.isArray(academicData.downloads)) {
          academicData.downloads = academicData.downloads.filter(function (d) {
            return String(d.file || '').indexOf(item.filename) === -1;
          });
          const aRes = await core.saveJSONFile('content/pages/academic.json', academicData, 'Sync academic downloads list', academicSha);
          if (aRes && aRes.content && aRes.content.sha) academicSha = aRes.content.sha;
        }
        renderExistingDownloads();
        core.toast('Download link removed.', 'ok');
      } catch (err) {
        core.setStatus('pdf-status', err.message, 'err');
      }
    }
  });

  core.registerTab('downloads', {
    requiredIds: ['pdf-file', 'pdf-label-si', 'pdf-label-ta', 'pdf-label-en', 'pdf-upload', 'pdf-status'],
    onOpen: function (ctx) {
      return loadDownloadsTab(ctx);
    }
  });
})();
