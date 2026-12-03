(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let galleryData = null;
  let gallerySha = null;
  const pendingFiles = {};

  function setField(obj, path, val) {
    if (path.indexOf('.') !== -1) {
      const p = path.split('.');
      obj[p[0]] = obj[p[0]] || {};
      obj[p[0]][p[1]] = val;
    } else {
      obj[path] = val;
    }
  }

  function renderGalleryList() {
    const listEl = document.getElementById('gallery-list');
    if (!listEl) return;
    clear(listEl);

    if (!Array.isArray(galleryData) || galleryData.length === 0) {
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:14px 0;' }, 'No gallery photos yet. Click "+ Add photo" above to add one.'));
      return;
    }

    galleryData.forEach(function (g, i) {
      const catInp = el('input', { type: 'text', value: g.category || '', placeholder: 'sports / prizegiving / cultural / daily' });
      catInp.addEventListener('change', function () { setField(galleryData[i], 'category', catInp.value); });

      const cSi = el('input', { type: 'text', value: (g.caption && g.caption.si) || '', placeholder: 'Sinhala' });
      const cTa = el('input', { type: 'text', value: (g.caption && g.caption.ta) || '', placeholder: 'Tamil' });
      const cEn = el('input', { type: 'text', value: (g.caption && g.caption.en) || '', placeholder: 'English' });
      cSi.addEventListener('change', function () { setField(galleryData[i], 'caption.si', cSi.value); });
      cTa.addEventListener('change', function () { setField(galleryData[i], 'caption.ta', cTa.value); });
      cEn.addEventListener('change', function () { setField(galleryData[i], 'caption.en', cEn.value); });

      const fileInp = el('input', { type: 'file', accept: 'image/*' });
      fileInp.addEventListener('change', function () {
        if (fileInp.files && fileInp.files[0]) pendingFiles[i] = fileInp.files[0];
      });

      const consentCb = el('input', { type: 'checkbox', className: 'photo-consent-cb' });
      const thumb = g.image ? el('img', { className: 'thumb', src: '../' + g.image, alt: (g.caption && g.caption.en) || 'Gallery photo' }) : null;

      const box = el('div', { className: 'item-box', 'data-i': String(i) }, [
        el('label', {}, 'Category'),
        catInp,
        el('div', { className: 'field-key' }, 'Caption'),
        el('div', { className: 'row' }, [el('div', {}, cSi), el('div', {}, cTa), el('div', {}, cEn)]),
        el('div', { className: 'field-key' }, 'Photo'),
        el('div', { style: 'font-size:0.75rem; color:#64748b; margin-bottom:4px;' }, 'Recommended: 1200×800, auto-resized via Canvas'),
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
            'data-action': 'gallery-del',
            'data-idx': String(i)
          }, 'Delete this photo')
        ])
      ]);
      listEl.appendChild(box);
    });
  }

  async function loadGalleryTab(ctx) {
    const listEl = document.getElementById('gallery-list');
    if (!listEl) return;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted' }, 'Loading gallery photos…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/gallery-items.json');
        galleryData = file ? JSON.parse(file.content) : [];
        gallerySha = file ? file.sha : null;
      } else {
        const res = await fetch('../content/gallery-items.json');
        galleryData = res.ok ? await res.json() : [];
        gallerySha = null;
      }
      core.state.galleryData = galleryData;
      if (!ctx || !ctx.dryRun) renderGalleryList();
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err' }, 'Failed to load gallery: ' + err.message));
    }
  }

  core.registerActions({
    'gallery-add': function (ctx) {
      if (ctx && ctx.dryRun) return;
      if (!Array.isArray(galleryData)) galleryData = [];
      galleryData.unshift({ id: 'g' + Date.now(), category: 'daily', image: '', caption: { si: '', ta: '', en: '' } });
      renderGalleryList();
    },
    'gallery-del': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete Gallery Photo?',
        message: 'Delete this photo from the gallery?',
        confirmLabel: 'Delete Photo',
        danger: true
      });
      if (!ok) return;
      galleryData.splice(idx, 1);
      delete pendingFiles[idx];
      renderGalleryList();
    },
    'gallery-save': function (ctx) {
      if (ctx && ctx.dryRun) return;
      const boxes = document.querySelectorAll('#gallery-list .item-box');
      for (let b = 0; b < boxes.length; b++) {
        const i = parseInt(boxes[b].getAttribute('data-i'), 10);
        const cb = boxes[b].querySelector('.photo-consent-cb');
        if (pendingFiles[i] && (!cb || !cb.checked)) {
          core.toast('Please check the parental consent box before publishing student photos.', 'err');
          core.setStatus('gallery-status', 'Consent required for photo upload.', 'err');
          return;
        }
      }

      core.showSafetyConfirmation({
        title: 'ඡායාරූප ගැලරිය සුරැකීම (Confirm Gallery Save)',
        whatWillHappen: 'Photo gallery metadata will be updated in content/gallery-items.json.',
        pagesAffected: 'gallery.html, index.html',
        howToUndo: 'Revert gallery changes from Activity tab.',
        onConfirm: async function () {
          core.setStatus('gallery-status', 'Uploading photos and saving…', 'info');
          try {
            const keys = Object.keys(pendingFiles);
            for (let k = 0; k < keys.length; k++) {
              const i = parseInt(keys[k], 10);
              const f = pendingFiles[i];
              if (f && galleryData[i]) {
                const base64 = await core.compressImageFile(f, 1200);
                const path = 'images/gallery-' + Date.now() + '-' + i + '.jpg';
                await core.ghPutBinaryFile(path, base64, 'Add gallery photo', null);
                galleryData[i].image = path;
                delete pendingFiles[i];
              }
            }
            const res = await core.saveJSONFile('content/gallery-items.json', galleryData || [], 'Update gallery via content editor', gallerySha);
            if (res && res.content && res.content.sha) gallerySha = res.content.sha;
            core.state.galleryData = galleryData;
            core.setStatus('gallery-status', 'Saved. The gallery will show these changes immediately.', 'ok');
            core.toast('Gallery saved successfully.', 'ok');
            renderGalleryList();
          } catch (err) {
            core.setStatus('gallery-status', err.message, 'err');
          }
        }
      });
    }
  });

  core.registerTab('gallery', {
    requiredIds: ['gallery-add', 'gallery-list', 'gallery-save', 'gallery-status'],
    onOpen: function (ctx) {
      return loadGalleryTab(ctx);
    }
  });
})();
