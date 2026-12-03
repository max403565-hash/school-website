(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let menuData = [];
  let menuSha = null;
  let customPagesIndex = [];

  const STANDARD_PAGES = [
    { label: 'Home Page', href: 'index.html' },
    { label: 'About Us', href: 'about.html' },
    { label: 'Academics', href: 'academic.html' },
    { label: 'Student Life', href: 'student-life.html' },
    { label: 'Gallery', href: 'gallery.html' },
    { label: 'News & Events', href: 'news.html' },
    { label: 'Notices & Calendar', href: 'notices.html' },
    { label: 'Admissions', href: 'admissions.html' },
    { label: 'Downloads', href: 'downloads.html' },
    { label: 'SDS & Parents', href: 'sds-parents.html' },
    { label: 'Contact Us', href: 'contact.html' }
  ];

  function renderMenuItemsTree() {
    const treeEl = document.getElementById('menu-items-tree');
    if (!treeEl) return;
    clear(treeEl);

    if (!menuData || menuData.length === 0) {
      treeEl.appendChild(el('div', { className: 'muted' }, 'Menu is empty. Add a Home link to start.'));
      return;
    }

    menuData.forEach(function (item, idx) {
      const isHome = item.id === 'home' || item.href === 'index.html';
      const isVisible = item.visible !== false;
      const isGroup = Array.isArray(item.children);

      if (isGroup) {
        const childrenBox = el('div', { className: 'menu-children-list' });
        if (!item.children.length) {
          childrenBox.appendChild(el('div', { className: 'muted', style: 'padding:6px 0;' }, 'No items inside this group yet.'));
        } else {
          item.children.forEach(function (c, cIdx) {
            childrenBox.appendChild(el('div', { className: 'menu-item-box', style: 'margin-bottom:6px; background:#fff;' }, [
              el('div', {}, [
                el('div', { style: 'display:flex; align-items:center; gap:8px;' }, [
                  el('strong', { style: 'color:#0b2545;' }, (c.label && c.label.en) || c.id || ''),
                  el('span', { className: 'muted', style: 'font-family:monospace; font-size:0.75rem;' }, c.href || ''),
                  c.visible === false ? el('span', { style: 'color:#92400e; font-size:0.7rem; font-weight:700;' }, '(HIDDEN)') : null
                ]),
                el('div', { style: 'font-size:0.8rem; color:#64748b; margin-top:2px;' },
                  'සිං: ' + ((c.label && c.label.si) || '') + ' · த: ' + ((c.label && c.label.ta) || ''))
              ]),
              el('div', { style: 'display:flex; gap:4px; align-items:center;' }, [
                el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-child-move', 'data-gidx': String(idx), 'data-cidx': String(cIdx), 'data-dir': '-1', disabled: cIdx === 0, style: 'padding:3px 8px; font-size:0.75rem;' }, '▲'),
                el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-child-move', 'data-gidx': String(idx), 'data-cidx': String(cIdx), 'data-dir': '1', disabled: cIdx === item.children.length - 1, style: 'padding:3px 8px; font-size:0.75rem;' }, '▼'),
                el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-child-toggle', 'data-gidx': String(idx), 'data-cidx': String(cIdx), style: 'padding:3px 8px; font-size:0.75rem;' }, c.visible === false ? 'Show' : 'Hide'),
                el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-item-edit', 'data-idx': String(idx), 'data-cidx': String(cIdx), style: 'padding:3px 8px; font-size:0.75rem;' }, '✏️'),
                el('button', { type: 'button', className: 'danger', 'data-action': 'menu-child-del', 'data-gidx': String(idx), 'data-cidx': String(cIdx), style: 'padding:3px 8px; font-size:0.75rem;' }, '🗑️')
              ])
            ]));
          });
        }
        childrenBox.appendChild(el('button', {
          type: 'button',
          className: 'secondary',
          'data-action': 'menu-child-add',
          'data-gidx': String(idx),
          style: 'font-size:0.78rem; padding:4px 10px; margin-top:6px;'
        }, '+ Add Link to this Group'));

        treeEl.appendChild(el('div', { className: 'menu-group-box' }, [
          el('div', { className: 'menu-group-header' }, [
            el('div', {}, [
              el('strong', { style: 'font-size:1rem; color:#0b2545;' }, '📂 Group: ' + ((item.label && item.label.en) || item.id || '')),
              !isVisible ? el('span', { style: 'color:#92400e; font-size:0.75rem; font-weight:700; margin-left:8px;' }, '(GROUP HIDDEN)') : null,
              el('div', { style: 'font-size:0.8rem; color:#64748b; margin-top:2px;' },
                'සිං: ' + ((item.label && item.label.si) || '') + ' · த: ' + ((item.label && item.label.ta) || ''))
            ]),
            el('div', { style: 'display:flex; gap:4px; align-items:center;' }, [
              el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-move', 'data-idx': String(idx), 'data-dir': '-1', disabled: idx === 0, style: 'padding:4px 8px; font-size:0.75rem;' }, '▲ Up'),
              el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-move', 'data-idx': String(idx), 'data-dir': '1', disabled: idx === menuData.length - 1, style: 'padding:4px 8px; font-size:0.75rem;' }, '▼ Down'),
              el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-toggle', 'data-idx': String(idx), style: 'padding:4px 8px; font-size:0.75rem;' }, isVisible ? 'Hide Group' : 'Show Group'),
              el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-group-edit', 'data-idx': String(idx), style: 'padding:4px 8px; font-size:0.75rem;' }, '✏️ Edit Group'),
              el('button', { type: 'button', className: 'danger', 'data-action': 'menu-top-del', 'data-idx': String(idx), style: 'padding:4px 8px; font-size:0.75rem;' }, '🗑️ Delete Group')
            ])
          ]),
          childrenBox
        ]));
      } else {
        treeEl.appendChild(el('div', { className: 'menu-item-box' }, [
          el('div', {}, [
            el('div', { style: 'display:flex; align-items:center; gap:8px;' }, [
              el('strong', { style: 'color:#0b2545; font-size:0.95rem;' }, (item.label && item.label.en) || item.id || ''),
              el('span', { className: 'muted', style: 'font-family:monospace; font-size:0.8rem;' }, item.href || ''),
              isHome ? el('span', { style: 'background:#e8f5e9; color:#1b5e20; font-size:0.75rem; font-weight:700; padding:2px 6px; border-radius:4px;' }, '🏠 Home (Required)') : null,
              !isVisible ? el('span', { style: 'color:#92400e; font-size:0.75rem; font-weight:700;' }, '(HIDDEN)') : null
            ]),
            el('div', { style: 'font-size:0.8rem; color:#64748b; margin-top:2px;' },
              'සිං: ' + ((item.label && item.label.si) || '') + ' · த: ' + ((item.label && item.label.ta) || ''))
          ]),
          el('div', { style: 'display:flex; gap:4px; align-items:center;' }, [
            el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-move', 'data-idx': String(idx), 'data-dir': '-1', disabled: idx === 0, style: 'padding:4px 8px; font-size:0.75rem;' }, '▲ Up'),
            el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-move', 'data-idx': String(idx), 'data-dir': '1', disabled: idx === menuData.length - 1, style: 'padding:4px 8px; font-size:0.75rem;' }, '▼ Down'),
            el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-top-toggle', 'data-idx': String(idx), style: 'padding:4px 8px; font-size:0.75rem;' }, isVisible ? 'Hide' : 'Show'),
            el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-item-edit', 'data-idx': String(idx), style: 'padding:4px 8px; font-size:0.75rem;' }, '✏️ Edit'),
            el('button', { type: 'button', className: 'danger', 'data-action': 'menu-top-del', 'data-idx': String(idx), disabled: isHome, title: isHome ? 'Home cannot be deleted' : 'Delete item', style: 'padding:4px 8px; font-size:0.75rem;' }, '🗑️')
          ])
        ]));
      }
    });
  }

  let activeMenuSaveCb = null;

  function showMenuItemModal(title, currentObj, onSave) {
    const existing = document.getElementById('menu-edit-modal');
    if (existing) existing.remove();
    activeMenuSaveCb = onSave;

    const inpEn = el('input', { type: 'text', id: 'm-inp-en', value: (currentObj.label && currentObj.label.en) || '', placeholder: 'e.g. Science Club' });
    const inpSi = el('input', { type: 'text', id: 'm-inp-si', value: (currentObj.label && currentObj.label.si) || '', placeholder: 'e.g. විද්‍යා සංගමය' });
    const inpTa = el('input', { type: 'text', id: 'm-inp-ta', value: (currentObj.label && currentObj.label.ta) || '', placeholder: 'e.g. விஞ்ஞான சங்கம்' });
    const inpVis = el('input', { type: 'checkbox', id: 'm-inp-visible', checked: currentObj.visible !== false });

    const bodyNodes = [
      el('div', { style: 'display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;' }, [
        el('h3', { style: 'margin:0; color:#0b2545;' }, title),
        el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-modal-close', style: 'font-size:0.85rem; padding:4px 8px;' }, '✕')
      ]),
      el('div', {}, [el('label', {}, 'Label in English *'), inpEn]),
      el('div', {}, [el('label', {}, 'Label in Sinhala *'), inpSi]),
      el('div', {}, [el('label', {}, 'Label in Tamil *'), inpTa])
    ];

    if (!currentObj.isGroup) {
      const inpHref = el('input', { type: 'text', id: 'm-inp-href', value: currentObj.href || '', placeholder: 'e.g. index.html or page.html?p=science-club' });
      const quickSelect = el('select', { id: 'm-quick-link', style: 'margin-bottom:8px;' }, [
        el('option', { value: '' }, '-- Quick select page or pick custom --')
      ]);
      const optCore = el('optgroup', { label: 'Core School Pages' });
      STANDARD_PAGES.forEach(function (sp) {
        optCore.appendChild(el('option', { value: sp.href }, sp.label + ' (' + sp.href + ')'));
      });
      quickSelect.appendChild(optCore);
      if (customPagesIndex && customPagesIndex.length) {
        const optCustom = el('optgroup', { label: 'Custom Pages' });
        customPagesIndex.forEach(function (p) {
          optCustom.appendChild(el('option', { value: 'page.html?p=' + p.slug }, 'Custom Page: ' + ((p.title && p.title.en) || p.slug)));
        });
        quickSelect.appendChild(optCustom);
      }
      quickSelect.addEventListener('change', function () {
        if (quickSelect.value) inpHref.value = quickSelect.value;
      });
      bodyNodes.push(el('div', { style: 'margin-top:12px;' }, [
        el('label', {}, 'Choose Link Destination:'),
        quickSelect,
        el('label', { style: 'margin-top:4px;' }, 'Link URL / Relative Path *'),
        inpHref
      ]));
    }

    bodyNodes.push(el('div', { style: 'margin-top:12px;' }, [
      el('label', { style: 'display:flex; align-items:center; gap:8px; cursor:pointer;' }, [
        inpVis,
        el('span', {}, 'Visible in public menu')
      ])
    ]));

    bodyNodes.push(el('div', { style: 'margin-top:16px; display:flex; gap:8px; justify-content:flex-end;' }, [
      el('button', { type: 'button', className: 'secondary', 'data-action': 'menu-modal-close' }, 'Cancel'),
      el('button', { type: 'button', 'data-action': 'menu-modal-save', style: 'background:#16a34a; color:#fff;' }, 'Save Item')
    ]));

    const modal = el('div', { id: 'menu-edit-modal', className: 'modal-overlay', style: 'display:flex;' }, [
      el('div', { className: 'modal-card' }, bodyNodes)
    ]);
    document.body.appendChild(modal);
  }

  async function loadMenuTab(ctx) {
    const treeEl = document.getElementById('menu-items-tree');
    if (!treeEl) return;
    clear(treeEl);
    treeEl.appendChild(el('div', { className: 'muted' }, 'Loading navigation menu…'));
    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/menu.json');
        menuData = file ? JSON.parse(file.content) : [];
        menuSha = file ? file.sha : null;
        if (!customPagesIndex.length) {
          const cf = await core.ghGetFile('content/custom-pages.json');
          if (cf) customPagesIndex = JSON.parse(cf.content);
        }
      } else {
        const r1 = await fetch('../content/menu.json');
        menuData = r1.ok ? await r1.json() : [];
        const r2 = await fetch('../content/custom-pages.json');
        customPagesIndex = r2.ok ? await r2.json() : [];
      }
      if (!ctx || !ctx.dryRun) renderMenuItemsTree();
    } catch (err) {
      clear(treeEl);
      treeEl.appendChild(el('div', { className: 'status err' }, 'Failed to load menu: ' + err.message));
    }
  }

  core.registerActions({
    'menu-refresh': function (ctx) { return loadMenuTab(ctx); },
    'menu-add-link': function (ctx) {
      if (ctx.dryRun) return;
      showMenuItemModal('Add Top-Level Link', { visible: true }, function (res) {
        const id = res.label.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('item-' + Date.now());
        menuData.push({ id: id, href: res.href, label: res.label, visible: res.visible });
        renderMenuItemsTree();
      });
    },
    'menu-add-group': function (ctx) {
      if (ctx.dryRun) return;
      showMenuItemModal('Add Dropdown Group (e.g. More)', { isGroup: true, visible: true }, function (res) {
        const id = res.label.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('group-' + Date.now());
        menuData.push({ id: id, label: res.label, visible: res.visible, children: [] });
        renderMenuItemsTree();
      });
    },
    'menu-top-move': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const dir = parseInt(ctx.element.getAttribute('data-dir'), 10);
      const target = idx + dir;
      if (target < 0 || target >= menuData.length) return;
      const tmp = menuData[idx];
      menuData[idx] = menuData[target];
      menuData[target] = tmp;
      renderMenuItemsTree();
    },
    'menu-child-move': function (ctx) {
      if (ctx.dryRun) return;
      const g = parseInt(ctx.element.getAttribute('data-gidx'), 10);
      const c = parseInt(ctx.element.getAttribute('data-cidx'), 10);
      const dir = parseInt(ctx.element.getAttribute('data-dir'), 10);
      const grp = menuData[g];
      if (!grp || !grp.children) return;
      const target = c + dir;
      if (target < 0 || target >= grp.children.length) return;
      const tmp = grp.children[c];
      grp.children[c] = grp.children[target];
      grp.children[target] = tmp;
      renderMenuItemsTree();
    },
    'menu-top-toggle': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      menuData[idx].visible = menuData[idx].visible === false;
      renderMenuItemsTree();
    },
    'menu-child-toggle': function (ctx) {
      if (ctx.dryRun) return;
      const g = parseInt(ctx.element.getAttribute('data-gidx'), 10);
      const c = parseInt(ctx.element.getAttribute('data-cidx'), 10);
      if (menuData[g] && menuData[g].children && menuData[g].children[c]) {
        menuData[g].children[c].visible = menuData[g].children[c].visible === false;
        renderMenuItemsTree();
      }
    },
    'menu-top-del': async function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const item = menuData[idx];
      if (!item) return;
      if (item.id === 'home' || item.href === 'index.html') {
        core.toast('The Home menu item is required and cannot be deleted.', 'err');
        return;
      }
      const ok = await core.confirmDialog({
        title: 'Delete Menu Item?',
        message: 'Remove "' + ((item.label && item.label.en) || item.id) + '" from the navigation menu?',
        confirmLabel: 'Remove',
        danger: true
      });
      if (!ok) return;
      menuData.splice(idx, 1);
      renderMenuItemsTree();
    },
    'menu-child-del': async function (ctx) {
      if (ctx.dryRun) return;
      const g = parseInt(ctx.element.getAttribute('data-gidx'), 10);
      const c = parseInt(ctx.element.getAttribute('data-cidx'), 10);
      const ok = await core.confirmDialog({
        title: 'Remove Link?',
        message: 'Remove this link from the dropdown group?',
        confirmLabel: 'Remove',
        danger: true
      });
      if (!ok) return;
      menuData[g].children.splice(c, 1);
      renderMenuItemsTree();
    },
    'menu-item-edit': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const cAttr = ctx.element.getAttribute('data-cidx');
      const target = (cAttr !== null && cAttr !== '') ? menuData[idx].children[parseInt(cAttr, 10)] : menuData[idx];
      if (!target) return;
      showMenuItemModal('Edit Link: ' + ((target.label && target.label.en) || ''), {
        label: target.label,
        href: target.href,
        visible: target.visible !== false
      }, function (res) {
        target.label = res.label;
        target.href = res.href;
        target.visible = res.visible;
        renderMenuItemsTree();
      });
    },
    'menu-group-edit': function (ctx) {
      if (ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      const target = menuData[idx];
      if (!target) return;
      showMenuItemModal('Edit Dropdown Group: ' + ((target.label && target.label.en) || ''), {
        label: target.label,
        isGroup: true,
        visible: target.visible !== false
      }, function (res) {
        target.label = res.label;
        target.visible = res.visible;
        renderMenuItemsTree();
      });
    },
    'menu-child-add': function (ctx) {
      if (ctx.dryRun) return;
      const g = parseInt(ctx.element.getAttribute('data-gidx'), 10);
      const grp = menuData[g];
      if (!grp) return;
      showMenuItemModal('Add Link to "' + ((grp.label && grp.label.en) || 'Group') + '"', { visible: true }, function (res) {
        grp.children = grp.children || [];
        const id = res.label.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('child-' + Date.now());
        grp.children.push({ id: id, href: res.href, label: res.label, visible: res.visible });
        renderMenuItemsTree();
      });
    },
    'menu-modal-close': function (ctx) {
      if (ctx.dryRun) return;
      const m = document.getElementById('menu-edit-modal');
      if (m) m.remove();
      activeMenuSaveCb = null;
    },
    'menu-modal-save': function (ctx) {
      if (ctx.dryRun) return;
      const m = document.getElementById('menu-edit-modal');
      if (!m) return;
      const en = (document.getElementById('m-inp-en').value || '').trim();
      const si = (document.getElementById('m-inp-si').value || '').trim();
      const ta = (document.getElementById('m-inp-ta').value || '').trim();
      const visible = document.getElementById('m-inp-visible').checked;
      if (!en && !si) { core.toast('Provide at least an English or Sinhala label.', 'err'); return; }
      const res = { label: { en: en, si: si || en, ta: ta || en }, visible: visible };
      const hrefEl = document.getElementById('m-inp-href');
      if (hrefEl) {
        const href = (hrefEl.value || '').trim();
        if (!href) { core.toast('Specify a link destination.', 'err'); return; }
        res.href = href;
      }
      if (typeof activeMenuSaveCb === 'function') activeMenuSaveCb(res);
      m.remove();
      activeMenuSaveCb = null;
    },
    'menu-save': async function (ctx) {
      if (ctx.dryRun) return;
      const hasHome = (menuData || []).some(function (m) {
        return m.id === 'home' || m.href === 'index.html' || (m.label && m.label.en && m.label.en.toLowerCase() === 'home');
      });
      if (!hasHome) {
        core.setStatus('menu-status', '❌ Validation Error: A Home item pointing to index.html is required.', 'err');
        core.toast('Menu must include a Home item.', 'err');
        return;
      }
      core.showSafetyConfirmation({
        title: 'Save Navigation Menu',
        whatWillHappen: 'Update content/menu.json on the live website.',
        pagesAffected: 'Header menu across all public pages',
        howToUndo: 'Use Activity & Undo tab.',
        onConfirm: async function () {
          core.setStatus('menu-status', 'Saving navigation menu…', 'info');
          try {
            const res = await core.saveJSONFile('content/menu.json', menuData, 'Update site navigation menu', menuSha);
            if (res && res.content && res.content.sha) menuSha = res.content.sha;
            core.setStatus('menu-status', 'Navigation menu saved successfully!', 'ok');
            core.toast('Navigation menu saved.', 'ok');
          } catch (err) {
            core.setStatus('menu-status', 'Failed to save menu: ' + err.message, 'err');
          }
        }
      });
    }
  });

  core.registerTab('menu', {
    requiredIds: ['menu-items-tree', 'menu-save-btn', 'menu-add-link-btn', 'menu-add-group-btn', 'menu-status'],
    onOpen: function (ctx) { return loadMenuTab(ctx); }
  });
})();
