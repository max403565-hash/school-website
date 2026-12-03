(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let eventsData = null;
  let eventsSha = null;

  function setField(obj, path, val) {
    if (path.indexOf('.') !== -1) {
      const p = path.split('.');
      obj[p[0]] = obj[p[0]] || {};
      obj[p[0]][p[1]] = val;
    } else {
      obj[path] = val;
    }
  }

  function renderEventsList() {
    const listEl = document.getElementById('events-list');
    if (!listEl) return;
    clear(listEl);

    if (!Array.isArray(eventsData) || eventsData.length === 0) {
      listEl.appendChild(el('div', { className: 'muted', style: 'padding:16px 0;' }, 'No events yet. Click "+ Add event" above to create an upcoming event.'));
      return;
    }

    eventsData.forEach(function (ev, i) {
      const dInp = el('input', { type: 'date', value: ev.date || '' });
      dInp.addEventListener('change', function () { setField(eventsData[i], 'date', dInp.value); });

      const tSi = el('input', { type: 'text', value: (ev.title && ev.title.si) || '', placeholder: 'Sinhala (සිංහල)' });
      const tTa = el('input', { type: 'text', value: (ev.title && ev.title.ta) || '', placeholder: 'Tamil (தமிழ்)' });
      const tEn = el('input', { type: 'text', value: (ev.title && ev.title.en) || '', placeholder: 'English' });
      tSi.addEventListener('change', function () { setField(eventsData[i], 'title.si', tSi.value); });
      tTa.addEventListener('change', function () { setField(eventsData[i], 'title.ta', tTa.value); });
      tEn.addEventListener('change', function () { setField(eventsData[i], 'title.en', tEn.value); });

      const pSi = el('input', { type: 'text', value: (ev.place && ev.place.si) || '', placeholder: 'Sinhala venue' });
      const pTa = el('input', { type: 'text', value: (ev.place && ev.place.ta) || '', placeholder: 'Tamil venue' });
      const pEn = el('input', { type: 'text', value: (ev.place && ev.place.en) || '', placeholder: 'English venue' });
      pSi.addEventListener('change', function () { setField(eventsData[i], 'place.si', pSi.value); });
      pTa.addEventListener('change', function () { setField(eventsData[i], 'place.ta', pTa.value); });
      pEn.addEventListener('change', function () { setField(eventsData[i], 'place.en', pEn.value); });

      const box = el('div', { className: 'item-box' }, [
        el('div', { className: 'row' }, [
          el('div', {}, [el('label', {}, 'Event Date'), dInp])
        ]),
        el('div', { className: 'field-key', style: 'margin-top:10px;' }, 'Event Title (Trilingual)'),
        el('div', { className: 'row' }, [el('div', {}, tSi), el('div', {}, tTa), el('div', {}, tEn)]),
        el('div', { className: 'field-key', style: 'margin-top:10px;' }, 'Location / Venue (Trilingual)'),
        el('div', { className: 'row' }, [el('div', {}, pSi), el('div', {}, pTa), el('div', {}, pEn)]),
        el('div', { style: 'margin-top:10px;' }, [
          el('button', {
            type: 'button',
            className: 'danger',
            'data-action': 'events-del',
            'data-idx': String(i)
          }, 'Delete this event')
        ])
      ]);
      listEl.appendChild(box);
    });
  }

  async function loadEventsTab(ctx) {
    const listEl = document.getElementById('events-list');
    if (!listEl) return;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted' }, 'Loading events calendar…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/events.json');
        eventsData = file ? JSON.parse(file.content) : [];
        eventsSha = file ? file.sha : null;
      } else {
        const res = await fetch('../content/events.json');
        eventsData = res.ok ? await res.json() : [];
        eventsSha = null;
      }
      if (!ctx || !ctx.dryRun) renderEventsList();
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err' }, 'Failed to load events: ' + err.message));
    }
  }

  core.registerActions({
    'events-add': function (ctx) {
      if (ctx && ctx.dryRun) return;
      if (!Array.isArray(eventsData)) eventsData = [];
      eventsData.unshift({
        id: 'evt-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        title: { si: '', ta: '', en: '' },
        place: { si: '', ta: '', en: '' }
      });
      renderEventsList();
    },
    'events-del': async function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const ok = await core.confirmDialog({
        title: 'Delete Event?',
        message: 'Are you sure you want to delete this event?',
        confirmLabel: 'Delete Event',
        danger: true
      });
      if (!ok) return;
      eventsData.splice(idx, 1);
      renderEventsList();
    },
    'events-save': function (ctx) {
      if (ctx && ctx.dryRun) return;
      core.showSafetyConfirmation({
        title: 'දින දර්ශනය සුරැකීම (Save Events Calendar)',
        whatWillHappen: 'Events calendar will be saved to content/events.json.',
        pagesAffected: 'notices.html, index.html',
        howToUndo: 'Revert via Activity or Version History.',
        onConfirm: async function () {
          core.setStatus('events-status', 'Saving events…', 'info');
          try {
            const res = await core.saveJSONFile('content/events.json', eventsData || [], 'Update events via content editor', eventsSha);
            if (res && res.content && res.content.sha) eventsSha = res.content.sha;
            core.setStatus('events-status', 'Saved successfully! Events calendar has been updated.', 'ok');
            core.toast('Events calendar saved.', 'ok');
          } catch (err) {
            core.setStatus('events-status', 'Error: ' + err.message, 'err');
          }
        }
      });
    }
  });

  core.registerTab('events', {
    requiredIds: ['events-add', 'events-list', 'events-save', 'events-status'],
    onOpen: function (ctx) {
      return loadEventsTab(ctx);
    }
  });
})();
