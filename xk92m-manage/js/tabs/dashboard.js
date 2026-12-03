(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;
  const el = core.el;
  const clear = core.clear;

  let cachedItems = [];

  function hasValidAdmissionsForm(s) {
    if (!s || !s.admissionsForm) return false;
    const id = String(s.admissionsForm.formId || '').trim();
    return id.length > 10;
  }

  async function refreshDashboard(opts) {
    const container = document.getElementById('db-checklist-container');
    if (!container) return;

    const lang = core.getLang();
    const dict = core.getI18nDict(lang);
    const t = dict.dashboard_items || {};

    let settings = core.state.settingsData;
    if (!settings) {
      try {
        const res = await fetch('../content/settings.json');
        if (res.ok) {
          settings = await res.json();
          core.state.settingsData = settings;
        }
      } catch (_) {}
    }

    let homeData = null;
    try {
      const res = await fetch('../content/home.json');
      if (res.ok) homeData = await res.json();
    } catch (_) {}

    let admissionsData = null;
    try {
      const res = await fetch('../content/admissions.json');
      if (res.ok) admissionsData = await res.json();
    } catch (_) {}

    let newsData = core.state.newsData;
    if (!newsData) {
      try {
        const res = await fetch('../content/news-items.json');
        if (res.ok) {
          newsData = await res.json();
          core.state.newsData = newsData;
        }
      } catch (_) {}
    }

    let galleryData = core.state.galleryData;
    if (!galleryData) {
      try {
        const res = await fetch('../content/gallery-items.json');
        if (res.ok) {
          galleryData = await res.json();
          core.state.galleryData = galleryData;
        }
      } catch (_) {}
    }

    const cfg = core.ghConfig();
    const isGhConnected = !!(cfg.owner && cfg.repo && cfg.token);
    const isPassphraseSet = core.hasVault();
    const s = settings || {};

    const isSchoolDetailsFilled = !!(s.schoolName && s.schoolName.si && s.schoolName.en && s.address && s.address.si && s.motto && s.motto.si);
    const isLogoUploaded = !!(s.crestVerified || s.crestUrl || s.logoUrl || (s.crest && s.crest.length > 5));
    const isPrincipalMessageFilled = !!(homeData && homeData.principalSnippet && homeData.principalSnippet.quote && homeData.principalSnippet.quote.si && homeData.principalSnippet.quote.si.trim().length > 10);
    const isContactDetailsFilled = !!(Array.isArray(s.phones) && s.phones.length > 0 && s.email && s.email.indexOf('example.com') === -1);
    const isFacebookAndMapFilled = !!(s.facebookUrl && s.facebookUrl.indexOf('YOUR_PAGE') === -1 && s.googleMaps && s.googleMaps.embedUrl);
    const isFirstNewsPublished = Array.isArray(newsData) && newsData.length > 0;
    const isGalleryPhotosAdded = Array.isArray(galleryData) && galleryData.length > 0;
    const isAdmissionsLinked = hasValidAdmissionsForm(s) || !!(admissionsData && admissionsData.googleFormUrl);
    const isTranslationsComplete = !!(s.schoolName && s.schoolName.si && s.schoolName.ta && s.schoolName.en && s.address && s.address.ta && s.motto && s.motto.ta);

    cachedItems = [
      {
        id: 'gh_passphrase',
        title: t.gh_passphrase || t.gh_connected || 'GitHub Token & Passphrase Vault',
        desc: t.gh_passphrase_desc || t.gh_connected_desc || 'Repository connected and encrypted vault passphrase configured.',
        done: isGhConnected && isPassphraseSet,
        actionText: (isGhConnected && isPassphraseSet) ? '✓ Vault Active' : (isGhConnected ? 'Set Vault Passphrase' : 'Connect GitHub'),
        act: function () {
          if (!isGhConnected) {
            const ed = document.getElementById('editor');
            const sc = document.getElementById('setup-card');
            if (ed) ed.style.display = 'none';
            if (sc) sc.style.display = 'block';
          } else {
            core.openVaultModal();
          }
        }
      },
      {
        id: 'school_details',
        title: t.school_details || t.settings_filled || 'School Details Filled',
        desc: t.school_details_desc || t.settings_filled_desc || 'Official school name, address, and college motto configured.',
        done: isSchoolDetailsFilled,
        actionText: isSchoolDetailsFilled ? '✓ View Details' : 'Fill Details',
        act: function () { core.switchTab('settings'); }
      },
      {
        id: 'logo_uploaded',
        title: t.logo_uploaded || 'School Crest & Logo Verified',
        desc: t.logo_uploaded_desc || 'High-resolution school emblem verified.',
        done: isLogoUploaded,
        actionText: isLogoUploaded ? '✓ Verified' : 'Upload Crest',
        act: function () { core.switchTab('info-needs'); }
      },
      {
        id: 'principal_message',
        title: t.principal_message || 'Principal Message Complete',
        desc: t.principal_message_desc || 'Official message to students and community verified.',
        done: isPrincipalMessageFilled,
        actionText: isPrincipalMessageFilled ? '✓ View Message' : 'Provide Message',
        act: function () { core.switchTab('info-needs'); }
      },
      {
        id: 'contact_details',
        title: t.contact_details || 'Official Contact Details',
        desc: t.contact_details_desc || 'School phone numbers, official email, and RTI officer populated.',
        done: isContactDetailsFilled,
        actionText: isContactDetailsFilled ? '✓ Contacts OK' : 'Edit Contacts',
        act: function () { core.switchTab('settings'); }
      },
      {
        id: 'facebook_map',
        title: t.facebook_map || 'Facebook & Google Map Links',
        desc: t.facebook_map_desc || 'Official school Facebook page and verified Google Maps embed.',
        done: isFacebookAndMapFilled,
        actionText: isFacebookAndMapFilled ? '✓ Links Ready' : 'Add Links',
        act: function () { core.switchTab('settings'); }
      },
      {
        id: 'first_news',
        title: t.first_news || 'First School News Published',
        desc: t.first_news_desc || 'At least one recent school event or announcement published.',
        done: isFirstNewsPublished,
        actionText: isFirstNewsPublished ? '✓ Manage News' : 'Publish News',
        act: function () { core.switchTab('news'); }
      },
      {
        id: 'gallery_photos',
        title: t.gallery_photos || t.photos_added || 'Gallery Photos Added',
        desc: t.gallery_photos_desc || t.photos_added_desc || 'School activities and campus photographs uploaded.',
        done: isGalleryPhotosAdded,
        actionText: isGalleryPhotosAdded ? '✓ View Photos' : 'Upload Photos',
        act: function () { core.switchTab('gallery'); }
      },
      {
        id: 'admissions_form',
        title: t.admissions_form || 'Admissions Google Form Linked',
        desc: t.admissions_form_desc || 'Public Google Form ID and 8 entry IDs configured in Site Settings.',
        done: isAdmissionsLinked,
        actionText: isAdmissionsLinked ? '✓ Form Linked' : 'Configure Form',
        act: function () { core.switchTab('settings'); }
      },
      {
        id: 'translations_complete',
        title: t.translations_complete || 'Translations Complete (Si/Ta/En)',
        desc: t.translations_complete_desc || 'Trilingual coverage across main titles, settings, and notices.',
        done: isTranslationsComplete,
        actionText: isTranslationsComplete ? '✓ Trilingual OK' : 'Translate Content',
        act: function () { core.switchTab('settings'); }
      }
    ];

    const titles = {
      si: '🚀 පාසල් වෙබ් අඩවිය සූදානම් කිරීමේ පාලක පුවරුව',
      ta: '🚀 பாடசாலை இணையதள ஆயத்தக் கட்டுப்பாட்டுப் பலகம்',
      en: '🚀 School Website Getting Started Checklist'
    };
    const subtitles = {
      si: 'අධ්‍යාපන අමාත්‍යාංශයේ සහ ජාතික පාසල් ප්‍රමිතීන්ට අනුකූලව සූදානම පරීක්ෂා කිරීම.',
      ta: 'கல்வி அமைச்சு மற்றும் தேசிய பாடசாலை தரங்களுக்கு ஏற்ப இணையதளத் தயார்நிலையை சரிபார்த்தல்.',
      en: 'Track website completeness against Ministry of Education and national school standards.'
    };
    const refreshLabels = {
      si: '🔄 නැවත පරීක්ෂා කරන්න',
      ta: '🔄 மீண்டும் சரிபார்க்கவும்',
      en: '🔄 Re-check Readiness'
    };
    const progressLabels = {
      si: 'සමස්ත සූදානම (Readiness Progress):',
      ta: 'மொத்தத் தயார்நிலை (Readiness Progress):',
      en: 'Overall Readiness Progress:'
    };

    const dbTitle = document.getElementById('db-title');
    if (dbTitle) dbTitle.textContent = titles[lang] || titles.en;
    const dbSub = document.getElementById('db-subtitle');
    if (dbSub) dbSub.textContent = subtitles[lang] || subtitles.en;
    const dbRefBtn = document.getElementById('db-refresh-btn');
    if (dbRefBtn) dbRefBtn.textContent = refreshLabels[lang] || refreshLabels.en;
    const dbProgTxt = document.getElementById('db-progress-text');
    if (dbProgTxt) dbProgTxt.textContent = progressLabels[lang] || progressLabels.en;

    const doneCount = cachedItems.filter(function (i) { return i.done; }).length;
    const pct = Math.round((doneCount / cachedItems.length) * 100);

    const bar = document.getElementById('db-progress-bar');
    const pctEl = document.getElementById('db-progress-pct');
    if (bar) {
      bar.style.width = pct + '%';
      bar.textContent = pct + '%';
    }
    if (pctEl) {
      pctEl.textContent = pct + '% (' + doneCount + ' / ' + cachedItems.length + ' ' + (lang === 'si' ? 'සම්පූර්ණයි' : (lang === 'ta' ? 'முடிந்தது' : 'complete')) + ')';
    }

    clear(container);
    if (opts && opts.dryRun) {
      return;
    }

    cachedItems.forEach(function (item, idx) {
      const pill = el('span', {
        className: 'status-pill ' + (item.done ? 'complete' : 'placeholder')
      }, item.done
        ? ('✅ ' + (lang === 'si' ? 'සම්පූර්ණයි' : (lang === 'ta' ? 'முடிந்தது' : 'Complete')))
        : ('⚠️ ' + (lang === 'si' ? 'අවශ්‍යයි' : (lang === 'ta' ? 'தேவை' : 'Pending'))));

      const card = el('div', { className: 'checklist-card ' + (item.done ? 'done' : 'pending') }, [
        el('div', { className: 'checklist-info' }, [
          el('div', { className: 'checklist-title' }, [
            el('span', {}, (idx + 1) + '. ' + item.title),
            pill
          ]),
          el('div', { className: 'checklist-desc' }, item.desc)
        ]),
        el('button', {
          type: 'button',
          className: 'btn-dash-action ' + (item.done ? 'secondary' : ''),
          'data-action': 'dash-item-jump',
          'data-idx': String(idx),
          style: 'font-size:0.82rem; padding:6px 14px;'
        }, item.actionText + ' →')
      ]);
      container.appendChild(card);
    });
  }

  core.registerActions({
    'dash-refresh': async function (ctx) {
      await refreshDashboard({ dryRun: !!(ctx && ctx.dryRun) });
    },
    'dash-item-jump': function (ctx) {
      if (ctx && ctx.dryRun) return;
      const idx = parseInt(ctx.element.getAttribute('data-idx'), 10);
      if (cachedItems[idx] && typeof cachedItems[idx].act === 'function') {
        cachedItems[idx].act();
      }
    }
  });

  core.registerTab('dashboard', {
    requiredIds: ['db-title', 'db-subtitle', 'db-refresh-btn', 'db-progress-bar', 'db-progress-pct', 'db-checklist-container'],
    onInit: function () {
      refreshDashboard({ dryRun: true });
    },
    onOpen: function (ctx) {
      return refreshDashboard(ctx);
    },
    onLangChange: function () {
      return refreshDashboard();
    }
  });
})();
