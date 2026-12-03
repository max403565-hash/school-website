(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  const THEME_VAR_META = {
    primary: { label: 'Primary Brand Color', desc: 'Main school color (buttons, headings, highlights)' },
    'primary-dark': { label: 'Primary Dark', desc: 'Hover & active state for primary elements' },
    'primary-light': { label: 'Primary Light', desc: 'Lighter tint of primary color' },
    'primary-subtle': { label: 'Primary Subtle Tint', desc: 'Light background for badges and alert tags' },
    gold: { label: 'Gold / Accent Color', desc: 'Sri Lankan gold for crest details and CTAs' },
    'gold-dark': { label: 'Gold Dark', desc: 'Border and hover tone for gold elements' },
    'gold-light': { label: 'Gold Light', desc: 'Lighter gold tint' },
    'gold-subtle': { label: 'Gold Subtle Tint', desc: 'Light gold/cream background tint' },
    navy: { label: 'Navy Blue (Header/Hero)', desc: 'Header bar, hero sections, and footer' },
    'navy-light': { label: 'Navy Light', desc: 'Subheaders, badges, and card accents' },
    'bg-page': { label: 'Page Background', desc: 'Overall body background color' },
    'bg-card': { label: 'Card Background', desc: 'Background color for cards, panels, and modals' },
    'bg-subtle': { label: 'Subtle Background', desc: 'Alternating table rows and secondary sections' },
    'text-main': { label: 'Main Text', desc: 'Body and primary heading typography color' },
    'text-muted': { label: 'Muted Text', desc: 'Secondary typography, subtitles, and dates' },
    'text-inverse': { label: 'Inverse Text', desc: 'Text color on dark backgrounds (#ffffff)' },
    border: { label: 'Border Color', desc: 'Divider lines, card borders, and input outlines' },
    'border-focus': { label: 'Focus Border Color', desc: 'Highlight border for focused input fields' }
  };

  let themeRawCss = '';
  let themeCssSha = null;
  let themeCurrentColors = {};
  let themeCssLoaded = false;

  function normalizeHexColor(val) {
    const s = String(val || '').trim();
    if (s.charAt(0) === '#') {
      if (s.length === 4) return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
      if (s.length === 7) return s;
    }
    return '#000000';
  }

  function updateThemePreview() {
    const box = document.getElementById('theme-preview-box');
    if (!box) return;
    Object.keys(themeCurrentColors).forEach(function (k) {
      box.style.setProperty('--' + k, themeCurrentColors[k]);
    });
  }

  function renderThemeControls() {
    const controlsEl = document.getElementById('theme-controls');
    if (!controlsEl) return;
    clear(controlsEl);

    const keys = Object.keys(themeCurrentColors);
    if (!keys.length) {
      controlsEl.appendChild(el('div', { className: 'muted' }, 'No color variables detected in :root.'));
      return;
    }

    keys.forEach(function (key) {
      const val = themeCurrentColors[key];
      const meta = THEME_VAR_META[key] || { label: '--' + key, desc: '' };
      const hexNorm = normalizeHexColor(val);
      const isHex = /^#[0-9a-fA-F]{3,6}$/i.test(String(val).trim());

      const colorInp = isHex ? el('input', {
        type: 'color',
        value: hexNorm,
        style: 'width:36px; height:36px; padding:1px; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;'
      }) : null;

      const textInp = el('input', {
        type: 'text',
        value: val,
        maxlength: '24',
        style: 'width:92px; font-family:monospace; font-size:0.85rem; padding:6px 8px; text-align:center; border:1px solid #cbd5e1; border-radius:4px;'
      });

      if (colorInp) {
        colorInp.addEventListener('input', function () {
          themeCurrentColors[key] = colorInp.value;
          textInp.value = colorInp.value;
          updateThemePreview();
        });
      }
      textInp.addEventListener('input', function () {
        const v = textInp.value.trim();
        themeCurrentColors[key] = v;
        if (colorInp && /^#[0-9a-fA-F]{6}$/i.test(v)) {
          colorInp.value = v;
        }
        updateThemePreview();
      });

      controlsEl.appendChild(el('div', {
        style: 'background:#fff; border:1px solid #e2e8f0; border-radius:6px; padding:10px 12px; display:flex; align-items:center; gap:12px; justify-content:space-between;'
      }, [
        el('div', { style: 'flex:1; min-width:140px;' }, [
          el('div', { style: 'font-weight:700; font-size:0.85rem; color:#0f172a;' }, meta.label),
          el('div', { style: 'font-family:monospace; font-size:0.75rem; color:#64748b;' }, '--' + key),
          meta.desc ? el('div', { className: 'muted', style: 'font-size:0.72rem; margin-top:2px;' }, meta.desc) : null
        ]),
        el('div', { style: 'display:flex; align-items:center; gap:8px;' }, [colorInp, textInp])
      ]));
    });
  }

  async function loadThemeTab(ctx) {
    const controlsEl = document.getElementById('theme-controls');
    if (controlsEl && !(ctx && ctx.dryRun)) {
      clear(controlsEl);
      controlsEl.appendChild(el('div', { className: 'muted' }, 'Loading css/style.css…'));
    }
    core.setStatus('theme-status', '', 'info');

    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token && !(ctx && ctx.dryRun)) {
        const file = await core.ghGetFile('css/style.css');
        if (file) {
          themeRawCss = file.content;
          themeCssSha = file.sha;
        }
      }
      if (!themeRawCss) {
        const localRes = await fetch('../css/style.css');
        if (!localRes.ok) throw new Error('Could not load css/style.css');
        themeRawCss = await localRes.text();
        themeCssSha = null;
      }

      const rootMatch = themeRawCss.match(/:root\s*\{([\s\S]*?)\}/);
      if (!rootMatch) throw new Error(':root selector not found in css/style.css');

      const rootBlock = rootMatch[1];
      themeCurrentColors = {};
      const varRegex = /--([a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
      let match;
      while ((match = varRegex.exec(rootBlock)) !== null) {
        const key = match[1];
        const rawVal = match[2].trim().split('/*')[0].trim();
        if (THEME_VAR_META[key] || rawVal.charAt(0) === '#') {
          themeCurrentColors[key] = rawVal;
        }
      }

      if (!(ctx && ctx.dryRun)) {
        renderThemeControls();
        updateThemePreview();
      }
      themeCssLoaded = true;
    } catch (err) {
      if (controlsEl) {
        clear(controlsEl);
        controlsEl.appendChild(el('div', { className: 'status err' }, 'Error loading stylesheet: ' + err.message));
      }
    }
  }

  core.registerActions({
    'theme-reload': async function (ctx) {
      if (ctx.dryRun) return;
      const ok = await core.confirmDialog({
        title: 'Reload Theme Colors?',
        message: 'Discard unsaved theme changes and reload variables from css/style.css?',
        confirmLabel: 'Reload'
      });
      if (ok) await loadThemeTab();
    },
    'theme-save': async function (ctx) {
      if (ctx.dryRun) return;
      if (!Object.keys(themeCurrentColors).length) {
        core.setStatus('theme-status', 'No theme colors loaded.', 'err');
        return;
      }
      const ok = await core.confirmDialog({
        title: 'Save & Publish Theme Colors?',
        message: 'Update :root CSS variables in css/style.css? Previous versions remain recoverable via Version History.',
        confirmLabel: 'Save & Publish'
      });
      if (!ok) return;

      core.setStatus('theme-status', 'Saving theme colors to GitHub…', 'info');
      try {
        let latestContent = themeRawCss;
        let sha = themeCssSha;
        try {
          const check = await core.ghGetFile('css/style.css');
          if (check && check.content) {
            latestContent = check.content;
            sha = check.sha;
          }
        } catch (_) {}

        const rootRegex = /(:root\s*\{)([\s\S]*?)(\})/;
        const match = latestContent.match(rootRegex);
        if (!match) throw new Error('Could not find :root block in css/style.css');

        let updatedRoot = match[2];
        Object.keys(themeCurrentColors).forEach(function (key) {
          const newVal = themeCurrentColors[key];
          const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const varLineRegex = new RegExp('(--' + escapedKey + '\\s*:\\s*)([^;]+)(;)', 'g');
          if (varLineRegex.test(updatedRoot)) {
            updatedRoot = updatedRoot.replace(varLineRegex, '$1' + newVal + '$3');
          } else {
            updatedRoot += '\n  --' + key + ': ' + newVal + ';';
          }
        });

        const newCss = latestContent.replace(rootRegex, match[1] + updatedRoot + match[3]);
        const result = await core.ghPutFile('css/style.css', newCss, 'Update theme colors via Theme Editor', sha);
        if (result && result.content && result.content.sha) themeCssSha = result.content.sha;
        themeRawCss = newCss;

        core.setStatus('theme-status', 'Theme colors saved to css/style.css!', 'ok');
        core.toast('Theme colors saved.', 'ok');
      } catch (err) {
        core.setStatus('theme-status', 'Failed to save theme colors: ' + err.message, 'err');
      }
    }
  });

  core.registerTab('theme', {
    requiredIds: ['theme-reload', 'theme-controls', 'theme-preview-box', 'theme-save-btn', 'theme-status'],
    onOpen: function (ctx) {
      if (!themeCssLoaded || !(ctx && ctx.dryRun)) return loadThemeTab(ctx);
    }
  });
})();
