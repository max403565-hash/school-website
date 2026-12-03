/* Activity & Safe Undo Tab Module */
(function () {
  'use strict';
  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let cachedCommits = [];

  async function loadActivityTab(ctx) {
    const o = ctx || {};
    if (o.dryRun) return;

    const listEl = document.getElementById('act-commits-list');
    if (!listEl) return;
    const lang = core.getLang();
    clear(listEl);
    listEl.appendChild(el('div', { className: 'muted', textContent: lang === 'si' ? 'මෑත ක්‍රියාකාරකම් පූරණය වෙමින්…' : (lang === 'ta' ? 'சமீபத்திய செயல்பாடுகள் ஏற்றப்படுகின்றன…' : 'Loading recent commits…') }));

    try {
      const cfg = core.ghConfig();
      let commits = [];
      let isDemo = false;

      if (cfg.owner && cfg.repo && cfg.token) {
        try {
          commits = await core.ghListCommits(12);
        } catch (err) {
          clear(listEl);
          listEl.appendChild(el('div', { className: 'status err', textContent: 'GitHub commit history error: ' + err.message }));
          return;
        }
      }

      if (!commits || commits.length === 0) {
        isDemo = true;
        commits = [
          {
            sha: 'offline-sample-1',
            commit: {
              author: { name: 'Offline Preview', date: new Date().toISOString() },
              message: 'Connect GitHub in Setup to view live repository commits and perform safe Undo.'
            }
          }
        ];
      }

      cachedCommits = commits;
      clear(listEl);

      if (isDemo) {
        listEl.appendChild(el('div', {
          className: 'status info',
          style: { marginBottom: '12px' },
          textContent: lang === 'si'
            ? 'නොබැඳි (Offline) ආකාරය: සැබෑ GitHub commits බැලීමට සහ Undo කිරීමට පළමුව සම්බන්ධ වන්න.'
            : (lang === 'ta' ? 'ஆஃப்லைன் நிலை: நேரடி மாற்றங்களைப் பார்க்க முதலில் இணைக்கவும்.' : 'Offline mode: Connect GitHub repository credentials to view live commits and perform safe Undo.')
        }));
      }

      commits.forEach(function (c, idx) {
        const sha = String(c.sha || '');
        const shaShort = sha.substring(0, 7);
        const author = (c.commit && c.commit.author && c.commit.author.name) || 'Admin';
        const dateVal = c.commit && c.commit.author && c.commit.author.date;
        const dateStr = dateVal ? new Date(dateVal).toLocaleString() : '';
        const msg = (c.commit && c.commit.message) || '';

        const undoBtn = el('button', {
          type: 'button',
          className: 'secondary',
          dataset: { action: 'act-undo', sha: sha },
          style: { fontSize: '0.82rem', padding: '6px 12px' },
          textContent: '↺ ' + (lang === 'si' ? 'පෙර තත්ත්වයට ගන්න (Undo)' : (lang === 'ta' ? 'மீட்டமைக்கவும் (Undo)' : 'Undo to Before Commit'))
        });
        if (isDemo || idx === commits.length - 1) {
          if (isDemo) {
            undoBtn.disabled = true;
            undoBtn.title = 'Connect to GitHub first';
          }
        }

        const card = el('div', { className: 'commit-card' }, [
          el('div', { style: { flex: '1', minWidth: '260px' } }, [
            el('div', { style: { fontWeight: '700', color: '#0b2545', fontSize: '0.92rem' }, textContent: msg }),
            el('div', { className: 'commit-meta' }, [
              el('span', { textContent: '👤 ' + author + ' • 📅 ' + dateStr + ' • ' }),
              el('code', { style: { fontFamily: 'monospace', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }, textContent: shaShort })
            ])
          ]),
          undoBtn
        ]);
        listEl.appendChild(card);
      });
    } catch (err) {
      clear(listEl);
      listEl.appendChild(el('div', { className: 'status err', textContent: 'Failed to load activity log: ' + err.message }));
    }
  }

  async function undoCommit(sha) {
    if (!sha || sha.startsWith('offline-')) {
      core.toast('Connect GitHub repository first to undo commits.', 'err');
      return;
    }
    const cfg = core.ghConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      core.toast('GitHub token/repository required.', 'err');
      return;
    }

    const ok = await new Promise(function (resolve) {
      core.showSafetyConfirmation({
        title: 'වෙනස්කම ආපසු හැරවීම (Safe Undo Commit)',
        whatWillHappen: 'Creates a backup branch first, then commits a new forward state reverting branch "' + cfg.branch + '" to the parent of commit ' + sha.substring(0, 7) + '. No Git history is deleted.',
        pagesAffected: 'Branch ' + cfg.branch + ' (auto-backup created before revert)',
        howToUndo: 'Switch back to the auto-created backup branch from Version History & Backup.',
        onConfirm: function () { resolve(true); },
        onCancel: function () { resolve(false); }
      });
    });
    if (!ok) return;

    try {
      core.toast('Inspecting commit & creating safety backup…', 'info');
      const targetCommit = await core.ghGetCommit(sha);
      if (!targetCommit.parents || !targetCommit.parents.length) {
        core.toast('Cannot undo the initial repository root commit.', 'err');
        return;
      }
      const parentSha = targetCommit.parents[0].sha;
      const parentCommit = await core.ghGetCommit(parentSha);
      const refData = await core.ghGetRef(cfg.branch);
      const currentHeadSha = refData.object.sha;

      // Create automatic backup branch before applying
      const backupBranch = core.generateBackupBranchName('pre-undo');
      await core.ghCreateBranch(backupBranch, currentHeadSha);

      // Create forward commit pointing to parent tree
      const revertCommit = await core.ghCreateCommit(
        'Safe Undo: revert commit ' + sha.substring(0, 7) + ' (backup: ' + backupBranch + ')',
        parentCommit.tree.sha,
        [currentHeadSha]
      );
      await core.ghUpdateRef(cfg.branch, revertCommit.sha);

      core.toast('Safe Undo complete! Backup branch: ' + backupBranch, 'ok');
      await loadActivityTab();
    } catch (err) {
      core.toast('Safe Undo failed: ' + err.message, 'err');
    }
  }

  core.registerActions({
    'act-refresh': function (ctx) {
      return loadActivityTab(ctx);
    },
    'act-undo': function (ctx) {
      if (ctx.dryRun) return;
      const sha = ctx.element && ctx.element.getAttribute('data-sha');
      return undoCommit(sha);
    }
  });

  core.registerTab('activity', {
    requiredIds: ['act-refresh-btn', 'act-commits-list'],
    onOpen: loadActivityTab,
    onLangChange: function () {
      if (cachedCommits.length) {
        // Re-render current tab labels cleanly on next open
      }
    }
  });
})();
