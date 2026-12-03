(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  const APPS_STORAGE_KEY = 'pelwatta_apps_csv_url';
  let applicationsData = null;
  let currentSortCol = null;
  let sortAsc = false;

  function parseCSV(text) {
    const lines = [];
    let row = [''];
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (ch === '"') {
        if (inQuotes && next === '"') {
          row[row.length - 1] += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        row.push('');
      } else if ((ch === '\r' || ch === '\n') && !inQuotes) {
        if (ch === '\r' && next === '\n') i++;
        lines.push(row);
        row = [''];
      } else {
        row[row.length - 1] += ch;
      }
    }
    if (row.length > 1 || row[0] !== '') lines.push(row);
    return lines;
  }

  function renderApplicationsTable(headers, rows) {
    const container = document.getElementById('apps-container');
    if (!container) return;
    clear(container);

    const trHead = el('tr', { style: 'background:#0b2545; color:#fff;' }, [
      el('th', { style: 'padding:10px 12px; text-align:left; border-bottom:1px solid #dfe3e8; width:40px;' }, '#')
    ]);
    headers.forEach(function (h, idx) {
      const arrow = currentSortCol === idx ? (sortAsc ? ' ▲' : ' ▼') : ' ⬍';
      const sortBtn = el('button', {
        type: 'button',
        'data-action': 'apps-sort',
        'data-col': String(idx),
        title: 'Click to sort',
        style: 'background:transparent; color:#fff; padding:0; margin:0; font-weight:700; font-size:0.85rem; text-align:left;'
      }, h + arrow);
      trHead.appendChild(el('th', { style: 'padding:10px 12px; text-align:left; border-bottom:1px solid #dfe3e8;' }, [sortBtn]));
    });

    const tbody = el('tbody', {});
    rows.forEach(function (row, rIdx) {
      const tr = el('tr', { style: 'background:' + (rIdx % 2 === 0 ? '#fff' : '#f8fafc') + '; border-bottom:1px solid #eee;' }, [
        el('td', { style: 'padding:8px 12px; font-weight:bold; color:#64748b;' }, String(rIdx + 1))
      ]);
      headers.forEach(function (_, cIdx) {
        tr.appendChild(el('td', { style: 'padding:8px 12px; color:#1e293b;' }, row[cIdx] || ''));
      });
      tbody.appendChild(tr);
    });

    container.appendChild(el('table', {
      style: 'width:100%; border-collapse:collapse; font-size:0.85rem; background:#fff; border:1px solid #dfe3e8; border-radius:6px; overflow:hidden;'
    }, [
      el('thead', {}, [trHead]),
      tbody
    ]));
  }

  async function fetchAndRenderApplications(csvUrl) {
    const container = document.getElementById('apps-container');
    const statusEl = document.getElementById('apps-status');
    if (!container) return;
    clear(container);
    container.appendChild(el('p', { className: 'muted' }, 'Fetching latest applications from Google Sheet…'));
    core.setStatus(statusEl, '', 'info');

    try {
      const fetchUrl = csvUrl + (csvUrl.indexOf('?') !== -1 ? '&' : '?') + '_t=' + Date.now();
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
      const text = await res.text();
      const rows = parseCSV(text);
      if (!rows || rows.length < 1) {
        clear(container);
        container.appendChild(el('p', { className: 'muted' }, 'The sheet appears to be empty.'));
        return;
      }
      const headers = rows[0];
      const dataRows = rows.slice(1).filter(function (r) {
        return r.some(function (cell) { return cell.trim().length > 0; });
      });
      if (dataRows.length === 0) {
        clear(container);
        container.appendChild(el('p', { className: 'muted' }, 'No submitted applications found in this sheet yet.'));
        return;
      }
      applicationsData = { headers: headers, rows: dataRows };
      renderApplicationsTable(headers, dataRows);
      core.setStatus(statusEl, 'Loaded ' + dataRows.length + ' application(s) at ' + new Date().toLocaleTimeString() + '.', 'ok');
    } catch (err) {
      clear(container);
      container.appendChild(el('p', { className: 'muted' }, 'Failed to load data. Check your Google Sheet published CSV URL.'));
      core.setStatus(statusEl, 'Error loading CSV: ' + err.message, 'err');
    }
  }

  function loadSavedAppsConfig(ctx) {
    const savedUrl = localStorage.getItem(APPS_STORAGE_KEY) || '';
    const inputEl = document.getElementById('apps-csv-url');
    if (inputEl && !inputEl.value) inputEl.value = savedUrl;
    if (savedUrl && (!ctx || !ctx.dryRun)) {
      fetchAndRenderApplications(savedUrl);
    }
  }

  core.registerActions({
    'apps-save-url': function (ctx) {
      if (ctx.dryRun) return;
      const url = (document.getElementById('apps-csv-url').value || '').trim();
      localStorage.setItem(APPS_STORAGE_KEY, url);
      core.setStatus('apps-status', 'Google Sheet CSV link saved.', 'ok');
      if (url) fetchAndRenderApplications(url);
    },
    'apps-refresh': function (ctx) {
      if (ctx.dryRun) return;
      const url = (document.getElementById('apps-csv-url').value || '').trim() || localStorage.getItem(APPS_STORAGE_KEY);
      if (!url) {
        core.setStatus('apps-status', 'Please enter and save your Google Sheet CSV URL first.', 'err');
        return;
      }
      fetchAndRenderApplications(url);
    },
    'apps-sort': function (ctx) {
      if (ctx.dryRun || !applicationsData || !applicationsData.rows) return;
      const colIndex = parseInt(ctx.element.getAttribute('data-col'), 10);
      if (currentSortCol === colIndex) sortAsc = !sortAsc;
      else { currentSortCol = colIndex; sortAsc = true; }
      applicationsData.rows.sort(function (a, b) {
        const valA = (a[colIndex] || '').trim();
        const valB = (b[colIndex] || '').trim();
        return sortAsc
          ? valA.localeCompare(valB, undefined, { numeric: true })
          : valB.localeCompare(valA, undefined, { numeric: true });
      });
      renderApplicationsTable(applicationsData.headers, applicationsData.rows);
    }
  });

  core.registerTab('applications', {
    requiredIds: ['apps-csv-url', 'apps-save-url', 'apps-refresh', 'apps-status', 'apps-container'],
    onInit: function () {
      const savedUrl = localStorage.getItem(APPS_STORAGE_KEY) || '';
      const inp = document.getElementById('apps-csv-url');
      if (inp && savedUrl) inp.value = savedUrl;
    },
    onOpen: function (ctx) {
      if (!applicationsData) loadSavedAppsConfig(ctx);
    }
  });
})();
