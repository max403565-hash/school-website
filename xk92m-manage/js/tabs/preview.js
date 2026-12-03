/* Live Preview Tab Module */
(function () {
  'use strict';
  const core = window.AdminCore;
  if (!core) return;

  function initPreviewTab() {
    const select = document.getElementById('preview-page-select');
    const frame = document.getElementById('preview-frame');
    if (select && frame) {
      select.addEventListener('change', function () {
        frame.src = select.value;
      });
    }
  }

  core.registerActions({
    'preview-reload': function (ctx) {
      if (ctx.dryRun) return;
      const select = document.getElementById('preview-page-select');
      const frame = document.getElementById('preview-frame');
      if (frame && select) {
        frame.src = select.value;
      }
    },
    'preview-newtab': function (ctx) {
      if (ctx.dryRun) return;
      const select = document.getElementById('preview-page-select');
      const targetUrl = (select && select.value) || '../index.html';
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    'preview-width': function (ctx) {
      if (ctx.dryRun) return;
      const btn = ctx.element;
      const frame = document.getElementById('preview-frame');
      if (!btn || !frame) return;
      const width = btn.getAttribute('data-width') || '100%';
      document.querySelectorAll('.preview-device-btn').forEach(function (b) {
        b.classList.add('secondary');
        b.style.background = '';
        b.style.color = '';
      });
      btn.classList.remove('secondary');
      btn.style.background = '#0b2545';
      btn.style.color = '#fff';
      frame.style.width = width;
    }
  });

  core.registerTab('preview', {
    requiredIds: ['preview-page-select', 'preview-reload-btn', 'preview-newtab-btn', 'preview-frame'],
    onInit: initPreviewTab,
    onOpen: function () {}
  });
})();
