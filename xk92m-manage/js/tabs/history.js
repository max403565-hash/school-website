(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  async function loadHistory(ctx) {
    const sel = document.getElementById('history-select');
    const listEl = document.getElementById('history-list');
    if (!sel || !listEl || (ctx && ctx.dryRun)) return;

    const path = sel.value;
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted', style: 'margin-top:8px;' }, 'Loading file commit history…'));
    core.setStatus('history-status', '', 'info');

    try {
      if (!core.ghConfig().token) {
        clear(listEl);
        listEl.appendChild(el('div', { className: 'muted', style: 'margin-top:8px;' }, 'Connect to GitHub to inspect per-file commit history.'));
        return;
      }

      const commits = await core.ghListCommits(path);
      clear(listEl);
      if (!commits || !commits.length) {
        listEl.appendChild(el('p', { className: 'muted' }, 'No history found for this file yet.'));
        return;
      }

      commits.forEach(function (c) {
        listEl.appendChild(el('div', { className: 'item-box' }, [
          el('div', { style: 'font-weight:700; color:#0b2545;' }, (c.commit && c.commit.message) || 'Commit'),
          el('div', { className: 'muted', style: 'margin:4px 0 8px;' },
            new Date(c.commit.author.date).toLocaleString() + ' — ' + c.sha.slice(0, 7)),
          el('button', {
            type: 'button',
            className: 'secondary',
            'data-action': 'history-restore',
            'data-path': path,
            'data-sha': c.sha
          }, 'Restore this version')
        ]));
      });
    } catch (err) {
      clear(listEl);
      core.setStatus('history-status', 'Failed to load history: ' + err.message, 'err');
    }
  }

  core.registerActions({
    'history-load': function (ctx) {
      if (ctx.dryRun) return;
      return loadHistory(ctx);
    },
    'history-restore': async function (ctx) {
      if (ctx.dryRun) return;
      const path = ctx.element.getAttribute('data-path');
      const commitSha = ctx.element.getAttribute('data-sha');
      if (!path || !commitSha) return;
      if (core.isProtectedPath(path)) {
        core.toast('Protected path cannot be restored here.', 'err');
        return;
      }

      const ok = await core.confirmDialog({
        title: 'Restore Previous Version?',
        message: 'Overwrite current "' + path + '" with version ' + commitSha.slice(0, 7) + ' as a new reversible commit?',
        confirmLabel: 'Restore Version'
      });
      if (!ok) return;

      core.setStatus('history-status', 'Restoring version ' + commitSha.slice(0, 7) + '…', 'info');
      try {
        const oldContent = await core.ghGetFileAtRef(path, commitSha);
        const current = await core.ghGetFile(path);
        await core.ghPutFile(path, oldContent, 'Restore ' + path + ' to ' + commitSha.slice(0, 7), current ? current.sha : null);
        core.setStatus('history-status', 'Restored "' + path + '"! Refresh the relevant tab to see it.', 'ok');
        core.toast('File restored to ' + commitSha.slice(0, 7), 'ok');
      } catch (err) {
        core.setStatus('history-status', 'Restore failed: ' + err.message, 'err');
      }
    }
  });

  core.registerTab('history', {
    requiredIds: ['history-select', 'history-load', 'history-list', 'history-status', 'history-backup-refresh', 'history-backups-container'],
    onOpen: function (ctx) {
      if (window.AdminShared && typeof window.AdminShared.loadBackupsList === 'function') {
        window.AdminShared.loadBackupsList(ctx);
      }
    }
  });
})();
