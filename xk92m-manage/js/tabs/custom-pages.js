(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let customPagesIndex = [];
  let customPagesIndexSha = null;
  let activePageSlug = null;
  let activePageData = null;
  let activePageSha = null;

  function isEmbedWhitelisted(url) {
    if (!url || typeof url !== 'string') return false;
    const u = url.toLowerCase();
    return u.indexOf('facebook.com/plugins') !== -1 ||
      u.indexOf('youtube.com/embed') !== -1 ||
      u.indexOf('google.com/maps/embed') !== -1;
  }

  function openExternalLink(url) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function updateHistorySelectWithCustomPages() {
    const sel = document.getElementById('history-select');
    if (!sel) return;
    Array.from(sel.querySelectorAll('option[data-cpage="1"]')).forEach(function (opt) { opt.remove(); });
    (customPagesIndex || []).forEach(function (p) {
      const opt = el('option', {
        'data-cpage': '1',
        value: 'content/custom-pages/' + p.slug + '.json'
      }, 'Custom Page: ' + p.slug + ' (' + ((p.title && p.title.en) || p.slug) + ')');
      sel.appendChild(opt);
    });
  }

  function renderCustomPagesList() {
    const listEl = document.getElementById('cpages-list');
    if (!listEl) return;
    clear(listEl);

    if (!customPagesIndex || customPagesIndex.length === 0) {
      listEl.appendChild(el('div', { className: 'item-box', style: 'text-align:center; padding:24px;' }, [
        el('p', { className: 'muted', style: 'margin:0 0 10px;' }, 'No custom pages created yet.'),
        el('button', {
          type: 'button',
          id: 'cpages-empty-new-btn',
          'data-action': 'cpages-new-open',
          style: 'background:#16a34a; color:#fff;'
        }, '+ Create First Custom Page')
      ]));
      return;
    }

    customPagesIndex.forEach(function (p) {
      const titleEn = (p.title && p.title.en) || p.slug;
      const titleSi = (p.title && p.title.si) || '';
      const titleTa = (p.title && p.title.ta) || '';
      const isPub = p.published === true;

      const card = el('div', {
        className: 'item-box',
        style: 'background:#fff; margin-bottom:12px; border:1px solid #cbd5e1; border-radius:8px;'
      }, [
        el('div', { style: 'display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;' }, [
          el('div', {}, [
            el('div', { style: 'display:flex; align-items:center; gap:8px; flex-wrap:wrap;' }, [
              el('strong', { style: 'font-size:1.05rem; color:#0b2545;' }, titleEn),
              el('span', { className: isPub ? 'badge-pub' : 'badge-draft' }, isPub ? 'Published' : 'Draft / Unpublished')
            ]),
            el('div', { style: 'font-size:0.85rem; color:#475569; margin-top:2px;' },
              'සිංහල: ' + titleSi + ' · தமிழ்: ' + titleTa),
            el('div', { style: 'margin-top:6px; font-family:monospace; font-size:0.8rem; color:#64748b;' }, [
              el('code', {}, 'page.html?p=' + p.slug),
              p.updated ? el('span', { style: 'margin-left:10px; color:#94a3b8;' }, 'Updated: ' + p.updated) : null
            ])
          ]),
          el('div', { style: 'display:flex; gap:6px; flex-wrap:wrap;' }, [
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-edit-page',
              'data-slug': p.slug,
              style: 'font-size:0.8rem; padding:6px 12px;'
            }, '✏️ Edit Blocks'),
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-preview-page',
              'data-slug': p.slug,
              title: 'Preview draft in new tab',
              style: 'font-size:0.8rem; padding:6px 10px;'
            }, '👁️ Preview'),
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-toggle-page',
              'data-slug': p.slug,
              style: 'font-size:0.8rem; padding:6px 10px;'
            }, isPub ? 'Unpublish' : 'Publish'),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-delete-page',
              'data-slug': p.slug,
              style: 'font-size:0.8rem; padding:6px 10px;'
            }, '🗑️ Delete')
          ])
        ])
      ]);
      listEl.appendChild(card);
    });
  }

  async function loadCustomPagesTab(ctx) {
    const listEl = document.getElementById('cpages-list');
    if (!listEl) return;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted' }, 'Loading custom pages index…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/custom-pages.json');
        customPagesIndex = file ? JSON.parse(file.content) : [];
        customPagesIndexSha = file ? file.sha : null;
      } else {
        const res = await fetch('../content/custom-pages.json');
        customPagesIndex = res.ok ? await res.json() : [];
        customPagesIndexSha = null;
      }
      core.state.customPagesIndex = customPagesIndex;
      core.state.customPagesIndexSha = customPagesIndexSha;
      updateHistorySelectWithCustomPages();
      if (!ctx || !ctx.dryRun) renderCustomPagesList();
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err' }, 'Failed to load custom pages: ' + err.message));
    }
  }

  function showNewPageDrawer(show) {
    const drawer = document.getElementById('cpages-new-drawer');
    if (!drawer) return;
    drawer.style.display = show ? 'block' : 'none';
    if (show) {
      document.getElementById('cpages-new-title-en').value = '';
      document.getElementById('cpages-new-title-si').value = '';
      document.getElementById('cpages-new-title-ta').value = '';
      const slugInp = document.getElementById('cpages-new-slug');
      slugInp.value = '';
      slugInp.removeAttribute('data-manual');
      document.getElementById('cpages-new-published').checked = false;
      core.setStatus('cpages-create-status', '', 'info');
      document.getElementById('cpages-new-title-en').focus();
    }
  }

  function normalizePageBlocks(data) {
    if (!data) return;
    data.title = data.title || { en: '', si: '', ta: '' };
    data.subtitle = data.subtitle || { en: '', si: '', ta: '' };
    if (!Array.isArray(data.blocks)) data.blocks = [];
    data.blocks.forEach(function (b) {
      if (!b) return;
      if (b.type === 'heading') {
        if (typeof b.text !== 'object' || !b.text) b.text = { en: b.text || '', si: '', ta: '' };
        b.text.en = b.text.en || ''; b.text.si = b.text.si || ''; b.text.ta = b.text.ta || '';
        b.level = parseInt(b.level, 10) || 2;
      } else if (b.type === 'text') {
        if (typeof b.content !== 'object' || !b.content) b.content = { en: b.content || '', si: '', ta: '' };
        b.content.en = b.content.en || ''; b.content.si = b.content.si || ''; b.content.ta = b.content.ta || '';
      } else if (b.type === 'image') {
        if (typeof b.alt !== 'object' || !b.alt) b.alt = { en: b.alt || '', si: '', ta: '' };
        if (typeof b.caption !== 'object' || !b.caption) b.caption = { en: b.caption || '', si: '', ta: '' };
        b.alt.en = b.alt.en || ''; b.alt.si = b.alt.si || ''; b.alt.ta = b.alt.ta || '';
        b.caption.en = b.caption.en || ''; b.caption.si = b.caption.si || ''; b.caption.ta = b.caption.ta || '';
        b.src = b.src || '';
      } else if (b.type === 'gallery') {
        if (!Array.isArray(b.images)) b.images = [];
        b.images.forEach(function (img) {
          img.src = img.src || '';
          if (typeof img.caption !== 'object' || !img.caption) img.caption = { en: img.caption || '', si: '', ta: '' };
          img.caption.en = img.caption.en || ''; img.caption.si = img.caption.si || ''; img.caption.ta = img.caption.ta || '';
        });
      } else if (b.type === 'cards') {
        if (!Array.isArray(b.items)) b.items = [];
        b.items.forEach(function (c) {
          if (typeof c.title !== 'object' || !c.title) c.title = { en: c.title || '', si: '', ta: '' };
          if (typeof c.subtitle !== 'object' || !c.subtitle) c.subtitle = { en: c.subtitle || '', si: '', ta: '' };
          if (typeof c.text !== 'object' || !c.text) c.text = { en: c.text || '', si: '', ta: '' };
          c.title.en = c.title.en || ''; c.title.si = c.title.si || ''; c.title.ta = c.title.ta || '';
          c.subtitle.en = c.subtitle.en || ''; c.subtitle.si = c.subtitle.si || ''; c.subtitle.ta = c.subtitle.ta || '';
          c.text.en = c.text.en || ''; c.text.si = c.text.si || ''; c.text.ta = c.text.ta || '';
          c.image = c.image || '';
        });
      } else if (b.type === 'table') {
        if (!Array.isArray(b.columns)) b.columns = [];
        if (!Array.isArray(b.rows)) b.rows = [];
        b.columns.forEach(function (col) {
          col.en = col.en || ''; col.si = col.si || ''; col.ta = col.ta || '';
        });
        b.rows = b.rows.map(function (row) {
          if (!Array.isArray(row)) row = [];
          return b.columns.map(function (_, colIdx) {
            const cell = row[colIdx];
            if (typeof cell === 'object' && cell) {
              return { en: cell.en || '', si: cell.si || '', ta: cell.ta || '' };
            }
            return { en: cell || '', si: '', ta: '' };
          });
        });
      } else if (b.type === 'links') {
        if (!Array.isArray(b.items)) b.items = [];
        b.items.forEach(function (l) {
          if (typeof l.label !== 'object' || !l.label) l.label = { en: l.label || '', si: '', ta: '' };
          l.label.en = l.label.en || ''; l.label.si = l.label.si || ''; l.label.ta = l.label.ta || '';
          l.href = l.href || '';
        });
      } else if (b.type === 'embed') {
        if (typeof b.caption !== 'object' || !b.caption) b.caption = { en: b.caption || '', si: '', ta: '' };
        b.caption.en = b.caption.en || ''; b.caption.si = b.caption.si || ''; b.caption.ta = b.caption.ta || '';
        b.url = b.url || '';
        b.height = parseInt(b.height, 10) || 400;
      }
    });
  }

  function updateEditorPubButton() {
    const btn = document.getElementById('cpages-pub-toggle-btn');
    if (!btn || !activePageData) return;
    const isPub = activePageData.published === true;
    btn.textContent = isPub ? 'Status: Published 🟢' : 'Status: Draft 🟡';
    btn.style.color = isPub ? '#1b5e20' : '#92400e';
    btn.style.background = isPub ? '#e8f5e9' : '#fef3c7';
  }

  function getBlockPreviewTitle(b) {
    if (b.type === 'heading') return (b.text && b.text.en) ? ('H' + (b.level || 2) + ': ' + b.text.en) : 'Heading';
    if (b.type === 'text') return (b.content && b.content.en) ? (b.content.en.slice(0, 30) + '…') : 'Text';
    if (b.type === 'image') return b.src ? b.src.split('/').pop() : 'Image';
    if (b.type === 'gallery') return ((b.images || []).length) + ' photos';
    if (b.type === 'cards') return ((b.items || []).length) + ' cards';
    if (b.type === 'table') return ((b.columns || []).length) + ' cols × ' + ((b.rows || []).length) + ' rows';
    if (b.type === 'links') return ((b.items || []).length) + ' links';
    if (b.type === 'embed') return b.url ? (b.url.slice(0, 35) + '…') : 'Embed';
    return b.type || 'Block';
  }

  function makeLangInputGrid(obj, labelsMap, useTextarea, extraStyle) {
    const grid = el('div', { className: 'lang-grid', style: extraStyle || '' });
    ['en', 'si', 'ta'].forEach(function (langKey) {
      const grp = el('div', { className: 'lang-group' }, [
        el('label', {}, labelsMap[langKey])
      ]);
      const ctrl = useTextarea
        ? el('textarea', { style: 'min-height:68px;' }, obj[langKey] || '')
        : el('input', { type: 'text', value: obj[langKey] || '' });
      ctrl.addEventListener('input', function () { obj[langKey] = ctrl.value; });
      grp.appendChild(ctrl);
      grid.appendChild(grp);
    });
    return grid;
  }

  function buildBlockFields(b, idx) {
    const wrap = el('div', {});

    if (b.type === 'heading') {
      const lvlRow = el('div', { style: 'display:flex; gap:12px; align-items:center; margin-bottom:10px;' }, [
        el('label', { style: 'margin:0; white-space:nowrap;' }, 'Heading Level:')
      ]);
      const sel = el('select', { style: 'width:auto; min-width:140px;' }, [
        el('option', { value: '1', selected: b.level === 1 }, 'H1 (Main Section)'),
        el('option', { value: '2', selected: b.level === 2 || !b.level }, 'H2 (Sub Section)'),
        el('option', { value: '3', selected: b.level === 3 }, 'H3 (Topic)'),
        el('option', { value: '4', selected: b.level === 4 }, 'H4 (Sub Topic)')
      ]);
      sel.addEventListener('change', function () { b.level = parseInt(sel.value, 10) || 2; });
      lvlRow.appendChild(sel);
      wrap.appendChild(lvlRow);
      wrap.appendChild(makeLangInputGrid(b.text, {
        en: 'Heading Text (English)', si: 'Heading Text (Sinhala)', ta: 'Heading Text (Tamil)'
      }, false));
      return wrap;
    }

    if (b.type === 'text') {
      wrap.appendChild(el('p', { className: 'muted', style: 'margin:0 0 6px;' }, 'Blank lines create separate paragraphs. Supports **bold text** and [link label](url).'));
      wrap.appendChild(makeLangInputGrid(b.content, {
        en: 'Text Content (English)', si: 'Text Content (Sinhala)', ta: 'Text Content (Tamil)'
      }, true));
      return wrap;
    }

    if (b.type === 'image') {
      const statusBox = el('div', { id: 'b-img-status-' + idx });
      const prevImg = el('img', {
        id: 'b-img-prev-' + idx,
        className: 'thumb',
        alt: 'Block preview',
        src: b.src ? ('../' + String(b.src).replace(/^\.\.\//, '')) : ''
      });
      prevImg.style.display = b.src ? 'block' : 'none';
      prevImg.addEventListener('error', function () { prevImg.style.display = 'none'; });
      prevImg.addEventListener('load', function () { prevImg.style.display = 'block'; });

      const srcInp = el('input', { type: 'text', id: 'b-img-src-' + idx, value: b.src || '' });
      srcInp.addEventListener('input', function () {
        b.src = srcInp.value;
        prevImg.src = srcInp.value ? ('../' + srcInp.value.replace(/^\.\.\//, '')) : '';
      });

      const fileInp = el('input', { type: 'file', accept: 'image/*', style: 'display:none;' });
      fileInp.addEventListener('change', async function () {
        if (!fileInp.files || !fileInp.files[0]) return;
        const ok = await core.confirmDialog({
          title: 'Confirm Photo Permission',
          message: 'I confirm that I have permission to publish this photograph (parental consent verified for students).',
          confirmLabel: 'Upload Photo'
        });
        if (!ok) { fileInp.value = ''; return; }
        core.setStatus(statusBox, 'Compressing & uploading photo…', 'info');
        try {
          const base64 = await core.compressImageFile(fileInp.files[0], 1200);
          const path = 'images/page-' + activePageSlug + '-' + Date.now() + '.jpg';
          await core.ghPutBinaryFile(path, base64, 'Upload image for ' + activePageSlug, null);
          b.src = path;
          srcInp.value = path;
          prevImg.src = '../' + path;
          prevImg.style.display = 'block';
          core.setStatus(statusBox, 'Uploaded successfully.', 'ok');
        } catch (err) {
          core.setStatus(statusBox, 'Upload failed: ' + err.message, 'err');
        }
      });

      wrap.appendChild(el('div', { style: 'margin-bottom:10px;' }, [
        el('label', { style: 'margin-top:0;' }, 'Image Source Path (relative e.g. images/campus-hero.jpg or upload):'),
        el('div', { style: 'display:flex; gap:8px;' }, [
          srcInp,
          el('label', {
            style: 'margin:0; background:#0b2545; color:#fff; padding:8px 14px; border-radius:6px; cursor:pointer; font-size:0.85rem; font-weight:700; white-space:nowrap;'
          }, ['📷 Upload Photo', fileInp])
        ]),
        statusBox,
        el('div', { style: 'margin-top:8px;' }, [prevImg])
      ]));
      wrap.appendChild(makeLangInputGrid(b.alt, {
        en: 'Alt Text (English)', si: 'Alt Text (Sinhala)', ta: 'Alt Text (Tamil)'
      }, false));
      wrap.appendChild(makeLangInputGrid(b.caption, {
        en: 'Caption (English)', si: 'Caption (Sinhala)', ta: 'Caption (Tamil)'
      }, false, 'margin-top:8px;'));
      return wrap;
    }

    if (b.type === 'gallery') {
      const listBox = el('div', { style: 'margin-bottom:8px;' });
      if (!b.images.length) {
        listBox.appendChild(el('div', { className: 'muted', style: 'padding:6px 0;' }, 'No photos in this gallery yet.'));
      }
      b.images.forEach(function (item, gIdx) {
        const srcInp = el('input', { type: 'text', value: item.src || '', placeholder: 'images/hero-1.jpg' });
        srcInp.addEventListener('input', function () { item.src = srcInp.value; });

        const fileInp = el('input', { type: 'file', accept: 'image/*', style: 'display:none;' });
        fileInp.addEventListener('change', async function () {
          if (!fileInp.files || !fileInp.files[0]) return;
          const ok = await core.confirmDialog({
            title: 'Confirm Photo Permission',
            message: 'I confirm that I have permission to publish this photograph (parental consent verified for students).',
            confirmLabel: 'Upload'
          });
          if (!ok) { fileInp.value = ''; return; }
          try {
            const base64 = await core.compressImageFile(fileInp.files[0], 1200);
            const path = 'images/gallery-' + activePageSlug + '-' + Date.now() + '-' + gIdx + '.jpg';
            await core.ghPutBinaryFile(path, base64, 'Upload gallery photo for ' + activePageSlug, null);
            item.src = path;
            renderPageBlocks();
            core.toast('Gallery image uploaded.', 'ok');
          } catch (err) {
            core.toast('Upload failed: ' + err.message, 'err');
          }
        });

        listBox.appendChild(el('div', {
          style: 'background:#fff; border:1px solid #dfe3e8; border-radius:6px; padding:10px; margin-bottom:8px;'
        }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;' }, [
            el('strong', { style: 'font-size:0.85rem; color:#0b2545;' }, 'Photo #' + (gIdx + 1)),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-gallery-del',
              'data-bidx': String(idx),
              'data-gidx': String(gIdx),
              style: 'padding:2px 8px; font-size:0.75rem;'
            }, 'Remove')
          ]),
          el('div', { style: 'display:flex; gap:8px; align-items:center;' }, [
            srcInp,
            el('label', {
              style: 'margin:0; background:#0b2545; color:#fff; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:700; white-space:nowrap;'
            }, ['📷 Upload', fileInp])
          ]),
          makeLangInputGrid(item.caption, {
            en: 'Caption (English)', si: 'Caption (Sinhala)', ta: 'Caption (Tamil)'
          }, false, 'margin-top:6px;')
        ]));
      });
      wrap.appendChild(listBox);
      wrap.appendChild(el('button', {
        type: 'button',
        className: 'secondary',
        'data-action': 'cpages-gallery-add',
        'data-bidx': String(idx),
        style: 'font-size:0.8rem; padding:4px 10px;'
      }, '+ Add Photo to Gallery'));
      return wrap;
    }

    if (b.type === 'cards') {
      wrap.appendChild(el('p', { className: 'muted', style: 'margin:0 0 6px;' }, 'Cards automatically format cleanly across mobile and desktop screens.'));
      const listBox = el('div', {});
      if (!b.items.length) listBox.appendChild(el('div', { className: 'muted' }, 'No cards in this grid yet.'));
      b.items.forEach(function (c, cIdx) {
        const imgInp = el('input', { type: 'text', value: c.image || '', placeholder: 'images/hero-1.jpg' });
        imgInp.addEventListener('input', function () { c.image = imgInp.value; });

        const fileInp = el('input', { type: 'file', accept: 'image/*', style: 'display:none;' });
        fileInp.addEventListener('change', async function () {
          if (!fileInp.files || !fileInp.files[0]) return;
          const ok = await core.confirmDialog({
            title: 'Confirm Photo Permission',
            message: 'Confirm permission to publish this card image.',
            confirmLabel: 'Upload'
          });
          if (!ok) { fileInp.value = ''; return; }
          try {
            const base64 = await core.compressImageFile(fileInp.files[0], 1200);
            const path = 'images/card-' + activePageSlug + '-' + Date.now() + '-' + cIdx + '.jpg';
            await core.ghPutBinaryFile(path, base64, 'Upload card photo for ' + activePageSlug, null);
            c.image = path;
            renderPageBlocks();
          } catch (err) {
            core.toast('Upload failed: ' + err.message, 'err');
          }
        });

        listBox.appendChild(el('div', {
          style: 'background:#fff; border:1px solid #dfe3e8; border-radius:6px; padding:10px; margin-bottom:10px;'
        }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;' }, [
            el('strong', { style: 'font-size:0.85rem; color:#0b2545;' }, 'Card #' + (cIdx + 1)),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-card-del',
              'data-bidx': String(idx),
              'data-cidx': String(cIdx),
              style: 'padding:2px 8px; font-size:0.75rem;'
            }, 'Remove Card')
          ]),
          makeLangInputGrid(c.title, { en: 'Title (EN)', si: 'Title (SI)', ta: 'Title (TA)' }, false),
          makeLangInputGrid(c.subtitle, { en: 'Subtitle (EN)', si: 'Subtitle (SI)', ta: 'Subtitle (TA)' }, false, 'margin-top:6px;'),
          makeLangInputGrid(c.text, { en: 'Description (EN)', si: 'Description (SI)', ta: 'Description (TA)' }, true, 'margin-top:6px;'),
          el('div', { style: 'margin-top:8px;' }, [
            el('label', { style: 'margin-top:0;' }, 'Card Image (optional):'),
            el('div', { style: 'display:flex; gap:8px;' }, [
              imgInp,
              el('label', {
                style: 'margin:0; background:#0b2545; color:#fff; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:700; white-space:nowrap;'
              }, ['📷 Upload', fileInp])
            ])
          ])
        ]));
      });
      wrap.appendChild(listBox);
      wrap.appendChild(el('button', {
        type: 'button',
        className: 'secondary',
        'data-action': 'cpages-card-add',
        'data-bidx': String(idx),
        style: 'font-size:0.8rem; padding:4px 10px;'
      }, '+ Add Card'));
      return wrap;
    }

    if (b.type === 'table') {
      wrap.appendChild(el('p', { className: 'muted', style: 'margin:0 0 6px;' }, 'Tables scroll horizontally inside their container on phone screens.'));
      const colsBox = el('div', { style: 'margin-top:4px;' });
      (b.columns || []).forEach(function (col, colIdx) {
        const iEn = el('input', { type: 'text', value: col.en || '', placeholder: 'Header (EN)' });
        const iSi = el('input', { type: 'text', value: col.si || '', placeholder: 'Header (SI)' });
        const iTa = el('input', { type: 'text', value: col.ta || '', placeholder: 'Header (TA)' });
        iEn.addEventListener('input', function () { col.en = iEn.value; });
        iSi.addEventListener('input', function () { col.si = iSi.value; });
        iTa.addEventListener('input', function () { col.ta = iTa.value; });

        colsBox.appendChild(el('div', {
          style: 'background:#fff; border:1px solid #dfe3e8; border-radius:4px; padding:6px 10px; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:8px;'
        }, [
          el('div', { style: 'display:flex; gap:6px; flex:1;' }, [iEn, iSi, iTa]),
          el('button', {
            type: 'button',
            className: 'danger',
            'data-action': 'cpages-table-col-del',
            'data-bidx': String(idx),
            'data-cidx': String(colIdx),
            style: 'padding:2px 8px; font-size:0.75rem;'
          }, '✕')
        ]));
      });

      const rowsBox = el('div', { style: 'margin-top:4px;' });
      (b.rows || []).forEach(function (rowArr, rowIdx) {
        const grid = el('div', {
          style: 'display:grid; grid-template-columns:repeat(' + Math.max(1, b.columns.length) + ', 1fr); gap:6px;'
        });
        b.columns.forEach(function (col, cIdx) {
          if (!rowArr[cIdx]) rowArr[cIdx] = { en: '', si: '', ta: '' };
          const cell = rowArr[cIdx];
          const cEn = el('input', { type: 'text', value: cell.en || '', placeholder: 'EN', style: 'margin-top:2px; font-size:0.8rem; padding:4px;' });
          const cSi = el('input', { type: 'text', value: cell.si || '', placeholder: 'SI', style: 'margin-top:2px; font-size:0.8rem; padding:4px;' });
          const cTa = el('input', { type: 'text', value: cell.ta || '', placeholder: 'TA', style: 'margin-top:2px; font-size:0.8rem; padding:4px;' });
          cEn.addEventListener('input', function () { cell.en = cEn.value; });
          cSi.addEventListener('input', function () { cell.si = cSi.value; });
          cTa.addEventListener('input', function () { cell.ta = cTa.value; });

          grid.appendChild(el('div', { style: 'border:1px dashed #cbd5e1; border-radius:4px; padding:4px;' }, [
            el('span', { style: 'font-size:0.7rem; color:#64748b; font-weight:700;' }, 'Col ' + (cIdx + 1) + ' (' + (col.en || '') + ')'),
            cEn, cSi, cTa
          ]));
        });

        rowsBox.appendChild(el('div', {
          style: 'background:#fff; border:1px solid #dfe3e8; border-radius:4px; padding:8px 10px; margin-bottom:6px;'
        }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;' }, [
            el('strong', { style: 'font-size:0.8rem; color:#0b2545;' }, 'Row #' + (rowIdx + 1)),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-table-row-del',
              'data-bidx': String(idx),
              'data-ridx': String(rowIdx),
              style: 'padding:2px 8px; font-size:0.75rem;'
            }, 'Delete Row')
          ]),
          grid
        ]));
      });

      wrap.appendChild(el('div', { style: 'margin-bottom:8px;' }, [
        el('strong', { style: 'font-size:0.85rem; color:#0b2545;' }, 'Table Columns:'),
        colsBox,
        el('button', {
          type: 'button',
          className: 'secondary',
          'data-action': 'cpages-table-col-add',
          'data-bidx': String(idx),
          style: 'font-size:0.8rem; padding:4px 10px;'
        }, '+ Add Column')
      ]));
      wrap.appendChild(el('div', { style: 'margin-top:12px;' }, [
        el('strong', { style: 'font-size:0.85rem; color:#0b2545;' }, 'Table Rows:'),
        rowsBox,
        el('button', {
          type: 'button',
          className: 'secondary',
          'data-action': 'cpages-table-row-add',
          'data-bidx': String(idx),
          style: 'font-size:0.8rem; padding:4px 10px;'
        }, '+ Add Row')
      ]));
      return wrap;
    }

    if (b.type === 'links') {
      const listBox = el('div', {});
      if (!b.items.length) listBox.appendChild(el('div', { className: 'muted' }, 'No links in this list yet.'));
      b.items.forEach(function (link, lIdx) {
        const hrefInp = el('input', { type: 'text', value: link.href || '', placeholder: 'downloads/form.pdf or https://...' });
        hrefInp.addEventListener('input', function () { link.href = hrefInp.value; });

        listBox.appendChild(el('div', {
          style: 'background:#fff; border:1px solid #dfe3e8; border-radius:4px; padding:8px 10px; margin-bottom:6px;'
        }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;' }, [
            el('strong', { style: 'font-size:0.8rem; color:#0b2545;' }, 'Link #' + (lIdx + 1)),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-link-del',
              'data-bidx': String(idx),
              'data-lidx': String(lIdx),
              style: 'padding:2px 8px; font-size:0.75rem;'
            }, 'Remove')
          ]),
          makeLangInputGrid(link.label, { en: 'Label (EN)', si: 'Label (SI)', ta: 'Label (TA)' }, false),
          el('div', { style: 'margin-top:6px;' }, [
            el('label', { style: 'margin-top:0;' }, 'Destination URL or PDF Path:'),
            hrefInp
          ])
        ]));
      });
      wrap.appendChild(listBox);
      wrap.appendChild(el('button', {
        type: 'button',
        className: 'secondary',
        'data-action': 'cpages-link-add',
        'data-bidx': String(idx),
        style: 'font-size:0.8rem; padding:4px 10px;'
      }, '+ Add Link / Download'));
      return wrap;
    }

    if (b.type === 'embed') {
      const isOk = !b.url || isEmbedWhitelisted(b.url);
      const warnBox = el('div', {
        id: 'embed-warn-' + idx,
        style: 'display:' + (isOk ? 'none' : 'block') + '; background:#fdecea; border-left:4px solid #c0392b; color:#8e1c12; padding:8px 12px; margin-top:6px; font-size:0.85rem; font-weight:700; border-radius:4px;'
      }, '⚠️ Non-whitelisted URL! Only Facebook plugins (facebook.com/plugins), YouTube embeds (youtube.com/embed), and Google Maps embeds (google.com/maps/embed) are permitted.');

      const urlInp = el('input', { type: 'text', value: b.url || '', placeholder: 'https://www.youtube.com/embed/...' });
      urlInp.addEventListener('input', function () {
        b.url = urlInp.value;
        warnBox.style.display = (!b.url || isEmbedWhitelisted(b.url)) ? 'none' : 'block';
      });

      const hInp = el('input', { type: 'number', style: 'width:120px;', value: String(b.height || 400) });
      hInp.addEventListener('input', function () { b.height = parseInt(hInp.value, 10) || 400; });

      wrap.appendChild(el('div', { style: 'margin-bottom:8px;' }, [
        el('label', { style: 'margin-top:0;' }, 'Embed URL * (whitelist: facebook.com/plugins, youtube.com/embed, google.com/maps/embed)'),
        urlInp,
        warnBox
      ]));
      wrap.appendChild(el('div', { style: 'margin-bottom:8px;' }, [
        el('label', { style: 'margin-top:0;' }, 'Height (px):'),
        hInp
      ]));
      wrap.appendChild(makeLangInputGrid(b.caption, { en: 'Caption (EN)', si: 'Caption (SI)', ta: 'Caption (TA)' }, false));
      return wrap;
    }

    wrap.appendChild(el('pre', {}, JSON.stringify(b, null, 2)));
    return wrap;
  }

  function renderPageBlocks() {
    const container = document.getElementById('cpage-blocks-container');
    const countEl = document.getElementById('cpage-block-count');
    if (!container || !activePageData) return;

    const blocks = activePageData.blocks || [];
    if (countEl) countEl.textContent = blocks.length + ' block' + (blocks.length === 1 ? '' : 's');
    clear(container);

    if (blocks.length === 0) {
      container.appendChild(el('div', { className: 'muted', style: 'padding:16px 0;' }, 'No blocks added yet. Use the buttons below to add content blocks.'));
      return;
    }

    blocks.forEach(function (b, idx) {
      const card = el('div', { className: 'block-item', 'data-bidx': String(idx) }, [
        el('div', { className: 'block-header' }, [
          el('div', { style: 'display:flex; align-items:center; gap:8px;' }, [
            el('span', { className: 'block-type-badge' }, b.type || 'BLOCK'),
            el('span', { style: 'font-size:0.85rem; font-weight:700; color:#0b2545;' }, '#' + (idx + 1) + ' ' + getBlockPreviewTitle(b))
          ]),
          el('div', { className: 'block-actions' }, [
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-block-up',
              'data-bidx': String(idx),
              disabled: idx === 0,
              title: 'Move block up'
            }, '▲ Up'),
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-block-down',
              'data-bidx': String(idx),
              disabled: idx === blocks.length - 1,
              title: 'Move block down'
            }, '▼ Down'),
            el('button', {
              type: 'button',
              className: 'secondary',
              'data-action': 'cpages-block-dup',
              'data-bidx': String(idx),
              title: 'Duplicate block'
            }, '📋 Duplicate'),
            el('button', {
              type: 'button',
              className: 'danger',
              'data-action': 'cpages-block-del',
              'data-bidx': String(idx),
              title: 'Delete block'
            }, '🗑️')
          ])
        ]),
        el('div', { className: 'block-body' }, [buildBlockFields(b, idx)])
      ]);
      container.appendChild(card);
    });
  }

  async function openPageEditor(slug) {
    activePageSlug = slug;
    document.getElementById('cpages-list-card').style.display = 'none';
    document.getElementById('cpages-editor-card').style.display = 'block';
    document.getElementById('cpages-active-title').textContent = 'Loading ' + slug + '…';
    document.getElementById('cpages-active-slug-badge').textContent = 'slug: ' + slug;
    core.setStatus('cpages-editor-status', '', 'info');
    const blocksContainer = document.getElementById('cpage-blocks-container');
    clear(blocksContainer);
    blocksContainer.appendChild(el('div', { className: 'muted' }, 'Loading block contents…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/custom-pages/' + slug + '.json');
        if (!file) throw new Error('Could not find content/custom-pages/' + slug + '.json');
        activePageData = JSON.parse(file.content);
        activePageSha = file.sha;
      } else {
        const res = await fetch('../content/custom-pages/' + encodeURIComponent(slug) + '.json');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        activePageData = await res.json();
        activePageSha = null;
      }
      normalizePageBlocks(activePageData);
      document.getElementById('cpages-active-title').textContent = (activePageData.title && activePageData.title.en) || slug;
      document.getElementById('cpage-title-en').value = (activePageData.title && activePageData.title.en) || '';
      document.getElementById('cpage-title-si').value = (activePageData.title && activePageData.title.si) || '';
      document.getElementById('cpage-title-ta').value = (activePageData.title && activePageData.title.ta) || '';
      document.getElementById('cpage-subtitle-en').value = (activePageData.subtitle && activePageData.subtitle.en) || '';
      document.getElementById('cpage-subtitle-si').value = (activePageData.subtitle && activePageData.subtitle.si) || '';
      document.getElementById('cpage-subtitle-ta').value = (activePageData.subtitle && activePageData.subtitle.ta) || '';
      updateEditorPubButton();
      renderPageBlocks();
    } catch (err) {
      core.setStatus('cpages-editor-status', 'Error opening page: ' + err.message, 'err');
    }
  }

  function syncMetadataFromInputs() {
    if (!activePageData) return;
    activePageData.title = {
      en: (document.getElementById('cpage-title-en').value || '').trim(),
      si: (document.getElementById('cpage-title-si').value || '').trim(),
      ta: (document.getElementById('cpage-title-ta').value || '').trim()
    };
    activePageData.subtitle = {
      en: (document.getElementById('cpage-subtitle-en').value || '').trim(),
      si: (document.getElementById('cpage-subtitle-si').value || '').trim(),
      ta: (document.getElementById('cpage-subtitle-ta').value || '').trim()
    };
  }

  function validateActivePage() {
    syncMetadataFromInputs();
    if (!activePageData.title.en && !activePageData.title.si) {
      throw new Error('Page title cannot be empty.');
    }
    (activePageData.blocks || []).forEach(function (b, i) {
      if (b.type === 'embed' && b.url && !isEmbedWhitelisted(b.url)) {
        throw new Error('Block #' + (i + 1) + ' has an embed URL not on the whitelist: ' + b.url);
      }
    });
    const serialized = JSON.stringify(activePageData, null, 2);
    JSON.parse(serialized);
    return serialized;
  }

  function bindStaticListeners() {
    const newTitleEn = document.getElementById('cpages-new-title-en');
    const newSlug = document.getElementById('cpages-new-slug');
    if (newTitleEn && newSlug) {
      newTitleEn.addEventListener('input', function () {
        if (!newSlug.getAttribute('data-manual')) {
          newSlug.value = newTitleEn.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        }
      });
      newSlug.addEventListener('input', function () {
        newSlug.setAttribute('data-manual', '1');
        const sanitized = newSlug.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (sanitized !== newSlug.value) newSlug.value = sanitized;
      });
    }

    document.querySelectorAll('[data-addblock]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.__ADMIN_DRY_RUN || !activePageData) return;
        const type = btn.getAttribute('data-addblock');
        let newBlock = null;
        if (type === 'heading') newBlock = { type: 'heading', level: 2, text: { en: 'New Heading', si: 'නව මාතෘකාව', ta: 'புதிய தலைப்பு' } };
        else if (type === 'text') newBlock = { type: 'text', content: { en: 'Add your paragraph text here.', si: 'මෙහි ඡේදය ඇතුළත් කරන්න.', ta: 'இங்கே உங்கள் பத்தியை உள்ளிடவும்.' } };
        else if (type === 'image') newBlock = { type: 'image', src: '', alt: { en: '', si: '', ta: '' }, caption: { en: '', si: '', ta: '' } };
        else if (type === 'gallery') newBlock = { type: 'gallery', images: [] };
        else if (type === 'cards') newBlock = { type: 'cards', items: [{ title: { en: 'Card 1', si: 'කාඩ්පත 1', ta: 'அட்டை 1' }, subtitle: { en: '', si: '', ta: '' }, text: { en: '', si: '', ta: '' }, image: '' }] };
        else if (type === 'table') newBlock = { type: 'table', columns: [{ en: 'Column 1', si: 'තීරුව 1', ta: 'நெடுவரிசை 1' }, { en: 'Column 2', si: 'තීරුව 2', ta: 'நெடுவரிசை 2' }], rows: [[{ en: 'Cell 1', si: 'කොටුව 1', ta: 'கட்டம் 1' }, { en: 'Cell 2', si: 'කොටුව 2', ta: 'கட்டம் 2' }]] };
        else if (type === 'links') newBlock = { type: 'links', items: [{ label: { en: 'Download File (PDF)', si: 'ලිපිය බාගත කරන්න', ta: 'பதிவிறக்கம்' }, href: 'downloads/' }] };
        else if (type === 'embed') newBlock = { type: 'embed', url: 'https://www.youtube.com/embed/', height: 400, caption: { en: '', si: '', ta: '' } };
        if (!newBlock) return;
        activePageData.blocks = activePageData.blocks || [];
        activePageData.blocks.push(newBlock);
        renderPageBlocks();
      });
    });
  }

  core.registerActions({
    'cpages-refresh': function (ctx) { return loadCustomPagesTab(ctx); },
    'cpages-new-open': function (ctx) { if (!ctx.dryRun) showNewPageDrawer(true); },
    'cpages-create-cancel': function (ctx) { if (!ctx.dryRun) showNewPageDrawer(false); },
    'cpages-create-confirm': async function (ctx) {
      if (ctx.dryRun) return;
      const titleEn = (document.getElementById('cpages-new-title-en').value || '').trim();
      const titleSi = (document.getElementById('cpages-new-title-si').value || '').trim();
      const titleTa = (document.getElementById('cpages-new-title-ta').value || '').trim();
      let slug = (document.getElementById('cpages-new-slug').value || '').trim().toLowerCase();
      const published = document.getElementById('cpages-new-published').checked;
      const statusEl = document.getElementById('cpages-create-status');

      if (!titleEn) { core.setStatus(statusEl, 'Please enter an English title.', 'err'); return; }
      if (!slug) slug = titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      if (!/^[a-z0-9-]+$/.test(slug)) {
        core.setStatus(statusEl, 'Slug may only contain lowercase letters, digits, and hyphens.', 'err');
        return;
      }
      if (customPagesIndex.some(function (p) { return p.slug === slug; })) {
        core.setStatus(statusEl, 'A custom page with slug "' + slug + '" already exists.', 'err');
        return;
      }
      const ok = await core.confirmDialog({
        title: 'Create Custom Page',
        message: 'Create new custom page "' + titleEn + '" with slug "' + slug + '"?',
        confirmLabel: 'Create Page'
      });
      if (!ok) return;

      core.setStatus(statusEl, 'Creating page on GitHub…', 'info');
      try {
        const newPageObj = {
          slug: slug,
          published: Boolean(published),
          title: { en: titleEn, si: titleSi || titleEn, ta: titleTa || titleEn },
          subtitle: { en: '', si: '', ta: '' },
          blocks: [
            { type: 'heading', level: 2, text: { en: titleEn, si: titleSi || titleEn, ta: titleTa || titleEn } },
            { type: 'text', content: { en: 'Welcome to this custom page.', si: 'මෙම අභිරුචි පිටුව වෙත සාදරයෙන් පිළිගනිමු.', ta: 'இந்த தனிப்பயன் பக்கத்திற்கு வரவேற்கிறோம்.' } }
          ]
        };
        await core.ghPutFile('content/custom-pages/' + slug + '.json', JSON.stringify(newPageObj, null, 2), 'Create custom page ' + slug, null);
        customPagesIndex.push({
          slug: slug,
          title: newPageObj.title,
          description: { en: '', si: '', ta: '' },
          published: Boolean(published),
          updated: new Date().toISOString().slice(0, 10)
        });
        const idxRes = await core.saveJSONFile('content/custom-pages.json', customPagesIndex, 'Add ' + slug + ' to custom-pages index', customPagesIndexSha);
        if (idxRes && idxRes.content) customPagesIndexSha = idxRes.content.sha;
        showNewPageDrawer(false);
        await openPageEditor(slug);
        core.toast('Custom page created.', 'ok');
      } catch (err) {
        core.setStatus(statusEl, 'Failed to create page: ' + err.message, 'err');
      }
    },
    'cpages-edit-page': function (ctx) {
      if (ctx.dryRun) return;
      openPageEditor(ctx.element.getAttribute('data-slug'));
    },
    'cpages-preview-page': function (ctx) {
      if (ctx.dryRun) return;
      const slug = ctx.element.getAttribute('data-slug');
      openExternalLink('../page.html?p=' + encodeURIComponent(slug) + '&preview=1');
    },
    'cpages-toggle-page': async function (ctx) {
      if (ctx.dryRun) return;
      const slug = ctx.element.getAttribute('data-slug');
      const item = customPagesIndex.find(function (p) { return p.slug === slug; });
      if (!item) return;
      const newStatus = !item.published;
      const ok = await core.confirmDialog({
        title: 'Change Publish Status',
        message: 'Set page "' + slug + '" status to ' + (newStatus ? 'PUBLISHED' : 'DRAFT') + '?',
        confirmLabel: newStatus ? 'Publish' : 'Set as Draft'
      });
      if (!ok) return;
      core.setStatus('cpages-status', 'Updating status…', 'info');
      try {
        const pageFile = await core.ghGetFile('content/custom-pages/' + slug + '.json');
        if (pageFile) {
          const pData = JSON.parse(pageFile.content);
          pData.published = newStatus;
          await core.ghPutFile('content/custom-pages/' + slug + '.json', JSON.stringify(pData, null, 2), 'Toggle published for ' + slug, pageFile.sha);
        }
        item.published = newStatus;
        item.updated = new Date().toISOString().slice(0, 10);
        const idxRes = await core.saveJSONFile('content/custom-pages.json', customPagesIndex, 'Update published status for ' + slug, customPagesIndexSha);
        if (idxRes && idxRes.content) customPagesIndexSha = idxRes.content.sha;
        core.setStatus('cpages-status', 'Page "' + slug + '" is now ' + (newStatus ? 'Published' : 'Draft') + '.', 'ok');
        renderCustomPagesList();
      } catch (err) {
        core.setStatus('cpages-status', 'Failed: ' + err.message, 'err');
      }
    },
    'cpages-delete-page': async function (ctx) {
      if (ctx.dryRun) return;
      const slug = ctx.element.getAttribute('data-slug');
      const ok = await core.confirmDialog({
        title: 'Delete Custom Page?',
        message: 'Permanently delete custom page "' + slug + '" from repository?',
        confirmLabel: 'Delete Page',
        danger: true
      });
      if (!ok) return;
      core.setStatus('cpages-status', 'Deleting page…', 'info');
      try {
        const pagePath = 'content/custom-pages/' + slug + '.json';
        const pageFile = await core.ghGetFile(pagePath);
        if (pageFile && pageFile.sha) {
          await core.ghDeleteFile(pagePath, pageFile.sha, 'Delete custom page ' + slug);
        }
        customPagesIndex = customPagesIndex.filter(function (p) { return p.slug !== slug; });
        const idxRes = await core.saveJSONFile('content/custom-pages.json', customPagesIndex, 'Remove ' + slug + ' from index', customPagesIndexSha);
        if (idxRes && idxRes.content) customPagesIndexSha = idxRes.content.sha;
        core.setStatus('cpages-status', 'Page "' + slug + '" deleted.', 'ok');
        renderCustomPagesList();
      } catch (err) {
        core.setStatus('cpages-status', 'Delete failed: ' + err.message, 'err');
      }
    },
    'cpages-back': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('cpages-editor-card').style.display = 'none';
      document.getElementById('cpages-list-card').style.display = 'block';
      loadCustomPagesTab();
    },
    'cpages-editor-pub-toggle': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      activePageData.published = !activePageData.published;
      updateEditorPubButton();
    },
    'cpages-save': async function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const statusEl = document.getElementById('cpages-editor-status');
      core.setStatus(statusEl, '', 'info');
      try {
        const jsonStr = validateActivePage();
        const ok = await core.confirmDialog({
          title: 'Save Custom Page',
          message: 'Save and commit changes to "' + activePageSlug + '"?',
          confirmLabel: 'Save & Commit'
        });
        if (!ok) return;
        core.setStatus(statusEl, 'Saving page to GitHub…', 'info');
        const pagePath = 'content/custom-pages/' + activePageSlug + '.json';
        const res = await core.ghPutFile(pagePath, jsonStr, 'Update custom page ' + activePageSlug, activePageSha);
        if (res && res.content) activePageSha = res.content.sha;

        const indexItem = customPagesIndex.find(function (p) { return p.slug === activePageSlug; });
        if (indexItem) {
          indexItem.title = activePageData.title;
          indexItem.description = activePageData.subtitle;
          indexItem.published = activePageData.published;
          indexItem.updated = new Date().toISOString().slice(0, 10);
        } else {
          customPagesIndex.push({
            slug: activePageSlug,
            title: activePageData.title,
            description: activePageData.subtitle,
            published: activePageData.published,
            updated: new Date().toISOString().slice(0, 10)
          });
        }
        const idxRes = await core.saveJSONFile('content/custom-pages.json', customPagesIndex, 'Update index for ' + activePageSlug, customPagesIndexSha);
        if (idxRes && idxRes.content) customPagesIndexSha = idxRes.content.sha;
        core.setStatus(statusEl, 'Page saved successfully!', 'ok');
        core.toast('Custom page saved.', 'ok');
      } catch (err) {
        core.setStatus(statusEl, 'Save failed: ' + err.message, 'err');
      }
    },
    'cpages-editor-preview': async function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const ok = await core.confirmDialog({
        title: 'Save Draft & Open Preview',
        message: 'Save "' + activePageSlug + '" as draft and open preview?',
        confirmLabel: 'Save Draft & Preview'
      });
      if (!ok) return;
      try {
        activePageData.published = false;
        updateEditorPubButton();
        const jsonStr = validateActivePage();
        const res = await core.ghPutFile('content/custom-pages/' + activePageSlug + '.json', jsonStr, 'Save draft preview for ' + activePageSlug, activePageSha);
        if (res && res.content) activePageSha = res.content.sha;
        try { sessionStorage.setItem('preview_' + activePageSlug, '1'); } catch (_) {}
        core.setStatus('cpages-editor-status', 'Draft saved. Opening preview…', 'ok');
        openExternalLink('../page.html?p=' + encodeURIComponent(activePageSlug) + '&preview=1');
      } catch (err) {
        core.setStatus('cpages-editor-status', 'Preview save failed: ' + err.message, 'err');
      }
    },
    'cpages-block-up': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const i = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      if (i > 0) {
        const tmp = activePageData.blocks[i];
        activePageData.blocks[i] = activePageData.blocks[i - 1];
        activePageData.blocks[i - 1] = tmp;
        renderPageBlocks();
      }
    },
    'cpages-block-down': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const i = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      if (i < activePageData.blocks.length - 1) {
        const tmp = activePageData.blocks[i];
        activePageData.blocks[i] = activePageData.blocks[i + 1];
        activePageData.blocks[i + 1] = tmp;
        renderPageBlocks();
      }
    },
    'cpages-block-dup': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const i = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      activePageData.blocks.splice(i + 1, 0, JSON.parse(JSON.stringify(activePageData.blocks[i])));
      renderPageBlocks();
    },
    'cpages-block-del': async function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const i = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete Content Block?',
        message: 'Delete block #' + (i + 1) + ' (' + activePageData.blocks[i].type + ')?',
        confirmLabel: 'Delete',
        danger: true
      });
      if (!ok) return;
      activePageData.blocks.splice(i, 1);
      renderPageBlocks();
    },
    'cpages-gallery-add': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const b = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      activePageData.blocks[b].images = activePageData.blocks[b].images || [];
      activePageData.blocks[b].images.push({ src: '', alt: { en: '', si: '', ta: '' }, caption: { en: '', si: '', ta: '' } });
      renderPageBlocks();
    },
    'cpages-gallery-del': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const b = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const g = parseInt(ctx.element.getAttribute('data-gidx'), 10);
      activePageData.blocks[b].images.splice(g, 1);
      renderPageBlocks();
    },
    'cpages-card-add': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const b = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      activePageData.blocks[b].items = activePageData.blocks[b].items || [];
      activePageData.blocks[b].items.push({ title: { en: '', si: '', ta: '' }, subtitle: { en: '', si: '', ta: '' }, text: { en: '', si: '', ta: '' }, image: '' });
      renderPageBlocks();
    },
    'cpages-card-del': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const b = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const c = parseInt(ctx.element.getAttribute('data-cidx'), 10);
      activePageData.blocks[b].items.splice(c, 1);
      renderPageBlocks();
    },
    'cpages-table-col-add': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const b = activePageData.blocks[bIdx];
      b.columns = b.columns || [];
      b.rows = b.rows || [];
      const n = b.columns.length + 1;
      b.columns.push({ en: 'Column ' + n, si: 'තීරුව ' + n, ta: 'நெடுவரிசை ' + n });
      b.rows.forEach(function (r) { r.push({ en: '', si: '', ta: '' }); });
      renderPageBlocks();
    },
    'cpages-table-col-del': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const cIdx = parseInt(ctx.element.getAttribute('data-cidx'), 10);
      const b = activePageData.blocks[bIdx];
      b.columns.splice(cIdx, 1);
      b.rows.forEach(function (r) { r.splice(cIdx, 1); });
      renderPageBlocks();
    },
    'cpages-table-row-add': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const b = activePageData.blocks[bIdx];
      b.rows = b.rows || [];
      const count = (b.columns && b.columns.length) || 1;
      b.rows.push(Array.from({ length: count }, function () { return { en: '', si: '', ta: '' }; }));
      renderPageBlocks();
    },
    'cpages-table-row-del': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const rIdx = parseInt(ctx.element.getAttribute('data-ridx'), 10);
      activePageData.blocks[bIdx].rows.splice(rIdx, 1);
      renderPageBlocks();
    },
    'cpages-link-add': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      activePageData.blocks[bIdx].items = activePageData.blocks[bIdx].items || [];
      activePageData.blocks[bIdx].items.push({ label: { en: 'New Link', si: 'නව සබැඳිය', ta: 'புதிய இணைப்பு' }, href: '' });
      renderPageBlocks();
    },
    'cpages-link-del': function (ctx) {
      if (ctx.dryRun || !activePageData) return;
      const bIdx = parseInt(ctx.element.getAttribute('data-bidx'), 10);
      const lIdx = parseInt(ctx.element.getAttribute('data-lidx'), 10);
      activePageData.blocks[bIdx].items.splice(lIdx, 1);
      renderPageBlocks();
    }
  });

  core.registerTab('custom-pages', {
    requiredIds: ['cpages-list', 'cpages-new-btn', 'cpages-refresh', 'cpages-save-btn'],
    onInit: function () { bindStaticListeners(); },
    onOpen: function (ctx) { return loadCustomPagesTab(ctx); }
  });
})();
