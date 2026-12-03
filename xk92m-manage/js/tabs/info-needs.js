(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let infoNeedsData = null;
  let currentInfoFilter = 'all';
  let currentInfoOwner = 'all';
  let contentCache = {};
  let currentEditingInfo = null;
  let pendingPhotoDataUrl = '';
  let pendingPhotoFile = null;

  function computeItemStatus(item) {
    if (!item.content_check) return 'placeholder';
    const file = item.content_check.file;
    const path = item.content_check.path;
    const data = contentCache[file];
    if (!data) return 'missing';

    if (path === 'rtiOfficer.name.si') {
      const val = data.rtiOfficer && data.rtiOfficer.name && data.rtiOfficer.name.si;
      return (val && val.trim().length > 3 && val.indexOf('Mr.') === -1) ? 'done' : 'placeholder';
    }
    if (path === 'principalSnippet.quote.si') {
      const val = data.principalSnippet && data.principalSnippet.quote && data.principalSnippet.quote.si;
      return (val && val.trim().length > 20) ? 'done' : 'missing';
    }
    if (path === 'principalSnippet.photo') {
      const val = data.principalSnippet && data.principalSnippet.photo;
      return (val && val.indexOf('silhouette') === -1 && val.length > 5) ? 'done' : 'missing';
    }
    if (path === 'historyMilestones') {
      return (Array.isArray(data.historyMilestones) && data.historyMilestones.length >= 2) ? 'done' : 'placeholder';
    }
    if (path === 'streams') {
      return (Array.isArray(data.streams) && data.streams.length >= 3) ? 'done' : 'missing';
    }
    if (path === 'olSubjects') {
      return (Array.isArray(data.olSubjects) && data.olSubjects.length >= 5) ? 'done' : 'missing';
    }
    if (path === 'examAchievements') {
      return (Array.isArray(data.examAchievements) && data.examAchievements.length > 0) ? 'done' : 'placeholder';
    }
    if (path === 'houses') {
      return (Array.isArray(data.houses) && data.houses.length >= 3) ? 'done' : 'missing';
    }
    if (path === 'sportsMeetArticle') {
      return (Array.isArray(data) && data.length > 0) ? 'done' : 'missing';
    }
    if (path === 'sportsPhotos') {
      return (Array.isArray(data) && data.length > 0) ? 'done' : 'missing';
    }
    if (path === 'crestVerified') {
      return (data.crestVerified || data.crestUrl || data.logoUrl) ? 'done' : 'missing';
    }
    if (path === 'facilitiesCount') {
      return (Array.isArray(data) && data.length >= 3) ? 'done' : 'missing';
    }
    if (path === 'admissionsForm.formId' || path === 'googleFormUrl') {
      const s = contentCache['settings.json'] || {};
      const adm = s.admissionsForm || {};
      const formId = String(adm.formId || '').trim();
      if (formId.length >= 15 && adm.entries && adm.entries.studentName) return 'done';
      const legacyUrl = (contentCache['admissions.json'] && contentCache['admissions.json'].googleFormUrl) || data.googleFormUrl || '';
      return (legacyUrl && legacyUrl.indexOf('https://docs.google.com/forms') === 0) ? 'done' : 'missing';
    }
    if (path === 'email') {
      return (data.email && data.email.indexOf('example.com') === -1 && Array.isArray(data.phones) && data.phones.length > 0) ? 'done' : 'missing';
    }
    if (path === 'officeHours.si') {
      return (data.officeHours && data.officeHours.si && data.officeHours.si.length > 5) ? 'done' : 'missing';
    }
    if (path === 'downloadsCount') {
      return (Array.isArray(data) && data.length >= 1) ? 'done' : 'missing';
    }
    if (path === 'committeeMembers') {
      return (Array.isArray(data.committeeMembers) && data.committeeMembers.length >= 2) ? 'done' : 'missing';
    }
    if (path === 'activeProjects') {
      return (Array.isArray(data.activeProjects) && data.activeProjects.length >= 1) ? 'done' : 'placeholder';
    }
    return 'placeholder';
  }

  function renderList() {
    const container = document.getElementById('info-needs-list');
    if (!container || !infoNeedsData) return;
    clear(container);

    const lang = core.getLang();
    const sections = infoNeedsData.sections || [];
    const flaggedIds = core.state.aiFlaggedMissingIds || [];

    let totalItems = 0;
    let doneItems = 0;
    sections.forEach(function (sec) {
      (sec.items || []).forEach(function (item) {
        totalItems++;
        const st = computeItemStatus(item);
        item._computedStatus = st;
        if (st === 'done') doneItems++;
      });
    });

    const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
    const bar = document.getElementById('info-progress-bar');
    const pctEl = document.getElementById('info-progress-pct');
    if (bar) {
      bar.style.width = pct + '%';
      bar.textContent = pct + '%';
    }
    if (pctEl) {
      pctEl.textContent = pct + '% (' + doneItems + ' / ' + totalItems + ' ' + (lang === 'si' ? 'සම්පූර්ණයි' : (lang === 'ta' ? 'முடிந்தது' : 'Complete')) + ')';
    }

    if (flaggedIds.length > 0) {
      container.appendChild(el('div', {
        style: 'background:#fef2f2; border:1px solid #fecaca; border-left:4px solid #ef4444; border-radius:6px; padding:12px 16px; margin-bottom:16px;'
      }, [
        el('strong', { style: 'color:#b91c1c;' }, '🤖 AI Audit Flagged Items (' + flaggedIds.length + '):'),
        el('div', { style: 'font-size:0.85rem; color:#7f1d1d; margin-top:4px;' }, 'Review and complete missing school items below.')
      ]));
    }

    let renderedSections = 0;
    sections.forEach(function (sec) {
      if (currentInfoOwner !== 'all' && sec.owner !== currentInfoOwner) return;
      const itemsToRender = (sec.items || []).filter(function (item) {
        if (currentInfoFilter === 'missing') return item._computedStatus !== 'done';
        if (currentInfoFilter === 'done') return item._computedStatus === 'done';
        return true;
      });
      if (!itemsToRender.length) return;
      renderedSections++;

      const ownerTitle = (sec.owner_name && (sec.owner_name[lang] || sec.owner_name.en || sec.owner_name.si)) || sec.id;
      const itemsGrid = el('div', { style: 'display:grid; gap:12px;' });

      itemsToRender.forEach(function (item) {
        const title = (item.title && (item.title[lang] || item.title.en || item.title.si)) || item.id;
        const desc = (item.description && (item.description[lang] || item.description.en || item.description.si)) || '';
        const ex = (item.example && (item.example[lang] || item.example.en || item.example.si)) || '';
        const status = item._computedStatus;
        const prioClass = item.priority === 'high' ? 'badge-prio-high' : (item.priority === 'medium' ? 'badge-prio-medium' : 'badge-prio-low');
        const prioLabel = String(item.priority || 'medium').toUpperCase();
        const isFlagged = flaggedIds.indexOf(item.id) !== -1;

        const statusBadge = status === 'done'
          ? el('span', { className: 'status-pill complete' }, '✅ ' + (lang === 'si' ? 'සම්පූර්ණයි' : (lang === 'ta' ? 'முடிந்தது' : 'Done')))
          : (status === 'placeholder'
            ? el('span', { className: 'status-pill placeholder' }, '⚠️ ' + (lang === 'si' ? 'ආදර්ශයක් පමණි' : 'Placeholder'))
            : el('span', { className: 'status-pill missing' }, '❌ ' + (lang === 'si' ? 'අඩුපාඩුයි' : 'Missing')));

        const borderCol = status === 'done' ? '#10b981' : (status === 'placeholder' ? '#f59e0b' : '#ef4444');

        itemsGrid.appendChild(el('div', {
          style: 'border:1px solid #e2e8f0; border-left:4px solid ' + borderCol + '; border-radius:6px; padding:12px 14px; background:' + (isFlagged ? '#fff1f2' : '#fafafa') + ';'
        }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;' }, [
            el('div', {}, [
              el('strong', { style: 'color:#0b2545; font-size:0.92rem;' }, title),
              el('div', { style: 'margin-top:4px; display:flex; gap:6px; align-items:center; flex-wrap:wrap;' }, [
                el('span', { className: 'badge-prio ' + prioClass }, prioLabel),
                el('span', { style: 'font-size:0.75rem; background:#f1f5f9; padding:2px 6px; border-radius:4px; color:#475569; font-weight:600;' }, '📁 ' + (item.type || 'text')),
                statusBadge,
                isFlagged ? el('span', { style: 'font-size:0.75rem; background:#fee2e2; color:#b91c1c; padding:2px 6px; border-radius:4px; font-weight:700;' }, '🤖 AI Flagged') : null
              ])
            ]),
            el('button', {
              type: 'button',
              className: status === 'done' ? 'secondary' : '',
              'data-action': 'info-provide-open',
              'data-sec': sec.id,
              'data-item': item.id,
              style: 'font-size:0.8rem; padding:5px 12px; white-space:nowrap;' + (status === 'done' ? '' : ' background:#0b2545; color:#fff;')
            }, status === 'done' ? '✏️ Edit Answer' : ('✍️ ' + (lang === 'si' ? 'තොරතුරු ඇතුළත් කරන්න' : (lang === 'ta' ? 'தகவல் உள்ளிடு' : 'Provide Answer'))))
          ]),
          el('div', { style: 'font-size:0.84rem; color:#475569; margin-top:8px; line-height:1.45;' }, desc),
          el('div', { style: 'margin-top:8px; background:#fff; border:1px solid #e2e8f0; border-radius:4px; padding:8px 10px; font-size:0.82rem; color:#1e293b;' }, [
            el('strong', { style: 'color:#0369a1;' }, '💡 ' + (lang === 'si' ? 'ආදර්ශ පිළිතුර: ' : (lang === 'ta' ? 'உதாரணம்: ' : 'Example: '))),
            ex
          ])
        ]));
      });

      container.appendChild(el('div', { className: 'info-owner-card' }, [
        el('div', { className: 'info-owner-header' }, [
          el('strong', { style: 'color:#0b2545; font-size:0.95rem;' }, '🏢 ' + ownerTitle),
          el('span', { style: 'font-size:0.8rem; background:#0b2545; color:#fff; padding:2px 8px; border-radius:12px; font-weight:700;' }, itemsToRender.length + ' items')
        ]),
        el('div', { style: 'padding:16px;' }, itemsGrid)
      ]));
    });

    if (renderedSections === 0) {
      container.appendChild(el('div', { style: 'padding:32px; text-align:center; color:#64748b; background:#f8fafc; border-radius:8px;' },
        lang === 'si' ? 'තෝරාගත් පෙරහනට අදාළ අයිතම නොමැත.' : 'No items match the selected filter.'));
    }
  }

  async function loadInfoNeeds(ctx) {
    const listEl = document.getElementById('info-needs-list');
    if (listEl && !(ctx && ctx.dryRun)) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'muted' }, 'Loading school information checklist…'));
    }

    if (!infoNeedsData) {
      try {
        const res = await fetch('../content/info-needs.json');
        if (res.ok) infoNeedsData = await res.json();
      } catch (_) {}
    }

    const files = ['settings.json', 'home.json', 'about.json', 'academic.json', 'student-life.json', 'news-items.json', 'gallery-items.json', 'downloads/index.json', 'sds.json', 'admissions.json'];
    await Promise.all(files.map(async function (fn) {
      try {
        const res = await fetch('../content/' + fn);
        if (res.ok) {
          const parsed = await res.json();
          contentCache[fn] = parsed;
          if (fn === 'downloads/index.json') contentCache['downloads.json'] = parsed;
        }
      } catch (_) {
        contentCache[fn] = null;
      }
    }));

    if (!(ctx && ctx.dryRun)) renderList();
  }

  function printCollectionSheet() {
    if (!infoNeedsData) return;
    const printContainer = document.getElementById('info-print-container');
    if (!printContainer) return;
    clear(printContainer);

    const lang = core.getLang();
    const wrap = el('div', { style: 'font-family:sans-serif; color:#000; padding:10px 0;' });

    (infoNeedsData.sections || []).forEach(function (sec) {
      if (currentInfoOwner !== 'all' && sec.owner !== currentInfoOwner) return;
      const ownerName = (sec.owner_name && (sec.owner_name[lang] || sec.owner_name.en || sec.owner_name.si)) || sec.id;
      const itemsGrid = el('div', { style: 'display:grid; gap:16px;' });

      (sec.items || []).forEach(function (item, idx) {
        const tSi = (item.title && item.title.si) || '';
        const tEn = (item.title && item.title.en) || '';
        const desc = (item.description && (item.description[lang] || item.description.si || item.description.en)) || '';
        const ex = (item.example && (item.example[lang] || item.example.si || item.example.en)) || '';

        itemsGrid.appendChild(el('div', { className: 'print-sheet-item' }, [
          el('div', { style: 'display:flex; justify-content:space-between; align-items:center;' }, [
            el('div', { style: 'font-weight:700; font-size:0.95rem;' }, '[   ]  ' + (idx + 1) + '. ' + tSi + ' / ' + tEn),
            el('div', { style: 'font-size:0.75rem; font-weight:700; border:1px solid #000; padding:2px 6px; border-radius:4px;' },
              String(item.priority || 'MEDIUM').toUpperCase() + ' • ' + String(item.type || 'TEXT').toUpperCase())
          ]),
          el('div', { style: 'font-size:0.82rem; color:#334155; margin-top:4px;' }, [
            el('strong', {}, 'අවශ්‍ය තොරතුර: '), desc
          ]),
          el('div', { style: 'font-size:0.8rem; color:#0369a1; margin-top:4px; background:#f8fafc; padding:4px 8px; border-radius:4px;' }, [
            el('strong', {}, 'ආදර්ශය: '), ex
          ]),
          el('div', { style: 'margin-top:12px;' }, [
            el('div', { style: 'font-size:0.75rem; color:#64748b; margin-bottom:4px;' }, 'සටහන් / තොරතුරු මෙහි ලියන්න:'),
            el('div', { className: 'print-line' }),
            el('div', { className: 'print-line' }),
            el('div', { className: 'print-line' })
          ])
        ]));
      });

      wrap.appendChild(el('div', { className: 'owner-print-section' }, [
        el('div', { style: 'border-bottom:2px solid #0b2545; padding-bottom:12px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:flex-end;' }, [
          el('div', {}, [
            el('h2', { style: 'margin:0; font-size:1.3rem; color:#0b2545;' }, 'මො/පැල්වත්ත නවෝද්‍යා ද්විතීයික විද්‍යාලය'),
            el('div', { style: 'font-size:0.95rem; font-weight:700; color:#334155;' }, 'Mo/Pelwatta Navodya Secondary College'),
            el('div', { style: 'font-size:1.05rem; font-weight:700; color:#b45309; margin-top:4px;' }, '📋 Official Information Collection Sheet')
          ]),
          el('div', { style: 'text-align:right; font-size:0.8rem; color:#475569;' }, [
            el('div', {}, 'Department: ' + ownerName),
            el('div', {}, 'Date: ' + new Date().toLocaleDateString())
          ])
        ]),
        itemsGrid,
        el('div', { style: 'margin-top:24px; padding-top:14px; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; font-size:0.82rem;' }, [
          el('div', {}, 'තොරතුරු සපයන ලද නිලධාරියාගේ නම / Name: ________________________'),
          el('div', {}, 'අත්සන / Signature: ________________________')
        ])
      ]));
    });

    printContainer.appendChild(wrap);
    window.print();
  }

  function downloadInfoCsv() {
    if (!infoNeedsData) return;
    const rows = [
      ['Section ID', 'Department Owner', 'Item ID', 'Priority', 'Status', 'Field Type', 'Title (EN)', 'Title (SI)', 'Title (TA)', 'Description (EN)', 'Example (EN)']
    ];
    (infoNeedsData.sections || []).forEach(function (sec) {
      (sec.items || []).forEach(function (item) {
        rows.push([
          sec.id,
          (sec.owner_name && sec.owner_name.en) || sec.owner,
          item.id,
          item.priority,
          item._computedStatus || 'missing',
          item.type,
          (item.title && item.title.en) || '',
          (item.title && item.title.si) || '',
          (item.title && item.title.ta) || '',
          (item.description && item.description.en) || '',
          (item.example && item.example.en) || ''
        ]);
      });
    });

    const csvContent = '\uFEFF' + rows.map(function (row) {
      return row.map(function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pelwatta-school-information-needed-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    core.toast('Information Needs CSV downloaded.', 'ok');
  }

  function openInfoAnswerModal(secId, itemId) {
    if (!infoNeedsData) return;
    const sec = (infoNeedsData.sections || []).find(function (s) { return s.id === secId; });
    const item = sec && (sec.items || []).find(function (i) { return i.id === itemId; });
    if (!item) return;

    currentEditingInfo = { sec: sec, item: item };
    pendingPhotoDataUrl = '';
    pendingPhotoFile = null;
    const lang = core.getLang();

    const modal = document.getElementById('info-answer-modal');
    const titleEl = document.getElementById('info-modal-title');
    const descEl = document.getElementById('info-modal-desc');
    const exEl = document.getElementById('info-modal-example');
    const inputArea = document.getElementById('info-modal-input-area');

    if (titleEl) titleEl.textContent = (item.title && (item.title[lang] || item.title.en || item.title.si)) || item.id;
    if (descEl) descEl.textContent = (item.description && (item.description[lang] || item.description.en || item.description.si)) || '';
    if (exEl) exEl.textContent = (item.example && (item.example[lang] || item.example.en || item.example.si)) || '';

    if (inputArea) {
      clear(inputArea);
      if (item.type === 'photo') {
        const fileInp = el('input', { type: 'file', id: 'info-modal-photo-file', accept: 'image/*', style: 'width:100%;' });
        const prevWrap = el('div', { id: 'info-modal-photo-prev', style: 'margin-top:8px; display:none;' });
        const prevImg = el('img', { id: 'info-modal-prev-img', alt: 'Preview', style: 'max-height:160px; border-radius:4px; border:1px solid #cbd5e1;' });
        prevWrap.appendChild(prevImg);

        fileInp.addEventListener('change', function () {
          if (fileInp.files && fileInp.files[0]) {
            pendingPhotoFile = fileInp.files[0];
            const reader = new FileReader();
            reader.onload = function (ev) {
              pendingPhotoDataUrl = ev.target.result;
              prevImg.src = pendingPhotoDataUrl;
              prevWrap.style.display = 'block';
            };
            reader.readAsDataURL(fileInp.files[0]);
          }
        });

        inputArea.appendChild(el('div', { style: 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:12px;' }, [
          el('div', { style: 'font-size:0.82rem; color:#475569; margin-bottom:6px;' }, 'Recommended: 1200x800 px (auto-resized to max 1200px via Canvas).'),
          fileInp,
          el('div', { className: 'photo-consent-box', style: 'margin-top:10px;' }, [
            el('label', { style: 'display:flex; align-items:center; gap:8px; cursor:pointer;' }, [
              el('input', { type: 'checkbox', id: 'info-modal-consent-cb' }),
              el('span', { style: 'font-size:0.82rem; color:#1e293b;' }, '✅ මට මෙම ඡායාරූපය පළ කිරීමට අවසර ඇත (දෙමාපිය අවසරය ඇත) / I have permission to publish this photo')
            ])
          ]),
          prevWrap
        ]));
      } else {
        inputArea.appendChild(el('div', { style: 'display:grid; gap:10px;' }, [
          el('div', {}, [
            el('label', { style: 'font-weight:700; font-size:0.85rem;' }, 'සිංහල අන්තර්ගතය (Sinhala):'),
            el('textarea', { id: 'info-modal-val-si', rows: '3', style: 'width:100%; font-size:0.85rem; box-sizing:border-box;' })
          ]),
          el('div', {}, [
            el('label', { style: 'font-weight:700; font-size:0.85rem;' }, 'தமிழ் உள்ளடக்கம் (Tamil):'),
            el('textarea', { id: 'info-modal-val-ta', rows: '2', style: 'width:100%; font-size:0.85rem; box-sizing:border-box;' })
          ]),
          el('div', {}, [
            el('label', { style: 'font-weight:700; font-size:0.85rem;' }, 'English Content:'),
            el('textarea', { id: 'info-modal-val-en', rows: '2', style: 'width:100%; font-size:0.85rem; box-sizing:border-box;' })
          ])
        ]));
      }
    }

    if (modal) modal.style.display = 'flex';
  }

  async function saveInfoAnswer() {
    if (!currentEditingInfo) return;
    const item = currentEditingInfo.item;
    let answerData = null;

    if (item.type === 'photo') {
      const consentCb = document.getElementById('info-modal-consent-cb');
      if (!pendingPhotoFile) {
        core.toast('Please choose an image file first.', 'err');
        return;
      }
      if (!consentCb || !consentCb.checked) {
        core.toast('Please verify parental/publication consent before saving.', 'err');
        return;
      }
      try {
        const b64 = await core.compressImageFile(pendingPhotoFile, 1200);
        answerData = { photoBase64: b64, filename: 'images/' + item.id + '-' + Date.now() + '.jpg' };
      } catch (err) {
        core.toast('Image processing failed: ' + err.message, 'err');
        return;
      }
    } else {
      const si = (document.getElementById('info-modal-val-si').value || '').trim();
      const ta = (document.getElementById('info-modal-val-ta').value || '').trim();
      const en = (document.getElementById('info-modal-val-en').value || '').trim();
      if (!si && !en) {
        core.toast('Please provide at least Sinhala or English content.', 'err');
        return;
      }
      answerData = { si: si || en, ta: ta || en || si, en: en || si };
    }

    const targetFile = (item.content_check && item.content_check.file) || 'settings.json';
    core.showSafetyConfirmation({
      title: 'Update School Information',
      whatWillHappen: 'Update "' + ((item.title && item.title.en) || item.id) + '" in content/' + targetFile + (answerData.filename ? (' and upload ' + answerData.filename) : '') + '.',
      pagesAffected: 'content/' + targetFile,
      howToUndo: 'Use Activity & Undo tab.',
      onConfirm: async function () {
        document.getElementById('info-answer-modal').style.display = 'none';
        try {
          if (answerData.photoBase64 && answerData.filename) {
            await core.ghPutBinaryFile(answerData.filename, answerData.photoBase64, 'Upload info-needs photo: ' + item.id);
          }

          if (targetFile === 'settings.json' && contentCache['settings.json']) {
            if (item.id === 'principal_name_and_title') {
              contentCache['settings.json'].rtiOfficer = contentCache['settings.json'].rtiOfficer || {};
              contentCache['settings.json'].rtiOfficer.name = answerData;
            } else if (item.id === 'school_crest_vector') {
              contentCache['settings.json'].crestVerified = true;
              if (answerData.filename) contentCache['settings.json'].crestUrl = answerData.filename;
            } else if (item.id === 'admissions_google_form') {
              contentCache['settings.json'].admissionsForm = contentCache['settings.json'].admissionsForm || {};
              contentCache['settings.json'].admissionsForm.formId = answerData.en || answerData.si;
            }
          } else if (targetFile === 'home.json' && contentCache['home.json']) {
            contentCache['home.json'].principalSnippet = contentCache['home.json'].principalSnippet || {};
            if (item.id === 'principal_message') {
              contentCache['home.json'].principalSnippet.quote = answerData;
            } else if (item.id === 'principal_photo' && answerData.filename) {
              contentCache['home.json'].principalSnippet.photo = answerData.filename;
            }
          } else if (targetFile === 'gallery-items.json' && answerData.filename) {
            const gList = Array.isArray(contentCache['gallery-items.json']) ? contentCache['gallery-items.json'] : [];
            gList.unshift({
              image: answerData.filename,
              category: 'school',
              caption: item.title || { si: item.id, ta: item.id, en: item.id }
            });
            contentCache['gallery-items.json'] = gList;
          }

          if (contentCache[targetFile]) {
            await core.saveJSONFile('content/' + targetFile, contentCache[targetFile], 'Update school info: ' + item.id);
          }
          item._computedStatus = 'done';
          if (Array.isArray(core.state.aiFlaggedMissingIds)) {
            core.state.aiFlaggedMissingIds = core.state.aiFlaggedMissingIds.filter(function (id) { return id !== item.id; });
          }
          renderList();
          if (window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) window.AdminTabs.dashboard.onOpen();
          core.toast('Information saved successfully!', 'ok');
        } catch (err) {
          core.toast('Save failed: ' + err.message, 'err');
        }
      }
    });
  }

  core.registerActions({
    'info-print': function (ctx) {
      if (ctx.dryRun) return;
      printCollectionSheet();
    },
    'info-csv': function (ctx) {
      if (ctx.dryRun) return;
      downloadInfoCsv();
    },
    'info-refresh': function (ctx) {
      return loadInfoNeeds(ctx);
    },
    'info-filter': function (ctx) {
      if (ctx.dryRun) return;
      document.querySelectorAll('.info-filter-btn').forEach(function (b) {
        b.classList.remove('active');
        b.classList.add('secondary');
      });
      ctx.element.classList.add('active');
      ctx.element.classList.remove('secondary');
      currentInfoFilter = ctx.element.getAttribute('data-filter') || 'all';
      renderList();
    },
    'info-provide-open': function (ctx) {
      if (ctx.dryRun) return;
      openInfoAnswerModal(ctx.element.getAttribute('data-sec'), ctx.element.getAttribute('data-item'));
    },
    'info-modal-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('info-answer-modal').style.display = 'none';
    },
    'info-modal-save': function (ctx) {
      if (ctx.dryRun) return;
      return saveInfoAnswer();
    }
  });

  core.registerTab('info-needs', {
    requiredIds: [
      'info-needs-title', 'btn-print-info-sheet', 'btn-download-info-csv',
      'btn-refresh-info-needs', 'info-progress-bar', 'info-progress-pct',
      'info-owner-select', 'info-needs-list'
    ],
    onInit: function () {
      const sel = document.getElementById('info-owner-select');
      if (sel) {
        sel.addEventListener('change', function () {
          currentInfoOwner = sel.value;
          renderList();
        });
      }
    },
    onOpen: function (ctx) {
      return loadInfoNeeds(ctx);
    },
    onLangChange: function () {
      renderList();
    }
  });
})();
