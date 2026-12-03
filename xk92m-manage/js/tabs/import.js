(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let importQueue = [];
  let importProtectedSkipped = [];
  let importRepoMap = new Map();
  let pendingImportData = null;
  let pendingRestoreData = null;

  async function createAutoBackupBranch(headCommitSha) {
    const baseName = core.generateBackupBranchName();
    try {
      await core.ghCreateBranch(baseName, headCommitSha);
      return baseName;
    } catch (_) {
      const pad = function (n) { return String(n).padStart(2, '0'); };
      const fallback = baseName + '-' + pad(new Date().getSeconds());
      await core.ghCreateBranch(fallback, headCommitSha);
      return fallback;
    }
  }

  function renderImportPreview() {
    const tbody = document.getElementById('import-preview-body');
    const statsEl = document.getElementById('import-stats');
    const deleteMissingCb = document.getElementById('import-delete-missing');
    if (!tbody) return;
    clear(tbody);

    const newCount = importQueue.filter(function (f) { return f.status === 'new'; }).length;
    const changedCount = importQueue.filter(function (f) { return f.status === 'changed'; }).length;
    const unchangedCount = importQueue.filter(function (f) { return f.status === 'unchanged'; }).length;
    const skippedCount = importQueue.filter(function (f) { return f.status === 'skipped'; }).length;

    const importedPathSet = new Set(importQueue.map(function (f) { return f.path; }));
    const missingInImport = [];
    importRepoMap.forEach(function (blob, path) {
      if (!importedPathSet.has(path) && !core.isProtectedPath(path)) {
        missingInImport.push({ path: path, sha: blob.sha, size: blob.size });
      }
    });

    if (statsEl) {
      clear(statsEl);
      statsEl.appendChild(document.createTextNode(newCount + ' New, ' + changedCount + ' Changed, ' + unchangedCount + ' Unchanged'));
      if (skippedCount > 0) {
        statsEl.appendChild(el('span', { style: 'color:#b91c1c; font-weight:700; margin-left:6px;' }, '• ' + skippedCount + ' Skipped (protected)'));
      }
      if (deleteMissingCb && deleteMissingCb.checked) {
        statsEl.appendChild(el('span', { style: 'color:#b91c1c; font-weight:700; margin-left:6px;' }, '• ' + missingInImport.length + ' queued for DELETION'));
      }
    }

    if (!importQueue.length && !(deleteMissingCb && deleteMissingCb.checked && missingInImport.length)) {
      tbody.appendChild(el('tr', {}, el('td', { colspan: '4', style: 'padding:16px; text-align:center;' }, 'No files to display.')));
      return;
    }

    importQueue.forEach(function (item) {
      const badgeColor = item.status === 'new'
        ? 'background:#dcfce7; color:#15803d;'
        : (item.status === 'changed'
          ? 'background:#fef9c3; color:#a16207;'
          : (item.status === 'skipped' ? 'background:#fee2e2; color:#991b1b;' : 'background:#f1f5f9; color:#64748b;'));
      const badgeLabel = item.status === 'skipped' ? 'SKIPPED (PROTECTED)' : item.status.toUpperCase();
      const typeLabel = item.status === 'skipped'
        ? 'Protected path (ignored)'
        : (item.isBinary ? 'Binary (Base64)' : 'Text (UTF-8)');

      tbody.appendChild(el('tr', { style: 'border-bottom:1px solid #f1f5f9;' + (item.status === 'skipped' ? 'background:#fff8f8;' : '') }, [
        el('td', { style: 'padding:6px 12px;' }, el('span', { style: badgeColor + ' font-weight:700; font-size:0.75rem; padding:2px 8px; border-radius:4px;' }, badgeLabel)),
        el('td', { style: 'padding:6px 12px; font-family:monospace; color:#0f172a;' }, item.path),
        el('td', { style: 'padding:6px 12px; text-align:right; font-family:monospace; color:#64748b;' }, core.formatBytes(item.size)),
        el('td', { style: 'padding:6px 12px; color:#64748b; font-size:0.8rem;' }, typeLabel)
      ]));
    });

    if (deleteMissingCb && deleteMissingCb.checked) {
      missingInImport.forEach(function (item) {
        tbody.appendChild(el('tr', { style: 'border-bottom:1px solid #fee2e2; background:#fff5f5;' }, [
          el('td', { style: 'padding:6px 12px;' }, el('span', { style: 'background:#fee2e2; color:#b91c1c; font-weight:700; font-size:0.75rem; padding:2px 8px; border-radius:4px;' }, 'DELETE')),
          el('td', { style: 'padding:6px 12px; font-family:monospace; color:#b91c1c;' }, item.path),
          el('td', { style: 'padding:6px 12px; text-align:right; font-family:monospace; color:#991b1b;' }, core.formatBytes(item.size || 0)),
          el('td', { style: 'padding:6px 12px; color:#b91c1c; font-size:0.8rem;' }, 'Will be deleted from repo')
        ]));
      });
    }
  }

  async function handleImportFiles(fileList, isFolder) {
    const previewArea = document.getElementById('import-preview-area');
    const warningBanner = document.getElementById('import-warning-banner');
    const tbody = document.getElementById('import-preview-body');
    if (!previewArea || !tbody) return;

    core.setStatus('import-status', '', 'info');
    if (warningBanner) {
      warningBanner.style.display = 'none';
      clear(warningBanner);
    }
    clear(tbody);
    tbody.appendChild(el('tr', {}, el('td', { colspan: '4', style: 'padding:16px; text-align:center;', className: 'muted' }, 'Analyzing files against repository…')));
    previewArea.style.display = 'block';

    importQueue = [];
    importProtectedSkipped = [];
    const filesArray = Array.from(fileList || []);
    if (!filesArray.length) {
      previewArea.style.display = 'none';
      return;
    }

    try {
      const tree = await core.ghGetTree();
      importRepoMap = new Map(tree.filter(function (b) { return b.type === 'blob'; }).map(function (b) { return [b.path, b]; }));
    } catch (_) {
      importRepoMap = new Map();
    }

    let prefixToStrip = '';
    if (isFolder && filesArray.length > 0 && filesArray[0].webkitRelativePath) {
      const firstParts = filesArray[0].webkitRelativePath.split('/');
      if (firstParts.length > 1) {
        const cand = firstParts[0] + '/';
        if (filesArray.every(function (f) { return f.webkitRelativePath.indexOf(cand) === 0; })) {
          prefixToStrip = cand;
        }
      }
    }

    for (let i = 0; i < filesArray.length; i++) {
      const file = filesArray[i];
      let relPath = (isFolder && file.webkitRelativePath) ? file.webkitRelativePath : (file.name || '');
      if (prefixToStrip && relPath.indexOf(prefixToStrip) === 0) relPath = relPath.slice(prefixToStrip.length);
      relPath = relPath.replace(/^\/+/, '');
      if (!relPath || /\.DS_Store$|Thumbs\.db$/i.test(relPath)) continue;

      const isBinary = core.isBinaryFile(relPath);
      if (core.isProtectedPath(relPath)) {
        importProtectedSkipped.push(relPath);
        importQueue.push({ file: file, path: relPath, size: file.size, isBinary: isBinary, status: 'skipped', isProtected: true });
        continue;
      }

      try {
        const ab = await core.readFileAsArrayBuffer(file);
        const computedSha = await core.computeGitBlobSha(ab);
        const base64Content = isBinary ? core.arrayBufferToBase64(ab) : null;
        const textContent = isBinary ? null : new TextDecoder('utf-8').decode(ab);
        let status = 'new';
        let existingSha = null;
        if (importRepoMap.has(relPath)) {
          const repoBlob = importRepoMap.get(relPath);
          existingSha = repoBlob.sha;
          status = repoBlob.sha === computedSha ? 'unchanged' : 'changed';
        }
        importQueue.push({
          file: file, path: relPath, size: file.size, isBinary: isBinary, status: status,
          sha: existingSha, textContent: textContent, base64Content: base64Content, isProtected: false
        });
      } catch (_) {}
    }

    if (importProtectedSkipped.length > 0 && warningBanner) {
      warningBanner.style.display = 'block';
      warningBanner.appendChild(el('strong', {}, '🛡️ Security Notice: '));
      warningBanner.appendChild(document.createTextNode(
        importProtectedSkipped.length + ' protected file(s) skipped (' +
        importProtectedSkipped.slice(0, 5).join(', ') +
        (importProtectedSkipped.length > 5 ? '…' : '') +
        '). Protected paths (xk92m-manage/, .github/, "..") are strictly untouched.'
      ));
    }
    renderImportPreview();
  }

  function openImportModal(toCommit, toDelete, backupName) {
    pendingImportData = { toCommit: toCommit, toDelete: toDelete, backupName: backupName };
    const modal = document.getElementById('import-confirm-modal');
    const input = document.getElementById('import-confirm-input');
    const submitBtn = document.getElementById('import-modal-submit');
    const summaryEl = document.getElementById('import-modal-summary');
    const backupNameEl = document.getElementById('import-modal-backup-name');
    const branchEl = document.getElementById('import-modal-branch');

    if (branchEl) branchEl.textContent = core.ghConfig().branch || 'main';
    if (backupNameEl) backupNameEl.textContent = backupName;

    const newCount = toCommit.filter(function (f) { return f.status === 'new'; }).length;
    const changedCount = toCommit.filter(function (f) { return f.status === 'changed'; }).length;
    const unchangedCount = importQueue.filter(function (f) { return f.status === 'unchanged'; }).length;
    const skippedCount = importQueue.filter(function (f) { return f.status === 'skipped'; }).length;

    if (summaryEl) {
      clear(summaryEl);
      summaryEl.appendChild(el('div', {}, '• ' + newCount + ' new file(s) will be created'));
      summaryEl.appendChild(el('div', {}, '• ' + changedCount + ' modified file(s) will be updated'));
      summaryEl.appendChild(el('div', {}, '• ' + unchangedCount + ' unchanged file(s) remain as-is'));
      summaryEl.appendChild(el('div', { style: 'color:#b91c1c;' }, '• ' + skippedCount + ' protected file(s) strictly preserved'));
      if (toDelete.length > 0) {
        summaryEl.appendChild(el('div', { style: 'color:#dc2626; font-weight:700; margin-top:6px;' }, '⚠️ ' + toDelete.length + ' repository file(s) will be deleted (mirror mode)'));
      }
    }
    if (input) input.value = '';
    if (submitBtn) submitBtn.disabled = true;
    if (modal) modal.style.display = 'flex';
    if (input) setTimeout(function () { input.focus(); }, 60);
  }

  async function executeImportCommit() {
    if (!pendingImportData) return;
    const toCommit = pendingImportData.toCommit;
    const toDelete = pendingImportData.toDelete;
    document.getElementById('import-confirm-modal').style.display = 'none';

    const progressBox = document.getElementById('import-progress-container');
    const progressBar = document.getElementById('import-progress-bar');
    const progressLabel = document.getElementById('import-progress-label');
    const progressPercent = document.getElementById('import-progress-percent');
    const progressDetail = document.getElementById('import-progress-detail');
    const commitBtn = document.getElementById('import-commit-btn');
    const cfg = core.ghConfig();

    if (commitBtn) commitBtn.disabled = true;
    if (progressBox) progressBox.style.display = 'block';
    core.setStatus('import-status', 'Atomic import in progress…', 'info');

    try {
      const refData = await core.ghGetRef('heads/' + cfg.branch);
      const headCommitSha = refData.object.sha;
      const headCommit = await core.ghGetCommit(headCommitSha);
      const baseTreeSha = headCommit.tree.sha;
      const createdBackupBranch = await createAutoBackupBranch(headCommitSha);

      for (let i = 0; i < toCommit.length; i++) {
        const item = toCommit[i];
        const pct = 15 + Math.round(((i + 1) / (toCommit.length || 1)) * 55);
        if (progressBar) progressBar.style.width = pct + '%';
        if (progressPercent) progressPercent.textContent = pct + '%';
        if (progressLabel) progressLabel.textContent = 'Creating Git blobs (' + (i + 1) + ' of ' + toCommit.length + ')…';
        if (progressDetail) progressDetail.textContent = 'Blob: ' + item.path;

        const blobRes = await core.ghCreateBlob(item.isBinary ? item.base64Content : item.textContent, item.isBinary ? 'base64' : 'utf-8');
        item.blobSha = blobRes.sha;
        item.status = 'unchanged';
      }

      const treeEntries = [];
      toCommit.forEach(function (item) {
        if (!core.isProtectedPath(item.path)) {
          treeEntries.push({ path: item.path, mode: '100644', type: 'blob', sha: item.blobSha });
        }
      });
      toDelete.forEach(function (d) {
        if (!core.isProtectedPath(d.path)) {
          treeEntries.push({ path: d.path, mode: '100644', type: 'blob', sha: null });
        }
      });

      const newTree = await core.ghCreateTree(baseTreeSha, treeEntries);
      const commitMsg = 'Import site: ' + toCommit.length + ' updated' + (toDelete.length ? (', ' + toDelete.length + ' deleted') : '') + ' [backup: ' + createdBackupBranch + ']';
      const newCommit = await core.ghCreateCommit(commitMsg, newTree.sha, [headCommitSha]);
      await core.ghUpdateRef('heads/' + cfg.branch, newCommit.sha, false);

      if (progressBar) progressBar.style.width = '100%';
      if (progressPercent) progressPercent.textContent = '100%';
      if (progressLabel) progressLabel.textContent = 'Import Completed Successfully!';

      core.setStatus('import-status', 'Site Import committed (' + newCommit.sha.slice(0, 7) + '). Safety backup: ' + createdBackupBranch, 'ok');
      core.toast('Site import published!', 'ok');
      renderImportPreview();
      loadBackupsList();
    } catch (err) {
      if (progressBar) {
        progressBar.style.width = '100%';
        progressBar.style.background = '#dc2626';
      }
      if (progressLabel) progressLabel.textContent = 'Import Failed';
      core.setStatus('import-status', 'Import Failed: ' + err.message, 'err');
    } finally {
      if (commitBtn) commitBtn.disabled = false;
      pendingImportData = null;
    }
  }

  function buildBackupTable(backups) {
    if (!backups.length) {
      return el('div', { className: 'muted', style: 'padding:8px 0;' }, 'No backup-* branches found yet. Backups are created automatically during Site Import.');
    }
    const tbody = el('tbody', {});
    backups.forEach(function (b) {
      let timeStr = '—';
      const m = b.name.match(/^backup-(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})/);
      if (m) timeStr = m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5];

      tbody.appendChild(el('tr', { style: 'border-bottom:1px solid #f1f5f9;' }, [
        el('td', { style: 'padding:8px 12px; font-family:monospace; font-weight:700; color:#0b2545;' }, b.name),
        el('td', { style: 'padding:8px 12px; color:#475569;' }, timeStr),
        el('td', { style: 'padding:8px 12px; font-family:monospace; color:#64748b;' }, b.commit.sha.slice(0, 7)),
        el('td', { style: 'padding:8px 12px; text-align:right;' }, el('button', {
          type: 'button',
          className: 'secondary',
          'data-action': 'backup-restore-open',
          'data-branch': b.name,
          'data-sha': b.commit.sha,
          style: 'font-size:0.8rem; padding:4px 10px;'
        }, '🔄 Restore this backup'))
      ]));
    });

    return el('div', { style: 'border:1px solid #dfe3e8; border-radius:6px; overflow:hidden; background:#fff;' }, [
      el('table', { style: 'width:100%; border-collapse:collapse; font-size:0.85rem;' }, [
        el('thead', { style: 'background:#f1f5f9;' }, el('tr', {}, [
          el('th', { style: 'padding:8px 12px; text-align:left; border-bottom:1px solid #dfe3e8;' }, 'Backup Branch'),
          el('th', { style: 'padding:8px 12px; text-align:left; border-bottom:1px solid #dfe3e8;' }, 'Created Timestamp'),
          el('th', { style: 'padding:8px 12px; text-align:left; border-bottom:1px solid #dfe3e8;' }, 'Commit SHA'),
          el('th', { style: 'padding:8px 12px; text-align:right; border-bottom:1px solid #dfe3e8;' }, 'Action')
        ])),
        tbody
      ])
    ]);
  }

  async function loadBackupsList(ctx) {
    const container = document.getElementById('backup-list-container');
    const histContainer = document.getElementById('history-backups-container');
    if (ctx && ctx.dryRun) return;
    if (!core.ghConfig().token) {
      [container, histContainer].forEach(function (c) {
        if (!c) return;
        clear(c);
        c.appendChild(el('div', { className: 'muted', style: 'padding:8px 0;' }, 'Connect to GitHub to list backup-* branches.'));
      });
      return;
    }

    try {
      const branches = await core.ghListBranches();
      const backups = branches.filter(function (b) { return b.name.indexOf('backup-') === 0; });
      backups.sort(function (a, b) { return b.name.localeCompare(a.name); });
      if (container) {
        clear(container);
        container.appendChild(buildBackupTable(backups));
      }
      if (histContainer) {
        clear(histContainer);
        histContainer.appendChild(buildBackupTable(backups));
      }
    } catch (err) {
      [container, histContainer].forEach(function (c) {
        if (!c) return;
        clear(c);
        c.appendChild(el('div', { className: 'status err' }, 'Failed to load backup branches: ' + err.message));
      });
    }
  }

  function openRestoreModal(branchName, commitSha) {
    pendingRestoreData = { branchName: branchName, commitSha: commitSha };
    const modal = document.getElementById('restore-confirm-modal');
    const input = document.getElementById('restore-confirm-input');
    const submitBtn = document.getElementById('restore-modal-submit');
    const branchNameEl = document.getElementById('restore-modal-branch-name');
    if (branchNameEl) branchNameEl.textContent = branchName;
    if (input) input.value = '';
    if (submitBtn) submitBtn.disabled = true;
    if (modal) modal.style.display = 'flex';
    if (input) setTimeout(function () { input.focus(); }, 60);
  }

  async function executeRestoreBackup(branchName, commitSha) {
    const cfg = core.ghConfig();
    core.setStatus('backup-status', 'Restoring backup ' + branchName + '…', 'info');
    try {
      const backupCommit = await core.ghGetCommit(commitSha);
      const backupTreeSha = backupCommit.tree.sha;
      const headRef = await core.ghGetRef('heads/' + cfg.branch);
      const currentHeadSha = headRef.object.sha;

      try {
        await core.ghCreateBranch(core.generateBackupBranchName() + '-pre-restore', currentHeadSha);
      } catch (_) {}

      const newCommit = await core.ghCreateCommit('Restore site to backup: ' + branchName, backupTreeSha, [currentHeadSha]);
      await core.ghUpdateRef('heads/' + cfg.branch, newCommit.sha, false);
      core.setStatus('backup-status', 'Site successfully restored to ' + branchName + ' (commit ' + newCommit.sha.slice(0, 7) + ').', 'ok');
      core.toast('Backup restored safely!', 'ok');
      loadBackupsList();
    } catch (err) {
      core.setStatus('backup-status', 'Restore failed: ' + err.message, 'err');
    } finally {
      pendingRestoreData = null;
    }
  }

  window.AdminShared = window.AdminShared || {};
  window.AdminShared.loadBackupsList = loadBackupsList;

  core.registerActions({
    'import-export-zip': function (ctx) {
      if (ctx.dryRun) return;
      const c = core.ghConfig();
      if (!c.owner || !c.repo) {
        core.toast('Please connect your GitHub repository details first.', 'err');
        return;
      }
      const a = document.createElement('a');
      a.href = 'https://github.com/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/archive/refs/heads/' + encodeURIComponent(c.branch || 'main') + '.zip';
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
    'import-clear': function (ctx) {
      if (ctx.dryRun) return;
      importQueue = [];
      importProtectedSkipped = [];
      ['import-folder-input', 'import-files-input'].forEach(function (id) {
        const inp = document.getElementById(id);
        if (inp) inp.value = '';
      });
      const prev = document.getElementById('import-preview-area');
      const warn = document.getElementById('import-warning-banner');
      const prog = document.getElementById('import-progress-container');
      if (prev) prev.style.display = 'none';
      if (warn) warn.style.display = 'none';
      if (prog) prog.style.display = 'none';
      core.setStatus('import-status', '', 'info');
    },
    'import-commit': function (ctx) {
      if (ctx.dryRun) return;
      if (!core.ghConfig().token) {
        core.setStatus('import-status', 'Please connect with your GitHub token first.', 'err');
        return;
      }
      const deleteMissingCb = document.getElementById('import-delete-missing');
      const toCommit = importQueue.filter(function (f) { return (f.status === 'new' || f.status === 'changed') && !f.isProtected && !core.isProtectedPath(f.path); });
      const importedPathSet = new Set(importQueue.map(function (f) { return f.path; }));
      const toDelete = [];
      if (deleteMissingCb && deleteMissingCb.checked) {
        importRepoMap.forEach(function (blob, path) {
          if (!importedPathSet.has(path) && !core.isProtectedPath(path)) {
            toDelete.push({ path: path, sha: blob.sha });
          }
        });
      }
      if (!toCommit.length && !toDelete.length) {
        core.setStatus('import-status', 'All files match the live repository. Nothing to update.', 'info');
        return;
      }
      openImportModal(toCommit, toDelete, core.generateBackupBranchName());
    },
    'import-modal-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('import-confirm-modal').style.display = 'none';
      pendingImportData = null;
    },
    'import-modal-submit': function (ctx) {
      if (ctx.dryRun) return;
      return executeImportCommit();
    },
    'backup-refresh': function (ctx) {
      return loadBackupsList(ctx);
    },
    'backup-restore-open': function (ctx) {
      if (ctx.dryRun) return;
      openRestoreModal(ctx.element.getAttribute('data-branch'), ctx.element.getAttribute('data-sha'));
    },
    'restore-modal-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('restore-confirm-modal').style.display = 'none';
      pendingRestoreData = null;
    },
    'restore-modal-submit': function (ctx) {
      if (ctx.dryRun) return;
      if (!pendingRestoreData) return;
      const d = pendingRestoreData;
      document.getElementById('restore-confirm-modal').style.display = 'none';
      return executeRestoreBackup(d.branchName, d.commitSha);
    }
  });

  core.registerTab('import', {
    requiredIds: [
      'btn-export-zip', 'import-folder-input', 'import-files-input', 'import-clear-btn',
      'import-commit-btn', 'backup-refresh-btn', 'backup-list-container',
      'import-modal-cancel', 'import-modal-submit'
    ],
    onInit: function () {
      const folderInp = document.getElementById('import-folder-input');
      const filesInp = document.getElementById('import-files-input');
      const delCb = document.getElementById('import-delete-missing');
      const impConfirmInp = document.getElementById('import-confirm-input');
      const impSubmitBtn = document.getElementById('import-modal-submit');
      const resConfirmInp = document.getElementById('restore-confirm-input');
      const resSubmitBtn = document.getElementById('restore-modal-submit');

      if (folderInp) folderInp.addEventListener('change', function () { handleImportFiles(folderInp.files, true); });
      if (filesInp) filesInp.addEventListener('change', function () { handleImportFiles(filesInp.files, false); });
      if (delCb) delCb.addEventListener('change', renderImportPreview);
      if (impConfirmInp && impSubmitBtn) {
        impConfirmInp.addEventListener('input', function () {
          impSubmitBtn.disabled = impConfirmInp.value.trim() !== 'IMPORT';
        });
      }
      if (resConfirmInp && resSubmitBtn) {
        resConfirmInp.addEventListener('input', function () {
          resSubmitBtn.disabled = resConfirmInp.value.trim() !== 'RESTORE';
        });
      }
    },
    onOpen: function (ctx) {
      return loadBackupsList(ctx);
    }
  });
})();
