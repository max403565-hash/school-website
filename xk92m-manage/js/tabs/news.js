(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let newsData = null;
  let newsSha = null;
  const pendingFiles = {};

  function setFieldValue(item, path, value) {
    if (path.indexOf('.') !== -1) {
      const parts = path.split('.');
      item[parts[0]] = item[parts[0]] || {};
      item[parts[0]][parts[1]] = value;
    } else {
      item[path] = value;
    }
  }

  function renderNewsList() {
    const listEl = document.getElementById('news-list');
    if (!listEl) return;
    clear(listEl);

    if (!Array.isArray(newsData) || newsData.length === 0) {
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:14px 0;' }, 'No news items yet. Click "+ Add news item" to create one.'));
      return;
    }

    newsData.forEach(function (n, i) {
      const dateInp = el('input', { type: 'date', value: n.date || '' });
      dateInp.addEventListener('change', function () { setFieldValue(newsData[i], 'date', dateInp.value); });

      const catInp = el('input', { type: 'text', value: n.category || '', placeholder: 'academic / sports / events / circulars' });
      catInp.addEventListener('change', function () { setFieldValue(newsData[i], 'category', catInp.value); });

      const tSi = el('input', { type: 'text', value: (n.title && n.title.si) || '', placeholder: 'Sinhala' });
      const tTa = el('input', { type: 'text', value: (n.title && n.title.ta) || '', placeholder: 'Tamil' });
      const tEn = el('input', { type: 'text', value: (n.title && n.title.en) || '', placeholder: 'English' });
      tSi.addEventListener('change', function () { setFieldValue(newsData[i], 'title.si', tSi.value); });
      tTa.addEventListener('change', function () { setFieldValue(newsData[i], 'title.ta', tTa.value); });
      tEn.addEventListener('change', function () { setFieldValue(newsData[i], 'title.en', tEn.value); });

      const eSi = el('textarea', { placeholder: 'Sinhala' }, (n.excerpt && n.excerpt.si) || '');
      const eTa = el('textarea', { placeholder: 'Tamil' }, (n.excerpt && n.excerpt.ta) || '');
      const eEn = el('textarea', { placeholder: 'English' }, (n.excerpt && n.excerpt.en) || '');
      eSi.addEventListener('change', function () { setFieldValue(newsData[i], 'excerpt.si', eSi.value); });
      eTa.addEventListener('change', function () { setFieldValue(newsData[i], 'excerpt.ta', eTa.value); });
      eEn.addEventListener('change', function () { setFieldValue(newsData[i], 'excerpt.en', eEn.value); });

      const fileInp = el('input', { type: 'file', accept: 'image/*' });
      fileInp.addEventListener('change', function () {
        if (fileInp.files && fileInp.files[0]) pendingFiles[i] = fileInp.files[0];
      });

      const consentCb = el('input', { type: 'checkbox', className: 'photo-consent-cb', 'data-idx': String(i) });

      let thumb = null;
      if (n.image) {
        thumb = el('img', { className: 'thumb', src: '../' + n.image, alt: (n.title && n.title.en) || 'News photo' });
      }

      const box = el('div', { className: 'item-box', 'data-i': String(i) }, [
        el('div', { className: 'row' }, [
          el('div', {}, [el('label', {}, 'Date'), dateInp]),
          el('div', {}, [el('label', {}, 'Category'), catInp])
        ]),
        el('div', { className: 'field-key' }, 'Title'),
        el('div', { className: 'row' }, [el('div', {}, tSi), el('div', {}, tTa), el('div', {}, tEn)]),
        el('div', { className: 'field-key' }, 'Excerpt'),
        el('div', { className: 'row' }, [el('div', {}, eSi), el('div', {}, eTa), el('div', {}, eEn)]),
        el('div', { className: 'field-key' }, 'Photo'),
        el('div', { style: 'font-size:0.75rem; color:#64748b; margin-bottom:4px;' }, 'Recommended: 1200×675 (16:9), auto-resized via Canvas'),
        fileInp,
        el('div', { className: 'photo-consent-box' }, [
          el('label', {}, [
            consentCb,
            el('span', {}, '✅ මට මෙම ඡායාරූපය පළ කිරීමට අවසර ඇත (සිසුන් සඳහා දෙමාපිය අවසරය තහවුරු කර ඇත) / I have permission to publish this photo (parental consent for students verified)')
          ])
        ]),
        thumb,
        el('div', { style: 'margin-top:10px;' }, [
          el('button', {
            type: 'button',
            className: 'danger',
            'data-action': 'news-del',
            'data-idx': String(i)
          }, 'Delete this item')
        ])
      ]);
      listEl.appendChild(box);
    });
  }

  async function loadNewsTab(ctx) {
    const listEl = document.getElementById('news-list');
    if (!listEl) return;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted' }, 'Loading news items…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/news-items.json');
        newsData = file ? JSON.parse(file.content) : [];
        newsSha = file ? file.sha : null;
      } else {
        const res = await fetch('../content/news-items.json');
        newsData = res.ok ? await res.json() : [];
        newsSha = null;
      }
      core.state.newsData = newsData;
      core.state.newsSha = newsSha;
      if (!ctx || !ctx.dryRun) renderNewsList();
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err' }, 'Failed to load news: ' + err.message));
    }
  }

  core.registerActions({
    'news-add': function (ctx) {
      if (ctx && ctx.dryRun) return;
      if (!Array.isArray(newsData)) newsData = [];
      newsData.unshift({
        id: 'n' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        category: 'academic',
        image: '',
        title: { si: '', ta: '', en: '' },
        excerpt: { si: '', ta: '', en: '' }
      });
      renderNewsList();
    },
    'news-del': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete News Item?',
        message: 'Delete this news item? You can still restore older versions from Version History after saving.',
        confirmLabel: 'Delete Item',
        danger: true
      });
      if (!ok) return;
      newsData.splice(idx, 1);
      delete pendingFiles[idx];
      renderNewsList();
    },
    'news-save': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const boxes = document.querySelectorAll('#news-list .item-box');
      for (let b = 0; b < boxes.length; b++) {
        const idx = parseInt(boxes[b].getAttribute('data-i'), 10);
        const cb = boxes[b].querySelector('.photo-consent-cb');
        if (pendingFiles[idx] && (!cb || !cb.checked)) {
          core.toast('Please check the parental consent box before publishing student photos.', 'err');
          core.setStatus('news-status', 'Consent required for photo upload.', 'err');
          return;
        }
      }

      core.showSafetyConfirmation({
        title: 'පුවත් සුරැකීම තහවුරු කරන්න (Confirm News Save)',
        whatWillHappen: 'All news items will be updated and committed to content/news-items.json.',
        pagesAffected: 'news.html, index.html, news-detail.html',
        howToUndo: 'Use the Activity tab or restore previous version.',
        onConfirm: async function () {
          core.setStatus('news-status', 'Uploading photos and saving…', 'info');
          try {
            const keys = Object.keys(pendingFiles);
            for (let k = 0; k < keys.length; k++) {
              const i = parseInt(keys[k], 10);
              const f = pendingFiles[i];
              if (f && newsData[i]) {
                const base64 = await core.compressImageFile(f, 1200);
                const path = 'images/news-' + Date.now() + '-' + i + '.jpg';
                await core.ghPutBinaryFile(path, base64, 'Add photo for news item', null);
                newsData[i].image = path;
                delete pendingFiles[i];
              }
            }
            const res = await core.saveJSONFile('content/news-items.json', newsData, 'Update news items via content editor', newsSha);
            if (res && res.content && res.content.sha) newsSha = res.content.sha;
            core.state.newsData = newsData;
            core.state.newsSha = newsSha;
            core.setStatus('news-status', 'Saved. The website will show these changes immediately.', 'ok');
            core.toast('News items saved.', 'ok');
            renderNewsList();
          } catch (err) {
            core.setStatus('news-status', err.message, 'err');
          }
        }
      });
    }
  });

  core.registerTab('news', {
    requiredIds: ['news-add', 'news-list', 'news-save', 'news-status'],
    onOpen: function (ctx) {
      return loadNewsTab(ctx);
    }
  });
})();
