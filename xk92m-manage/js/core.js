(function () {
  'use strict';

  window.AdminTabs = window.AdminTabs || {};

  const VAULT_STORAGE_KEY = 'pelwatta_vault_v1';
  const LEGACY_PASSPHRASE_KEY = 'admin_passphrase';
  const LEGACY_TOKEN_KEY = 'gh_token';
  const DEFAULT_IDLE_MS = 15 * 60 * 1000;

  let sessionToken = localStorage.getItem(LEGACY_TOKEN_KEY) || '';
  let vaultUnlockedFlag = !localStorage.getItem(VAULT_STORAGE_KEY) && !!sessionToken;
  let idleTimer = null;
  let autoLockMs = parseInt(localStorage.getItem('admin_autolock_ms') || String(DEFAULT_IDLE_MS), 10) || DEFAULT_IDLE_MS;

  const actionRegistry = {};
  const sharedState = {
    settingsData: null,
    settingsSha: null,
    newsData: null,
    newsSha: null,
    galleryData: null,
    customPagesIndex: [],
    customPagesIndexSha: null
  };

  /* ===================== Safe DOM Helpers ===================== */
  function clear(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        const v = attrs[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'value') node.value = v;
        else if (k === 'checked') node.checked = !!v;
        else if (k === 'disabled') node.disabled = !!v;
        else if (k === 'selected') node.selected = !!v;
        else if (k === 'style') node.setAttribute('style', v);
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    if (children !== undefined && children !== null) {
      appendChildren(node, children);
    }
    return node;
  }

  function appendChildren(parent, children) {
    if (Array.isArray(children)) {
      children.forEach(function (c) { appendChildren(parent, c); });
    } else if (children instanceof Node) {
      parent.appendChild(children);
    } else if (children !== undefined && children !== null && children !== false) {
      parent.appendChild(document.createTextNode(String(children)));
    }
  }

  function escHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setStatus(targetOrId, msg, type) {
    const box = typeof targetOrId === 'string' ? document.getElementById(targetOrId) : targetOrId;
    if (!box) return;
    clear(box);
    if (!msg) return;
    const cls = type === 'ok' ? 'status ok' : (type === 'err' ? 'status err' : 'status info');
    box.appendChild(el('div', { className: cls }, msg));
  }

  function toast(msg, type) {
    if (window.__ADMIN_DRY_RUN) return;
    const host = document.getElementById('admin-toast-container');
    if (!host) return;
    const bg = type === 'err' ? '#fef2f2' : (type === 'ok' ? '#f0fdf4' : '#eff6ff');
    const bd = type === 'err' ? '#dc2626' : (type === 'ok' ? '#16a34a' : '#2563eb');
    const fg = type === 'err' ? '#7f1d1d' : (type === 'ok' ? '#14532d' : '#1e3a8a');
    const card = el('div', {
      role: 'status',
      style: 'background:' + bg + '; border:1px solid ' + bd + '; border-left:5px solid ' + bd + '; color:' + fg + '; padding:10px 14px; border-radius:6px; font-size:0.86rem; font-weight:600; box-shadow:0 4px 12px rgba(0,0,0,0.12); max-width:380px;'
    }, msg);
    host.appendChild(card);
    setTimeout(function () {
      if (card.parentNode) card.parentNode.removeChild(card);
    }, 4500);
  }

  /* ===================== Non-Blocking Confirmation Dialog ===================== */
  let activeGenericResolve = null;
  let activeSafetyCallbacks = null;

  function resolveGenericConfirm(ok) {
    const modal = document.getElementById('generic-confirm-modal');
    if (modal) modal.style.display = 'none';
    const fn = activeGenericResolve;
    activeGenericResolve = null;
    if (typeof fn === 'function') fn(!!ok);
  }

  function resolveSafetyConfirm(ok) {
    const modal = document.getElementById('safety-confirm-modal');
    if (modal) modal.style.display = 'none';
    const cbs = activeSafetyCallbacks;
    activeSafetyCallbacks = null;
    if (cbs) {
      if (ok && typeof cbs.onConfirm === 'function') cbs.onConfirm();
      if (!ok && typeof cbs.onCancel === 'function') cbs.onCancel();
    }
  }

  function confirmDialog(opts) {
    if (window.__ADMIN_DRY_RUN) return Promise.resolve(false);
    const o = opts || {};
    const modal = document.getElementById('generic-confirm-modal');
    if (!modal) return Promise.resolve(false);

    document.getElementById('generic-confirm-title').textContent = o.title || '⚠️ Confirm Action';
    document.getElementById('generic-confirm-message').textContent = o.message || 'Are you sure you want to continue?';
    const okBtn = document.getElementById('generic-confirm-ok');
    const cancelBtn = document.getElementById('generic-confirm-cancel');
    okBtn.textContent = o.confirmLabel || 'Confirm';
    okBtn.style.background = o.danger ? '#c0392b' : '#16a34a';
    cancelBtn.textContent = o.cancelLabel || 'Cancel';
    modal.style.display = 'flex';

    return new Promise(function (resolve) {
      activeGenericResolve = resolve;
    });
  }

  function showSafetyConfirmation(opts) {
    if (window.__ADMIN_DRY_RUN) return;
    const o = opts || {};
    const modal = document.getElementById('safety-confirm-modal');
    if (!modal) return;
    document.getElementById('safety-modal-title').textContent = o.title || '⚠️ Confirm Action';
    document.getElementById('safety-modal-what').textContent = o.whatWillHappen || 'Changes will be saved.';
    document.getElementById('safety-modal-pages').textContent = o.pagesAffected || 'Public website pages';
    document.getElementById('safety-modal-undo').textContent = o.howToUndo || 'Reversible via Activity tab.';
    activeSafetyCallbacks = { onConfirm: o.onConfirm, onCancel: o.onCancel };
    modal.style.display = 'flex';
  }

  /* ===================== Web Crypto Passphrase Vault ===================== */
  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function deriveAesKey(passphrase, saltBytes) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw',
      enc.encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function createVault(passphrase, tokenOverride) {
    if (!passphrase || passphrase.length < 4) {
      throw new Error('Passphrase must be at least 4 characters.');
    }
    const token = tokenOverride !== undefined ? tokenOverride : (sessionToken || localStorage.getItem(LEGACY_TOKEN_KEY) || '');
    const payload = JSON.stringify({
      token: token,
      owner: localStorage.getItem('gh_owner') || '',
      repo: localStorage.getItem('gh_repo') || '',
      branch: localStorage.getItem('gh_branch') || 'main'
    });
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(passphrase, salt);
    const cipherBuf = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      new TextEncoder().encode(payload)
    );
    const vaultRecord = {
      v: 1,
      salt: bufToB64(salt),
      iv: bufToB64(iv),
      data: bufToB64(cipherBuf),
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultRecord));
    // Remove plaintext token and legacy plaintext passphrase once vault is encrypted
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(LEGACY_PASSPHRASE_KEY);
    sessionToken = token;
    vaultUnlockedFlag = true;
    resetAutoLockTimer();
    updateVaultUI();
    return true;
  }

  async function unlockVault(passphrase) {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) {
      const legacyPass = localStorage.getItem(LEGACY_PASSPHRASE_KEY);
      if (legacyPass && passphrase === legacyPass) {
        vaultUnlockedFlag = true;
        resetAutoLockTimer();
        updateVaultUI();
        return true;
      }
      throw new Error('No vault found.');
    }
    const rec = JSON.parse(raw);
    const salt = b64ToBuf(rec.salt);
    const iv = b64ToBuf(rec.iv);
    const cipher = b64ToBuf(rec.data);
    const key = await deriveAesKey(passphrase, salt);
    let plainBuf;
    try {
      plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, cipher);
    } catch (_) {
      throw new Error('Incorrect passphrase.');
    }
    const decoded = JSON.parse(new TextDecoder().decode(plainBuf));
    sessionToken = decoded.token || '';
    if (decoded.owner) localStorage.setItem('gh_owner', decoded.owner);
    if (decoded.repo) localStorage.setItem('gh_repo', decoded.repo);
    if (decoded.branch) localStorage.setItem('gh_branch', decoded.branch);
    vaultUnlockedFlag = true;
    resetAutoLockTimer();
    updateVaultUI();
    return true;
  }

  function lockVault(reason) {
    if (!hasVault()) return false;
    sessionToken = '';
    vaultUnlockedFlag = false;
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    updateVaultUI();
    if (reason) toast(reason, 'info');
    return true;
  }

  function removeVault() {
    if (sessionToken) {
      localStorage.setItem(LEGACY_TOKEN_KEY, sessionToken);
    }
    localStorage.removeItem(VAULT_STORAGE_KEY);
    localStorage.removeItem(LEGACY_PASSPHRASE_KEY);
    vaultUnlockedFlag = !!sessionToken;
    updateVaultUI();
  }

  function hasVault() {
    return !!localStorage.getItem(VAULT_STORAGE_KEY) || !!localStorage.getItem(LEGACY_PASSPHRASE_KEY);
  }

  function isVaultLocked() {
    if (!localStorage.getItem(VAULT_STORAGE_KEY)) return false;
    return !vaultUnlockedFlag;
  }

  function resetAutoLockTimer() {
    if (idleTimer) clearTimeout(idleTimer);
    if (!localStorage.getItem(VAULT_STORAGE_KEY) || !vaultUnlockedFlag) return;
    idleTimer = setTimeout(function () {
      lockVault('🔒 Vault auto-locked after inactivity.');
    }, autoLockMs);
  }

  function setAutoLockMinutes(mins) {
    const m = Math.max(1, parseInt(mins, 10) || 15);
    autoLockMs = m * 60 * 1000;
    localStorage.setItem('admin_autolock_ms', String(autoLockMs));
    resetAutoLockTimer();
  }

  function updateVaultUI() {
    const btn = document.getElementById('btn-vault-status');
    const lockBtn = document.getElementById('btn-vault-lock-now');
    const vaultBanner = document.getElementById('vault-locked-banner');
    const hasV = !!localStorage.getItem(VAULT_STORAGE_KEY);
    const hasLegacy = !!localStorage.getItem(LEGACY_PASSPHRASE_KEY);
    const locked = isVaultLocked();

    if (btn) {
      if (hasV) {
        btn.textContent = locked ? '🔒 Vault Locked (Unlock)' : '🔓 Vault Unlocked';
        btn.style.background = locked ? '#fef2f2' : '#ecfdf5';
        btn.style.color = locked ? '#991b1b' : '#065f46';
        btn.style.border = '1px solid ' + (locked ? '#fca5a5' : '#86efac');
      } else if (hasLegacy) {
        btn.textContent = '🛡️ Passphrase Set';
        btn.style.background = '#eff6ff';
        btn.style.color = '#1e40af';
        btn.style.border = '1px solid #bfdbfe';
      } else {
        btn.textContent = '🔓 Set Vault Passphrase';
        btn.style.background = '#e2e6ea';
        btn.style.color = '#333';
        btn.style.border = '1px solid #cbd5e1';
      }
    }

    if (lockBtn) {
      lockBtn.style.display = (hasV && !locked) ? 'inline-block' : 'none';
    }

    if (vaultBanner) {
      vaultBanner.style.display = locked ? 'flex' : 'none';
    }
  }

  function openVaultModal() {
    const modal = document.getElementById('vault-modal');
    if (!modal) return;
    const hasV = !!localStorage.getItem(VAULT_STORAGE_KEY);
    const locked = isVaultLocked();
    const createSec = document.getElementById('vault-create-section');
    const unlockSec = document.getElementById('vault-unlock-section');
    const manageSec = document.getElementById('vault-manage-section');
    const statusEl = document.getElementById('vault-modal-status');
    setStatus(statusEl, '', 'info');

    if (createSec) createSec.style.display = (!hasV) ? 'block' : 'none';
    if (unlockSec) unlockSec.style.display = (hasV && locked) ? 'block' : 'none';
    if (manageSec) manageSec.style.display = (hasV && !locked) ? 'block' : 'none';

    const autoSel = document.getElementById('vault-autolock-mins');
    if (autoSel) autoSel.value = String(Math.round(autoLockMs / 60000));

    ['vault-new-pass', 'vault-new-pass-confirm', 'vault-unlock-pass'].forEach(function (id) {
      const inp = document.getElementById(id);
      if (inp) inp.value = '';
    });
    modal.style.display = 'flex';
  }

  /* ===================== GitHub API Helpers ===================== */
  function isProtectedPath(path) {
    if (!path) return true;
    const raw = String(path).trim();
    if (raw.indexOf('..') !== -1) return true;
    const normalized = raw.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    return normalized === 'xk92m-manage' ||
      normalized.startsWith('xk92m-manage/') ||
      normalized === '.github' ||
      normalized.startsWith('.github/') ||
      normalized === '.git' ||
      normalized.startsWith('.git/');
  }

  function ghConfig() {
    const hasV = !!localStorage.getItem(VAULT_STORAGE_KEY);
    const token = hasV ? (vaultUnlockedFlag ? sessionToken : '') : (sessionToken || localStorage.getItem(LEGACY_TOKEN_KEY) || '');
    return {
      owner: localStorage.getItem('gh_owner') || '',
      repo: localStorage.getItem('gh_repo') || '',
      branch: localStorage.getItem('gh_branch') || 'main',
      token: token
    };
  }

  function ghHeaders() {
    const c = ghConfig();
    if (!c.token) throw new Error(isVaultLocked() ? 'Vault is locked. Please unlock with your passphrase.' : 'Not connected to GitHub (token missing).');
    return {
      Authorization: 'Bearer ' + c.token,
      Accept: 'application/vnd.github+json'
    };
  }

  function decodeBase64Utf8(b64) {
    return decodeURIComponent(escape(atob(String(b64 || '').replace(/\n/g, ''))));
  }

  async function ghGetFile(path) {
    const c = ghConfig();
    if (!c.owner || !c.repo || !c.token) throw new Error('GitHub credentials missing or vault locked.');
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path + '?ref=' + encodeURIComponent(c.branch);
    const res = await fetch(url, { headers: ghHeaders() });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('GitHub read failed (' + path + '): ' + res.status);
    const data = await res.json();
    return { content: decodeBase64Utf8(data.content), sha: data.sha };
  }

  async function ghGetFileAtRef(path, ref) {
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path + '?ref=' + encodeURIComponent(ref);
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub read at ref failed: ' + res.status);
    const data = await res.json();
    return decodeBase64Utf8(data.content);
  }

  async function ghPutFile(path, contentStr, message, sha) {
    if (isProtectedPath(path)) {
      throw new Error('Protected path cannot be modified: ' + path);
    }
    if (window.__ADMIN_DRY_RUN) {
      return { dryRun: true, content: { sha: sha || 'dry-run-sha' } };
    }
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path;
    const body = {
      message: message || ('Update ' + path),
      content: btoa(unescape(encodeURIComponent(contentStr))),
      branch: c.branch
    };
    if (sha) body.sha = sha;
    const res = await fetch(url, {
      method: 'PUT',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error('GitHub save failed: ' + res.status + ' ' + errTxt);
    }
    return res.json();
  }

  async function ghPutBinaryFile(path, base64Content, message, sha) {
    if (isProtectedPath(path)) {
      throw new Error('Protected path cannot be modified: ' + path);
    }
    if (window.__ADMIN_DRY_RUN) {
      return { dryRun: true, content: { sha: sha || 'dry-run-bin-sha' } };
    }
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path;
    const body = { message: message || ('Upload ' + path), content: base64Content, branch: c.branch };
    if (sha) body.sha = sha;
    const res = await fetch(url, {
      method: 'PUT',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error('GitHub upload failed: ' + res.status + ' ' + errTxt);
    }
    return res.json();
  }

  async function ghDeleteFile(path, sha, message) {
    if (isProtectedPath(path)) {
      throw new Error('Protected path cannot be deleted: ' + path);
    }
    if (window.__ADMIN_DRY_RUN) return { dryRun: true };
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' + path;
    const body = { message: message || ('Delete ' + path), sha: sha, branch: c.branch };
    const res = await fetch(url, {
      method: 'DELETE',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error('GitHub delete failed (' + path + '): ' + res.status + ' ' + errTxt);
    }
    return res.json();
  }

  async function ghListCommits(path) {
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/commits?path=' + encodeURIComponent(path) + '&sha=' + encodeURIComponent(c.branch) + '&per_page=10';
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub history failed: ' + res.status);
    return res.json();
  }

  async function saveJSONFile(path, obj, message, knownSha) {
    let sha = knownSha;
    if (!sha) {
      const existing = await ghGetFile(path);
      sha = existing ? existing.sha : null;
    }
    const str = JSON.stringify(obj, null, 2);
    return ghPutFile(path, str, message, sha);
  }

  async function ghGetTree() {
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/trees/' + encodeURIComponent(c.branch) + '?recursive=1';
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('GitHub repository tree read failed: ' + res.status);
    const data = await res.json();
    return data.tree || [];
  }

  async function ghGetRef(refPath) {
    const c = ghConfig();
    const cleanRef = String(refPath).replace(/^refs\//, '');
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/ref/' + cleanRef;
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('Failed to get ref ' + cleanRef + ': ' + res.status);
    return res.json();
  }

  async function ghGetCommit(commitSha) {
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/commits/' + commitSha;
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('Failed to get commit ' + commitSha + ': ' + res.status);
    return res.json();
  }

  async function ghCreateBlob(content, encoding) {
    if (window.__ADMIN_DRY_RUN) return { sha: 'dry-run-blob' };
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/blobs';
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ content: content, encoding: encoding })
    });
    if (!res.ok) throw new Error('Failed to create blob: ' + res.status);
    return res.json();
  }

  async function ghCreateTree(baseTreeSha, treeItems) {
    if (window.__ADMIN_DRY_RUN) return { sha: 'dry-run-tree' };
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/trees';
    const body = { tree: treeItems };
    if (baseTreeSha) body.base_tree = baseTreeSha;
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('Failed to create Git tree: ' + res.status);
    return res.json();
  }

  async function ghCreateCommit(message, treeSha, parentShas) {
    if (window.__ADMIN_DRY_RUN) return { sha: 'dry-run-commit' };
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/commits';
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ message: message, tree: treeSha, parents: parentShas || [] })
    });
    if (!res.ok) throw new Error('Failed to create commit: ' + res.status);
    return res.json();
  }

  async function ghUpdateRef(refPath, commitSha, force) {
    if (window.__ADMIN_DRY_RUN) return { ref: refPath };
    const c = ghConfig();
    const cleanRef = String(refPath).replace(/^refs\//, '');
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/refs/' + cleanRef;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ sha: commitSha, force: Boolean(force) })
    });
    if (!res.ok) throw new Error('Failed to update ref ' + cleanRef + ': ' + res.status);
    return res.json();
  }

  async function ghCreateBranch(branchName, commitSha) {
    if (window.__ADMIN_DRY_RUN) return { ref: 'refs/heads/' + branchName };
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/git/refs';
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({}, ghHeaders(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ ref: 'refs/heads/' + branchName, sha: commitSha })
    });
    if (!res.ok) throw new Error('Failed to create branch ' + branchName + ': ' + res.status);
    return res.json();
  }

  async function ghListBranches() {
    const c = ghConfig();
    const url = 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/branches?per_page=100';
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) throw new Error('Failed to list branches: ' + res.status);
    return res.json();
  }

  /* ===================== Shared Helpers ===================== */
  function isBinaryFile(filename) {
    const ext = '.' + String(filename).split('.').pop().toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.ico', '.pdf', '.woff', '.woff2', '.ttf', '.eot', '.zip', '.mp3', '.mp4', '.svgz'].indexOf(ext) !== -1;
  }

  async function computeGitBlobSha(arrayBuffer) {
    const uint8 = new Uint8Array(arrayBuffer);
    const header = new TextEncoder().encode('blob ' + uint8.length + '\0');
    const full = new Uint8Array(header.length + uint8.length);
    full.set(header, 0);
    full.set(uint8, header.length);
    const hashBuffer = await crypto.subtle.digest('SHA-1', full);
    return Array.from(new Uint8Array(hashBuffer)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    const chunkSize = 8192;
    for (let i = 0; i < len; i += chunkSize) {
      const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
      binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
  }

  function readFileAsArrayBuffer(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error('File read error')); };
      reader.readAsArrayBuffer(file);
    });
  }

  function compressImageFile(file, maxWidth) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          const scale = Math.min(1, (maxWidth || 1200) / (img.width || 1200));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          resolve(dataUrl.split(',')[1]);
        };
        img.onerror = function () { reject(new Error('Invalid image file')); };
        img.src = e.target.result;
      };
      reader.onerror = function () { reject(new Error('Could not read image')); };
      reader.readAsDataURL(file);
    });
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function generateBackupBranchName() {
    const d = new Date();
    const pad = function (n) { return String(n).padStart(2, '0'); };
    return 'backup-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes());
  }

  /* ===================== i18n, Help & Mode Switcher ===================== */
  let currentAdminLang = localStorage.getItem('admin_lang') || 'si';
  let currentAdminMode = localStorage.getItem('admin_mode') || 'simple';
  let adminI18nData = null;
  let adminHelpData = null;

  async function loadRemoteI18nAndHelp() {
    try {
      const r1 = await fetch('../content/admin-i18n.json');
      if (r1.ok) adminI18nData = await r1.json();
    } catch (_) {}
    try {
      const r2 = await fetch('../content/admin-help.json');
      if (r2.ok) adminHelpData = await r2.json();
    } catch (_) {}
    applyAdminI18n();
  }

  function getLang() {
    return currentAdminLang || 'si';
  }

  function getI18nDict(lang) {
    const l = lang || getLang();
    return (adminI18nData && (adminI18nData[l] || adminI18nData.si)) || {};
  }

  function applyAdminI18n() {
    const lang = getLang();
    const dict = getI18nDict(lang);

    document.querySelectorAll('.lang-choice-btn').forEach(function (btn) {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.classList.toggle('secondary', !active);
    });

    const titleEl = document.getElementById('admin-main-title');
    if (titleEl && dict.app_title) titleEl.textContent = dict.app_title;
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn && dict.logout) logoutBtn.textContent = dict.logout;
    const connectBtn = document.getElementById('btn-connect');
    if (connectBtn && dict.connect) connectBtn.textContent = dict.connect;

    const tabs = dict.tabs || {};
    document.querySelectorAll('[data-tab-name]').forEach(function (span) {
      const k = span.getAttribute('data-tab-name');
      const mapKey = k === 'asst_profile' ? 'assistant_profile' : k;
      if (tabs[mapKey]) span.textContent = tabs[mapKey];
    });

    const glossaryBtnText = document.getElementById('glossary-btn-text');
    if (glossaryBtnText) {
      glossaryBtnText.textContent = lang === 'si' ? 'වදන් මාලාව (Glossary)' : (lang === 'ta' ? 'சொற்களஞ்சியம் (Glossary)' : 'Glossary');
    }

    const helpBtnLabel = (dict.help && dict.help.help_btn) || '❓ Help';
    document.querySelectorAll('.btn-tab-help').forEach(function (btn) {
      btn.textContent = helpBtnLabel;
    });

    // Update Settings Admissions help text if visible
    const admHelpEl = document.getElementById('set-adm-form-help');
    if (admHelpEl) {
      if (lang === 'si') {
        admHelpEl.textContent = 'පොදු පෝරම සබැඳියේ ඇති ID එක භාවිතා කරන්න (1FAIpQL... වලින් ආරම්භ වන), සංස්කරණ (edit) URL එකේ ඇති ID එක නොවේ. / Use the ID from the public form link (it starts with 1FAIpQL...), NOT the ID from the edit URL.';
      } else if (lang === 'ta') {
        admHelpEl.textContent = 'பொது படிவ இணைப்பில் உள்ள ID ஐப் பயன்படுத்தவும் (1FAIpQL... உடன் தொடங்கும்), திருத்தும் (edit) URL இல் உள்ள ID ஐ அல்ல. / Use the ID from the public form link (it starts with 1FAIpQL...), NOT the ID from the edit URL.';
      } else {
        admHelpEl.textContent = 'Use the ID from the public form link (it starts with 1FAIpQL...), NOT the ID from the edit URL.';
      }
    }

    renderHelpBoxes();
    updateAdminModeUI();
    updateVaultUI();
    if (window.Diagnostics && typeof window.Diagnostics.updateBanner === 'function') {
      window.Diagnostics.updateBanner();
    }
  }

  function setAdminLang(lang) {
    if (!lang) return;
    currentAdminLang = lang;
    localStorage.setItem('admin_lang', lang);
    applyAdminI18n();
    const activePanel = document.querySelector('.tabpanel.active');
    const activeName = activePanel ? activePanel.getAttribute('data-panel') : 'dashboard';
    if (activeName && window.AdminTabs[activeName] && typeof window.AdminTabs[activeName].onLangChange === 'function') {
      try {
        window.AdminTabs[activeName].onLangChange(lang);
      } catch (e) {
        window.Diagnostics && window.Diagnostics.reportTabError(activeName, e);
      }
    } else if (activeName === 'dashboard' && window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) {
      window.AdminTabs.dashboard.onOpen();
    }
  }

  function renderHelpBoxes() {
    const lang = getLang();
    const dict = getI18nDict(lang);
    const labels = dict.help || {};
    const tabHelps = (adminHelpData && adminHelpData.tabs) || {};

    document.querySelectorAll('.tab-help-box[data-help-tab]').forEach(function (box) {
      const key = box.getAttribute('data-help-tab');
      const data = tabHelps[key] || tabHelps[key.replace(/-/g, '_')];
      clear(box);
      if (!data) return;

      const titleRow = el('div', { className: 'help-title' }, [
        el('span', {}, labels.help_btn || '❓ Help & Instructions'),
        data.view_url ? el('a', {
          href: data.view_url,
          target: '_blank',
          rel: 'noopener',
          style: 'font-size:0.8rem; color:#0369a1; text-decoration:underline;'
        }, labels.view_on_site || 'View on site ↗') : null
      ]);

      const grid = el('div', { className: 'help-grid' });
      const cols = [
        { h: labels.what_it_does || 'What this does', v: (data.what && (data.what[lang] || data.what.en || data.what.si)) || '' },
        { h: labels.how_to_use || 'How to use / Examples', v: (data.examples && (data.examples[lang] || data.examples.en || data.examples.si)) || '' },
        { h: labels.common_mistakes || 'Common mistakes', v: (data.mistakes && (data.mistakes[lang] || data.mistakes.en || data.mistakes.si)) || '' },
        { h: labels.how_to_undo || 'How to undo', v: (data.undo && (data.undo[lang] || data.undo.en || data.undo.si)) || '' }
      ];
      cols.forEach(function (c) {
        if (!c.v) return;
        grid.appendChild(el('div', { className: 'help-col' }, [
          el('h4', {}, c.h),
          el('div', {}, c.v)
        ]));
      });
      box.appendChild(titleRow);
      box.appendChild(grid);
    });
  }

  function updateGlossaryContent() {
    const container = document.getElementById('glossary-modal-content');
    if (!container) return;
    clear(container);
    const lang = getLang();
    const g = (adminHelpData && adminHelpData.glossary) || {};
    const wrap = el('div', { style: 'display:grid; gap:12px;' });
    Object.keys(g).forEach(function (k) {
      const item = g[k];
      const text = (item && (item[lang] || item.en || item.si)) || '';
      wrap.appendChild(el('div', { style: 'background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:10px 14px;' }, [
        el('strong', { style: 'color:#0b2545; text-transform:uppercase; font-size:0.82rem;' }, k + ':'),
        el('div', { style: 'margin-top:4px; color:#334155; font-size:0.86rem;' }, text)
      ]));
    });
    container.appendChild(wrap);
  }

  function updateAdminModeUI() {
    const isAdv = currentAdminMode === 'advanced';
    const badge = document.getElementById('badge-current-mode');
    const btn = document.getElementById('btn-toggle-mode');
    const dict = getI18nDict();
    const t = dict.mode || {};
    if (badge) {
      badge.textContent = isAdv ? (t.advanced_mode || '🔒 Advanced Mode') : (t.simple_mode || '🟢 Simple Mode');
      badge.style.background = isAdv ? '#fef3c7' : '#dcfce7';
      badge.style.color = isAdv ? '#92400e' : '#166534';
      badge.style.borderColor = isAdv ? '#fcd34d' : '#86efac';
    }
    if (btn) {
      btn.textContent = isAdv ? (t.switch_to_simple || '🟢 Back to Simple Mode') : (t.switch_to_advanced || '🔒 Switch to Advanced Mode');
    }
    const mt = document.getElementById('adv-modal-title');
    if (mt && t.warning_title) mt.textContent = t.warning_title;
    const md = document.getElementById('adv-modal-desc');
    if (md && t.warning_desc) md.textContent = t.warning_desc;
    const pl = document.getElementById('adv-modal-passphrase-lbl');
    if (pl && t.passphrase_prompt) pl.textContent = t.passphrase_prompt;
  }

  function initAdminMode() {
    document.body.classList.remove('mode-simple', 'mode-advanced');
    document.body.classList.add('mode-' + currentAdminMode);
    updateAdminModeUI();
  }

  function handleModeToggle() {
    if (window.__ADMIN_DRY_RUN) return;
    if (currentAdminMode === 'simple') {
      const modal = document.getElementById('advanced-mode-modal');
      const passArea = document.getElementById('adv-modal-passphrase-area');
      const passInput = document.getElementById('adv-modal-passphrase-input');
      const requiresPass = hasVault();
      if (passArea) {
        passArea.style.display = requiresPass ? 'block' : 'none';
        if (passInput) passInput.value = '';
      }
      if (modal) modal.style.display = 'flex';
    } else {
      currentAdminMode = 'simple';
      localStorage.setItem('admin_mode', 'simple');
      initAdminMode();
      const activeBtn = document.querySelector('.tabs button.active');
      if (activeBtn && activeBtn.classList.contains('tab-advanced')) {
        switchTab('dashboard');
      }
    }
  }

  /* ===================== Tab Registration & Fault Isolation ===================== */
  function registerTab(tabName, def) {
    window.AdminTabs[tabName] = def || {};
    try {
      if (def && typeof def.onInit === 'function') {
        def.onInit();
      }
    } catch (err) {
      if (window.Diagnostics) {
        window.Diagnostics.reportTabError(tabName, err, 'js/tabs/' + tabName + '.js');
      }
    }
  }

  async function switchTab(tabName, opts) {
    const o = opts || {};
    const targetBtn = document.querySelector('.tabs button[data-tab="' + tabName + '"]');
    if (!o.forceAllow && targetBtn && targetBtn.classList.contains('tab-advanced') && currentAdminMode !== 'advanced') {
      handleModeToggle();
      return;
    }

    document.querySelectorAll('.tabs button[data-tab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tabpanel[data-panel]').forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-panel') === tabName);
    });
    if (targetBtn && !o.noScroll && typeof targetBtn.scrollIntoView === 'function') {
      targetBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    if (window.Diagnostics) {
      window.Diagnostics.renderTabFailureNotice(tabName);
    }

    const mod = window.AdminTabs[tabName];
    if (mod && typeof mod.onOpen === 'function' && !o.skipOnOpen) {
      try {
        await mod.onOpen({ dryRun: !!o.dryRun });
      } catch (err) {
        if (window.Diagnostics) {
          window.Diagnostics.reportTabError(tabName, err, 'js/tabs/' + tabName + '.js');
        }
      }
    }
  }

  /* ===================== Connection & Session ===================== */
  function showEditor() {
    const setupCard = document.getElementById('setup-card');
    const editor = document.getElementById('editor');
    const logoutBtn = document.getElementById('btn-logout');
    if (setupCard) setupCard.style.display = 'none';
    if (editor) editor.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
    updateVaultUI();
    switchTab('dashboard', { forceAllow: true, noScroll: true });
  }

  function loadSavedConfig() {
    const c = ghConfig();
    const ownEl = document.getElementById('in-owner');
    const repoEl = document.getElementById('in-repo');
    const brEl = document.getElementById('in-branch');
    const tokEl = document.getElementById('in-token');
    if (ownEl && c.owner) ownEl.value = c.owner;
    if (repoEl && c.repo) repoEl.value = c.repo;
    if (brEl && c.branch) brEl.value = c.branch;
    if (tokEl && c.token) tokEl.value = c.token;

    if (localStorage.getItem(VAULT_STORAGE_KEY)) {
      if (isVaultLocked()) {
        // Show vault locked notice on login card OR allow browsing dashboard offline
        updateVaultUI();
      } else if (c.owner && c.repo && c.token) {
        showEditor();
      }
    } else if (c.owner && c.repo && c.token) {
      showEditor();
    }
  }

  /* ===================== Action Registry & Delegated Dispatcher ===================== */
  function registerAction(name, fn) {
    actionRegistry[name] = fn;
  }

  function registerActions(map) {
    Object.keys(map).forEach(function (k) {
      actionRegistry[k] = map[k];
    });
  }

  function hasAction(name) {
    return typeof actionRegistry[name] === 'function';
  }

  async function runActionDry(name, targetEl) {
    const fn = actionRegistry[name];
    if (typeof fn !== 'function') throw new Error('Action not registered: ' + name);
    return fn({ dryRun: true, element: targetEl });
  }

  async function dispatchAction(actionName, targetEl, event) {
    if (!actionName) return;
    if (typeof actionRegistry[actionName] === 'function') {
      try {
        await actionRegistry[actionName]({ dryRun: !!window.__ADMIN_DRY_RUN, element: targetEl, event: event });
      } catch (err) {
        if (window.Diagnostics) {
          window.Diagnostics.recordError({
            type: 'error',
            kind: 'ACTION_HANDLER_ERROR',
            message: 'Action "' + actionName + '" threw error: ' + err.message
          });
        }
        toast('Error: ' + err.message, 'err');
      }
    } else {
      if (window.Diagnostics) {
        window.Diagnostics.recordError({
          type: 'error',
          kind: 'UNKNOWN_ACTION',
          message: 'Unknown data-action "' + actionName + '" clicked'
        });
      }
      toast('Unknown action: ' + actionName, 'err');
    }
  }

  // Single global delegated click listener
  document.addEventListener('click', function (e) {
    resetAutoLockTimer();

    // 1. Language buttons
    const langBtn = e.target.closest('.lang-choice-btn[data-lang]');
    if (langBtn) {
      setAdminLang(langBtn.getAttribute('data-lang'));
      return;
    }

    // 2. Tab help buttons
    const helpBtn = e.target.closest('.btn-tab-help[data-for-tab]');
    if (helpBtn) {
      const k = helpBtn.getAttribute('data-for-tab');
      const box = document.querySelector('.tab-help-box[data-help-tab="' + k + '"]');
      if (box) box.classList.toggle('open');
      return;
    }

    // 3. Top navigation tab buttons
    const tabBtn = e.target.closest('.tabs button[data-tab]');
    if (tabBtn) {
      switchTab(tabBtn.getAttribute('data-tab'));
      return;
    }

    // 4. Unified data-action dispatcher
    const actEl = e.target.closest('[data-action]');
    if (actEl) {
      const actionName = actEl.getAttribute('data-action');
      dispatchAction(actionName, actEl, e);
    }
  });

  ['keydown', 'mousemove', 'touchstart'].forEach(function (evName) {
    document.addEventListener(evName, function () {
      resetAutoLockTimer();
    }, { passive: true });
  });

  // Core built-in actions
  registerActions({
    'connect': async function (ctx) {
      if (ctx.dryRun) return;
      const owner = (document.getElementById('in-owner').value || '').trim();
      const repo = (document.getElementById('in-repo').value || '').trim();
      const branch = (document.getElementById('in-branch').value || '').trim() || 'main';
      const token = (document.getElementById('in-token').value || '').trim();
      if (!owner || !repo || !token) {
        setStatus('setup-status', 'Please fill in all fields.', 'err');
        return;
      }
      localStorage.setItem('gh_owner', owner);
      localStorage.setItem('gh_repo', repo);
      localStorage.setItem('gh_branch', branch);
      sessionToken = token;
      if (!localStorage.getItem(VAULT_STORAGE_KEY)) {
        localStorage.setItem(LEGACY_TOKEN_KEY, token);
        vaultUnlockedFlag = true;
      }
      setStatus('setup-status', 'Checking access…', 'info');
      try {
        await ghGetFile('content/common.json');
        setStatus('setup-status', 'Connected successfully.', 'ok');
        showEditor();
      } catch (err) {
        setStatus('setup-status', 'Could not access repository: ' + err.message, 'err');
      }
    },
    'logout': async function (ctx) {
      if (ctx.dryRun) return;
      const ok = await confirmDialog({
        title: 'Log Out & Clear Session',
        message: 'Clear saved repository details and token/vault session from this browser?',
        confirmLabel: 'Log out',
        danger: true
      });
      if (!ok) return;
      ['gh_owner', 'gh_repo', 'gh_branch', LEGACY_TOKEN_KEY, VAULT_STORAGE_KEY, LEGACY_PASSPHRASE_KEY].forEach(function (k) {
        localStorage.removeItem(k);
      });
      sessionToken = '';
      location.reload();
    },
    'browse-offline': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('setup-card').style.display = 'none';
      document.getElementById('editor').style.display = 'block';
      switchTab('dashboard', { forceAllow: true });
    },
    'glossary-open': function (ctx) {
      if (ctx.dryRun) return;
      updateGlossaryContent();
      document.getElementById('glossary-modal').style.display = 'flex';
    },
    'glossary-close': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('glossary-modal').style.display = 'none';
    },
    'toggle-mode': function (ctx) {
      if (ctx.dryRun) return;
      handleModeToggle();
    },
    'adv-modal-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('advanced-mode-modal').style.display = 'none';
    },
    'adv-modal-confirm': async function (ctx) {
      if (ctx.dryRun) return;
      if (hasVault()) {
        const inputPass = (document.getElementById('adv-modal-passphrase-input').value || '').trim();
        try {
          await unlockVault(inputPass);
        } catch (_) {
          const lang = getLang();
          toast(lang === 'si' ? 'ඇතුළත් කළ Passphrase වැරදියි!' : (lang === 'ta' ? 'உள்ளிடப்பட்ட Passphrase தவறானது!' : 'Incorrect Passphrase entered!'), 'err');
          return;
        }
      }
      document.getElementById('advanced-mode-modal').style.display = 'none';
      currentAdminMode = 'advanced';
      localStorage.setItem('admin_mode', 'advanced');
      initAdminMode();
    },
    'open-diagnostics': function (ctx) {
      if (ctx.dryRun) return;
      window.Diagnostics && window.Diagnostics.openModal();
    },
    'close-diagnostics': function (ctx) {
      if (ctx.dryRun) return;
      window.Diagnostics && window.Diagnostics.closeModal();
    },
    'run-selftest': function (ctx) {
      if (ctx.dryRun) return;
      window.Diagnostics && window.Diagnostics.runSelfTest();
    },
    'clear-diag-log': function (ctx) {
      if (ctx.dryRun) return;
      window.Diagnostics && window.Diagnostics.clearErrors();
    },
    'copy-diag-report': function (ctx) {
      if (ctx.dryRun) return;
      window.Diagnostics && window.Diagnostics.copyReport('diag-copy-status');
    },
    'open-vault-modal': function (ctx) {
      if (ctx.dryRun) return;
      openVaultModal();
    },
    'vault-close': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('vault-modal').style.display = 'none';
    },
    'vault-create': async function (ctx) {
      if (ctx.dryRun) return;
      const p1 = (document.getElementById('vault-new-pass').value || '').trim();
      const p2 = (document.getElementById('vault-new-pass-confirm').value || '').trim();
      const statusEl = document.getElementById('vault-modal-status');
      if (p1.length < 4) {
        setStatus(statusEl, 'Passphrase must be at least 4 characters.', 'err');
        return;
      }
      if (p1 !== p2) {
        setStatus(statusEl, 'Passphrases do not match.', 'err');
        return;
      }
      try {
        await createVault(p1);
        setStatus(statusEl, '🔐 Encrypted Passphrase Vault created & active!', 'ok');
        toast('Passphrase Vault created successfully.', 'ok');
        setTimeout(function () {
          document.getElementById('vault-modal').style.display = 'none';
        }, 700);
        if (window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) window.AdminTabs.dashboard.onOpen();
      } catch (err) {
        setStatus(statusEl, err.message, 'err');
      }
    },
    'vault-unlock': async function (ctx) {
      if (ctx.dryRun) return;
      const p = (document.getElementById('vault-unlock-pass').value || '').trim();
      const statusEl = document.getElementById('vault-modal-status');
      try {
        await unlockVault(p);
        setStatus(statusEl, '🔓 Vault unlocked!', 'ok');
        toast('Vault unlocked.', 'ok');
        document.getElementById('vault-modal').style.display = 'none';
        const c = ghConfig();
        if (c.owner && c.repo && c.token) showEditor();
      } catch (err) {
        setStatus(statusEl, err.message, 'err');
      }
    },
    'vault-lock': function (ctx) {
      if (ctx.dryRun) return;
      lockVault('🔒 Vault locked.');
      const m = document.getElementById('vault-modal');
      if (m && m.style.display === 'flex') openVaultModal();
    },
    'vault-autolock-save': function (ctx) {
      if (ctx.dryRun) return;
      const mins = document.getElementById('vault-autolock-mins')?.value || 15;
      setAutoLockMinutes(mins);
      toast('Auto-lock timer updated to ' + mins + ' minute(s).', 'ok');
    },
    'vault-remove': async function (ctx) {
      if (ctx.dryRun) return;
      const ok = await confirmDialog({
        title: 'Remove Passphrase Vault?',
        message: 'Disable encrypted passphrase vault protection on this browser?',
        confirmLabel: 'Remove Vault',
        danger: true
      });
      if (!ok) return;
      removeVault();
      document.getElementById('vault-modal').style.display = 'none';
      toast('Vault protection removed.', 'info');
      if (window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) window.AdminTabs.dashboard.onOpen();
    },
    'passphrase-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('passphrase-modal').style.display = 'none';
    },
    'passphrase-save': async function (ctx) {
      if (ctx.dryRun) return;
      const val = (document.getElementById('passphrase-input').value || '').trim();
      if (val) {
        try {
          await createVault(val);
          toast('Passphrase Vault configured and active.', 'ok');
        } catch (err) {
          toast(err.message, 'err');
          return;
        }
      } else {
        removeVault();
        toast('Passphrase removed.', 'info');
      }
      document.getElementById('passphrase-modal').style.display = 'none';
      if (window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) window.AdminTabs.dashboard.onOpen();
    },
    'ai-key-cancel': function (ctx) {
      if (ctx.dryRun) return;
      document.getElementById('ai-key-modal').style.display = 'none';
    },
    'ai-key-save': function (ctx) {
      if (ctx.dryRun) return;
      const val = (document.getElementById('ai-key-input').value || '').trim();
      if (val) {
        localStorage.setItem('gemini_api_key', val);
        toast('Gemini API key stored safely in browser local storage.', 'ok');
      } else {
        localStorage.removeItem('gemini_api_key');
        toast('Gemini API key cleared.', 'info');
      }
      document.getElementById('ai-key-modal').style.display = 'none';
      if (window.AdminTabs.dashboard && window.AdminTabs.dashboard.onOpen) window.AdminTabs.dashboard.onOpen();
    },
    'generic-confirm-cancel': function (ctx) {
      if (ctx.dryRun) return;
      resolveGenericConfirm(false);
    },
    'generic-confirm-ok': function (ctx) {
      if (ctx.dryRun) return;
      resolveGenericConfirm(true);
    },
    'safety-modal-cancel': function (ctx) {
      if (ctx.dryRun) return;
      resolveSafetyConfirm(false);
    },
    'safety-modal-confirm': function (ctx) {
      if (ctx.dryRun) return;
      resolveSafetyConfirm(true);
    }
  });

  // Escape key closes open non-essential modals
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      ['import-confirm-modal', 'restore-confirm-modal', 'glossary-modal', 'passphrase-modal', 'ai-key-modal', 'vault-modal', 'advanced-mode-modal', 'ai-diff-modal'].forEach(function (id) {
        const m = document.getElementById(id);
        if (m) m.style.display = 'none';
      });
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    initAdminMode();
    loadSavedConfig();
    loadRemoteI18nAndHelp();
    updateVaultUI();
    // Fault isolation: verify every declared tab registered its module cleanly
    document.querySelectorAll('.tabs button[data-tab]').forEach(function (btn) {
      const tabName = btn.getAttribute('data-tab');
      if (tabName && (!window.AdminTabs || !window.AdminTabs[tabName])) {
        if (window.Diagnostics) {
          window.Diagnostics.reportTabError(
            tabName,
            new Error('Tab module failed to load or threw an error during initialization.'),
            'js/tabs/' + tabName + '.js'
          );
        }
      }
    });
  });

  window.AdminCore = {
    el: el,
    clear: clear,
    escHtml: escHtml,
    setStatus: setStatus,
    toast: toast,
    confirmDialog: confirmDialog,
    showSafetyConfirmation: showSafetyConfirmation,
    state: sharedState,
    // Vault
    createVault: createVault,
    unlockVault: unlockVault,
    lockVault: lockVault,
    removeVault: removeVault,
    hasVault: hasVault,
    isVaultLocked: isVaultLocked,
    openVaultModal: openVaultModal,
    setAutoLockMinutes: setAutoLockMinutes,
    // GitHub API
    ghConfig: ghConfig,
    ghHeaders: ghHeaders,
    ghGetFile: ghGetFile,
    ghGetFileAtRef: ghGetFileAtRef,
    ghPutFile: ghPutFile,
    ghPutBinaryFile: ghPutBinaryFile,
    ghDeleteFile: ghDeleteFile,
    ghListCommits: ghListCommits,
    saveJSONFile: saveJSONFile,
    ghGetTree: ghGetTree,
    ghGetRef: ghGetRef,
    ghGetCommit: ghGetCommit,
    ghCreateBlob: ghCreateBlob,
    ghCreateTree: ghCreateTree,
    ghCreateCommit: ghCreateCommit,
    ghUpdateRef: ghUpdateRef,
    ghCreateBranch: ghCreateBranch,
    ghListBranches: ghListBranches,
    isProtectedPath: isProtectedPath,
    // Utils
    isBinaryFile: isBinaryFile,
    computeGitBlobSha: computeGitBlobSha,
    arrayBufferToBase64: arrayBufferToBase64,
    readFileAsArrayBuffer: readFileAsArrayBuffer,
    compressImageFile: compressImageFile,
    formatBytes: formatBytes,
    generateBackupBranchName: generateBackupBranchName,
    // Mode & i18n
    getLang: getLang,
    setAdminLang: setAdminLang,
    getI18nDict: getI18nDict,
    getMode: function () { return currentAdminMode; },
    handleModeToggle: handleModeToggle,
    openPassphraseModal: function () {
      const m = document.getElementById('passphrase-modal');
      const inp = document.getElementById('passphrase-input');
      if (inp) inp.value = '';
      if (m) m.style.display = 'flex';
    },
    openAiKeyModal: function () {
      const m = document.getElementById('ai-key-modal');
      const inp = document.getElementById('ai-key-input');
      if (inp) inp.value = localStorage.getItem('gemini_api_key') || '';
      if (m) m.style.display = 'flex';
    },
    // Tabs & Action Dispatch
    registerTab: registerTab,
    switchTab: switchTab,
    registerAction: registerAction,
    registerActions: registerActions,
    hasAction: hasAction,
    runActionDry: runActionDry,
    dispatchAction: dispatchAction
  };

  window.switchTab = switchTab;
})();
