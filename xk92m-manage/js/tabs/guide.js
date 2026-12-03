/* Teacher's User Guide Tab Module */
(function () {
  'use strict';
  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  async function ensureHelpDataLoaded() {
    if (core.state.adminHelpData && (core.state.adminHelpData.guides || []).length) {
      return core.state.adminHelpData;
    }
    try {
      const res = await fetch('../content/admin-help.json');
      if (res.ok) {
        core.state.adminHelpData = await res.json();
      }
    } catch (_) {}
    return core.state.adminHelpData || {};
  }

  async function renderGuideTab(ctx) {
    const o = ctx || {};
    const container = document.getElementById('guide-steps-container');
    const changeContainer = document.getElementById('guide-changelog-container');
    if (!container) return;

    const helpData = await ensureHelpDataLoaded();
    if (o.dryRun) return;

    const lang = core.getLang();
    const guides = helpData.guides || [];
    const changelog = helpData.changelog || [];

    clear(container);
    if (!guides.length) {
      container.appendChild(el('div', { className: 'muted', textContent: 'No guide steps found in content/admin-help.json.' }));
    } else {
      guides.forEach(function (g) {
        const titleObj = g.title || {};
        const stepsObj = g.steps || {};
        const title = titleObj[lang] || titleObj.en || titleObj.si || '';
        const steps = stepsObj[lang] || stepsObj.en || stepsObj.si || [];
        const ol = el('ol', {}, steps.map(function (s) {
          return el('li', { textContent: String(s || '') });
        }));
        container.appendChild(el('div', { className: 'guide-step-card' }, [
          el('h3', { textContent: title }),
          ol
        ]));
      });
    }

    if (changeContainer) {
      clear(changeContainer);
      const wrap = el('div', { style: { display: 'grid', gap: '12px' } });
      changelog.forEach(function (item) {
        const tObj = item.title || {};
        const dObj = item.details || {};
        const title = tObj[lang] || tObj.en || tObj.si || '';
        const details = dObj[lang] || dObj.en || dObj.si || '';
        wrap.appendChild(el('div', {
          style: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '12px 16px' }
        }, [
          el('div', {
            style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '8px', flexWrap: 'wrap' }
          }, [
            el('strong', { style: { color: '#0b2545' }, textContent: title }),
            el('span', {
              style: { fontSize: '0.75rem', background: '#0b2545', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' },
              textContent: (item.version || '') + ' • ' + (item.date || '')
            })
          ]),
          el('div', {
            style: { fontSize: '0.85rem', color: '#475569', lineHeight: '1.45' },
            textContent: details
          })
        ]));
      });
      changeContainer.appendChild(wrap);
    }
  }

  core.registerActions({
    'guide-print': function (ctx) {
      if (ctx.dryRun) return;
      window.print();
    }
  });

  core.registerTab('guide', {
    requiredIds: ['guide-print-btn', 'guide-steps-container', 'guide-changelog-container'],
    onOpen: renderGuideTab,
    onLangChange: function () {
      renderGuideTab({});
    }
  });
})();
