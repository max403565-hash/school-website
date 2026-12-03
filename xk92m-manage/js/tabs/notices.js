(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let noticesData = null;
  let noticesSha = null;

  function setField(obj, path, val) {
    if (path.indexOf('.') !== -1) {
      const p = path.split('.');
      obj[p[0]] = obj[p[0]] || {};
      obj[p[0]][p[1]] = val;
    } else {
      obj[path] = val;
    }
  }

  function renderNoticesList() {
    const listEl = document.getElementById('notices-list');
    if (!listEl) return;
    clear(listEl);

    if (!Array.isArray(noticesData) || noticesData.length === 0) {
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:16px 0;' }, 'No notices yet. Click "+ Add notice" above to create one.'));
      return;
    }

    noticesData.forEach(function (n, i) {
      const dateInp = el('input', { type: 'date', value: n.date || '' });
      dateInp.addEventListener('change', function () { setField(noticesData[i], 'date', dateInp.value); });

      const expInp = el('input', { type: 'date', value: n.expiry || '' });
      expInp.addEventListener('change', function () { setField(noticesData[i], 'expiry', expInp.value); });

      const urgentCb = el('input', { type: 'checkbox', checked: !!n.urgent, style: 'width:auto; margin:0;' });
      urgentCb.addEventListener('change', function () { noticesData[i].urgent = urgentCb.checked; });

      const tSi = el('input', { type: 'text', value: (n.title && n.title.si) || '', placeholder: 'Sinhala (සිංහල)' });
      const tTa = el('input', { type: 'text', value: (n.title && n.title.ta) || '', placeholder: 'Tamil (தமிழ்)' });
      const tEn = el('input', { type: 'text', value: (n.title && n.title.en) || '', placeholder: 'English' });
      tSi.addEventListener('change', function () { setField(noticesData[i], 'title.si', tSi.value); });
      tTa.addEventListener('change', function () { setField(noticesData[i], 'title.ta', tTa.value); });
      tEn.addEventListener('change', function () { setField(noticesData[i], 'title.en', tEn.value); });

      const txSi = el('textarea', { placeholder: 'Sinhala details' }, (n.text && n.text.si) || '');
      const txTa = el('textarea', { placeholder: 'Tamil details' }, (n.text && n.text.ta) || '');
      const txEn = el('textarea', { placeholder: 'English details' }, (n.text && n.text.en) || '');
      txSi.addEventListener('change', function () { setField(noticesData[i], 'text.si', txSi.value); });
      txTa.addEventListener('change', function () { setField(noticesData[i], 'text.ta', txTa.value); });
      txEn.addEventListener('change', function () { setField(noticesData[i], 'text.en', txEn.value); });

      const box = el('div', { className: 'item-box' }, [
        el('div', { className: 'row' }, [
          el('div', {}, [el('label', {}, 'Posted Date'), dateInp]),
          el('div', {}, [el('label', {}, 'Expiry Date (Optional - leave blank if no expiry)'), expInp]),
          el('div', { style: 'min-width:180px; display:flex; align-items:flex-end; padding-bottom:8px;' }, [
            el('label', { style: 'margin:0; cursor:pointer; display:flex; align-items:center; gap:8px;' }, [
              urgentCb,
              el('span', { style: 'font-weight:700; color:#b91c1c;' }, 'Urgent (Home Top Banner)')
            ])
          ])
        ]),
        el('div', { className: 'field-key', style: 'margin-top:10px;' }, 'Notice Title (Trilingual)'),
        el('div', { className: 'row' }, [el('div', {}, tSi), el('div', {}, tTa), el('div', {}, tEn)]),
        el('div', { className: 'field-key', style: 'margin-top:10px;' }, 'Notice Details / Text (Trilingual)'),
        el('div', { className: 'row' }, [el('div', {}, txSi), el('div', {}, txTa), el('div', {}, txEn)]),
        el('div', { style: 'margin-top:10px;' }, [
          el('button', {
            type: 'button',
            className: 'danger',
            'data-action': 'notices-del',
            'data-idx': String(i)
          }, 'Delete this notice')
        ])
      ]);
      listEl.appendChild(box);
    });
  }

  async function loadNoticesTab(ctx) {
    const listEl = document.getElementById('notices-list');
    if (!listEl) return;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted' }, 'Loading notices…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/notices.json');
        noticesData = file ? JSON.parse(file.content) : [];
        noticesSha = file ? file.sha : null;
      } else {
        const res = await fetch('../content/notices.json');
        noticesData = res.ok ? await res.json() : [];
        noticesSha = null;
      }
      if (!ctx || !ctx.dryRun) renderNoticesList();
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err' }, 'Failed to load notices: ' + err.message));
    }
  }

  core.registerActions({
    'notices-add': function (ctx) {
      if (ctx && ctx.dryRun) return;
      if (!Array.isArray(noticesData)) noticesData = [];
      noticesData.unshift({
        id: 'notice-' + Date.now(),
        urgent: true,
        date: new Date().toISOString().slice(0, 10),
        expiry: '',
        title: { si: '', ta: '', en: '' },
        text: { si: '', ta: '', en: '' }
      });
      renderNoticesList();
    },
    'notices-del': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete Notice?',
        message: 'Are you sure you want to delete this notice?',
        confirmLabel: 'Delete Notice',
        danger: true
      });
      if (!ok) return;
      noticesData.splice(idx, 1);
      renderNoticesList();
    },
    'notices-save': function (ctx) {
      if (ctx && ctx.dryRun) return;
      core.showSafetyConfirmation({
        title: 'නිවේදන සුරැකීම (Publish Notices)',
        whatWillHappen: 'Notice board items will be saved to content/notices.json.',
        pagesAffected: 'notices.html, index.html',
        howToUndo: 'Use Activity or Version History tab to revert.',
        onConfirm: async function () {
          core.setStatus('notices-status', 'Saving notices…', 'info');
          try {
            const res = await core.saveJSONFile('content/notices.json', noticesData || [], 'Update notices via content editor', noticesSha);
            if (res && res.content && res.content.sha) noticesSha = res.content.sha;
            core.setStatus('notices-status', 'Saved successfully! Notices have been updated.', 'ok');
            core.toast('Notices published.', 'ok');
          } catch (err) {
            core.setStatus('notices-status', 'Error: ' + err.message, 'err');
          }
        }
      });
    }
  });

  core.registerTab('notices', {
    requiredIds: ['notices-add', 'notices-list', 'notices-save', 'notices-status'],
    onOpen: function (ctx) {
      return loadNoticesTab(ctx);
    }
  });
})();
