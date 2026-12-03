(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let pagesCurrentPath = null;
  let pagesCurrentSha = null;
  let pagesCurrentData = null;

  function buildFieldsRecursive(obj, prefix, out) {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(function (key) {
      const val = obj[key];
      const path = prefix ? (prefix + '.' + key) : key;
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        buildFieldsRecursive(val, path, out);
      } else if (Array.isArray(val)) {
        val.forEach(function (item, idx) {
          if (item && typeof item === 'object') {
            buildFieldsRecursive(item, path + '[' + idx + ']', out);
          } else {
            out.push(path + '[' + idx + ']');
          }
        });
      } else {
        out.push(path);
      }
    });
  }

  function getByPath(obj, path) {
    const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
    return parts.reduce(function (o, k) { return o == null ? null : o[k]; }, obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null) return;
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  async function loadPagesTab(path, opts) {
    const sel = document.getElementById('pages-select');
    const formEl = document.getElementById('pages-form');
    if (!formEl) return;
    const targetPath = path || (sel && sel.value) || 'content/common.json';
    pagesCurrentPath = targetPath;
    clear(formEl);
    formEl.appendChild(el('div', { className: 'muted' }, 'Loading ' + targetPath + '…'));

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile(targetPath);
        if (!file) throw new Error('File not found: ' + targetPath);
        pagesCurrentData = JSON.parse(file.content);
        pagesCurrentSha = file.sha;
      } else {
        const res = await fetch('../' + targetPath);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        pagesCurrentData = await res.json();
        pagesCurrentSha = null;
      }

      if (opts && opts.dryRun) return;

      clear(formEl);
      const fields = [];
      buildFieldsRecursive(pagesCurrentData, '', fields);
      if (fields.length === 0) {
        formEl.appendChild(el('div', { className: 'muted' }, 'No editable text fields found in this JSON file.'));
        return;
      }

      fields.forEach(function (f) {
        const v = getByPath(pagesCurrentData, f);
        const strVal = (v == null) ? '' : String(v);
        const isLong = strVal.length > 60;
        formEl.appendChild(el('div', { className: 'field-key' }, f));
        const ctrl = isLong
          ? el('textarea', { 'data-path': f }, strVal)
          : el('input', { type: 'text', value: strVal, 'data-path': f });
        ctrl.addEventListener('input', function () {
          setByPath(pagesCurrentData, f, ctrl.value);
        });
        formEl.appendChild(ctrl);
      });
    } catch (err) {
      clear(formEl);
      formEl.appendChild(el('div', { className: 'status err' }, 'Failed to load page text: ' + err.message));
    }
  }

  core.registerActions({
    'pages-save': async function (ctx) {
      if (ctx.dryRun) return;
      if (!pagesCurrentPath || !pagesCurrentData) {
        core.setStatus('pages-status', 'Load a page file first.', 'err');
        return;
      }
      const ok = await core.confirmDialog({
        title: 'Publish Page Text?',
        message: 'Publish these text changes to "' + pagesCurrentPath + '" on the live website?',
        confirmLabel: 'Publish'
      });
      if (!ok) return;
      core.setStatus('pages-status', 'Saving changes…', 'info');
      try {
        const res = await core.saveJSONFile(pagesCurrentPath, pagesCurrentData, 'Update page text via content editor', pagesCurrentSha);
        if (res && res.content && res.content.sha) {
          pagesCurrentSha = res.content.sha;
        }
        core.setStatus('pages-status', 'Saved successfully.', 'ok');
        core.toast('Page text published.', 'ok');
      } catch (err) {
        core.setStatus('pages-status', err.message, 'err');
      }
    }
  });

  core.registerTab('pages', {
    requiredIds: ['pages-select', 'pages-form', 'pages-save', 'pages-status'],
    onInit: function () {
      const sel = document.getElementById('pages-select');
      if (sel) {
        sel.addEventListener('change', function () {
          loadPagesTab(sel.value);
        });
      }
    },
    onOpen: function (ctx) {
      const sel = document.getElementById('pages-select');
      return loadPagesTab(sel ? sel.value : 'content/common.json', ctx);
    }
  });
})();
