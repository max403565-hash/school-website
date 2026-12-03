(function () {
  'use strict';

  const core = window.AdminCore;
  if (!core) return;

  let settingsSha = null;
  let settingsData = null;

  const DEFAULT_ADMISSIONS_FORM = {
    formId: '1FAIpQLSdgIyw0gj49Ljrr36KQYWYjjR0Zxa5L6gwgTSXRRwAbnwbdgA',
    entries: {
      studentName: 'entry.1432907719',
      dob: 'entry.1108585059',
      gender: 'entry.1713704593',
      grade: 'entry.1870348017',
      parentName: 'entry.476165141',
      phone: 'entry.791239928',
      email: 'entry.1210606851',
      address: 'entry.368470239'
    },
    successMessage: {
      si: 'ලියාපදිංචිය සාර්ථකයි! ඔබගේ අයදුම්පත් යොමු අංකය: {ref} වේ. වැඩිදුර තොරතුරු සඳහා පාසල් කාර්යාලය ඔබව සම්බන්ධ කරගනු ඇත.',
      ta: 'விண்ணப்பம் வெற்றிகரமாக பதிவு செய்யப்பட்டது! உங்கள் குறிப்பு எண்: {ref}.',
      en: 'Application submitted successfully! Your tracking Reference Number is: {ref}.'
    }
  };

  function setVal(id, val) {
    const node = document.getElementById(id);
    if (node) node.value = val == null ? '' : String(val);
  }

  function getVal(id) {
    const node = document.getElementById(id);
    return node ? node.value.trim() : '';
  }

  function populateSettingsForm(s) {
    setVal('set-name-en', s.schoolName && s.schoolName.en);
    setVal('set-name-si', s.schoolName && s.schoolName.si);
    setVal('set-name-ta', s.schoolName && s.schoolName.ta);

    setVal('set-short-en', s.shortName && s.shortName.en);
    setVal('set-short-si', s.shortName && s.shortName.si);
    setVal('set-short-ta', s.shortName && s.shortName.ta);

    setVal('set-motto-en', s.motto && s.motto.en);
    setVal('set-motto-si', s.motto && s.motto.si);
    setVal('set-motto-ta', s.motto && s.motto.ta);

    setVal('set-status-en', s.nationalStatus && s.nationalStatus.en);
    setVal('set-status-si', s.nationalStatus && s.nationalStatus.si);
    setVal('set-status-ta', s.nationalStatus && s.nationalStatus.ta);

    setVal('set-addr-en', s.address && s.address.en);
    setVal('set-addr-si', s.address && s.address.si);
    setVal('set-addr-ta', s.address && s.address.ta);

    setVal('set-hours-en', s.officeHours && s.officeHours.en);
    setVal('set-hours-si', s.officeHours && s.officeHours.si);
    setVal('set-hours-ta', s.officeHours && s.officeHours.ta);

    setVal('set-phone-1', (s.phones && s.phones[0]) || '');
    setVal('set-phone-2', (s.phones && s.phones[1]) || '');
    setVal('set-email', s.email || '');

    setVal('set-rti-name-en', s.rtiOfficer && s.rtiOfficer.name && s.rtiOfficer.name.en);
    setVal('set-rti-name-si', s.rtiOfficer && s.rtiOfficer.name && s.rtiOfficer.name.si);
    setVal('set-rti-name-ta', s.rtiOfficer && s.rtiOfficer.name && s.rtiOfficer.name.ta);
    setVal('set-rti-desig-en', s.rtiOfficer && s.rtiOfficer.designation && s.rtiOfficer.designation.en);
    setVal('set-rti-phone', s.rtiOfficer && s.rtiOfficer.phone);
    setVal('set-rti-email', s.rtiOfficer && s.rtiOfficer.email);

    setVal('set-facebook', s.facebookUrl || '');
    setVal('set-youtube', s.youtubeUrl || '');
    setVal('set-whatsapp', s.whatsappUrl || '');

    setVal('set-maps-embed', (s.googleMaps && s.googleMaps.embedUrl) || '');
    setVal('set-maps-dir', (s.googleMaps && s.googleMaps.directionsUrl) || '');

    setVal('set-base-url', s.siteBaseUrl || 'https://max403565-hash.github.io/school-website/');

    const adm = s.admissionsForm || DEFAULT_ADMISSIONS_FORM;
    const ent = adm.entries || DEFAULT_ADMISSIONS_FORM.entries;
    const suc = adm.successMessage || DEFAULT_ADMISSIONS_FORM.successMessage;
    setVal('set-adm-form-id', adm.formId || DEFAULT_ADMISSIONS_FORM.formId);
    setVal('set-adm-entry-student-name', ent.studentName || DEFAULT_ADMISSIONS_FORM.entries.studentName);
    setVal('set-adm-entry-dob', ent.dob || DEFAULT_ADMISSIONS_FORM.entries.dob);
    setVal('set-adm-entry-gender', ent.gender || DEFAULT_ADMISSIONS_FORM.entries.gender);
    setVal('set-adm-entry-grade', ent.grade || DEFAULT_ADMISSIONS_FORM.entries.grade);
    setVal('set-adm-entry-parent-name', ent.parentName || DEFAULT_ADMISSIONS_FORM.entries.parentName);
    setVal('set-adm-entry-phone', ent.phone || DEFAULT_ADMISSIONS_FORM.entries.phone);
    setVal('set-adm-entry-email', ent.email || DEFAULT_ADMISSIONS_FORM.entries.email);
    setVal('set-adm-entry-address', ent.address || DEFAULT_ADMISSIONS_FORM.entries.address);
    setVal('set-adm-success-si', suc.si || DEFAULT_ADMISSIONS_FORM.successMessage.si);
    setVal('set-adm-success-ta', suc.ta || DEFAULT_ADMISSIONS_FORM.successMessage.ta);
    setVal('set-adm-success-en', suc.en || DEFAULT_ADMISSIONS_FORM.successMessage.en);

    setVal('set-footer-en', s.footerText && s.footerText.en);
    setVal('set-footer-si', s.footerText && s.footerText.si);
    setVal('set-footer-ta', s.footerText && s.footerText.ta);

    setVal('set-dev-credit', s.developerCredit || 'Website developed by S.A.Chanuk Mithuja');
  }

  async function loadSettingsTab(ctx) {
    core.setStatus('settings-status', 'Loading site settings…', 'info');
    try {
      const cfg = core.ghConfig();
      if (cfg.owner && cfg.repo && cfg.token) {
        const file = await core.ghGetFile('content/settings.json');
        if (file) {
          settingsSha = file.sha;
          settingsData = JSON.parse(file.content);
        }
      } else {
        const res = await fetch('../content/settings.json');
        if (res.ok) settingsData = await res.json();
      }
      core.state.settingsData = settingsData || {};
      core.state.settingsSha = settingsSha;
      if (!ctx || !ctx.dryRun) {
        populateSettingsForm(settingsData || {});
        core.setStatus('settings-status', 'Site settings loaded.', 'ok');
      } else {
        core.setStatus('settings-status', '', 'info');
      }
    } catch (err) {
      core.setStatus('settings-status', 'Error loading settings: ' + err.message, 'err');
    }
  }

  function validateEntryId(val, label) {
    if (!val) throw new Error('Entry ID for "' + label + '" cannot be empty.');
    if (!/^entry\.\d+$/.test(val)) {
      throw new Error('Entry ID for "' + label + '" must look like entry.123456789 (got "' + val + '").');
    }
  }

  async function saveSettingsTab() {
    core.setStatus('settings-status', '', 'info');

    const rawEmbed = getVal('set-maps-embed');
    let cleanEmbedUrl = rawEmbed;
    if (rawEmbed) {
      const match = rawEmbed.match(/src=["']([^"']+)["']/i);
      if (match) cleanEmbedUrl = match[1].trim();
      if (cleanEmbedUrl.indexOf('https://www.google.com/maps/embed') !== 0) {
        core.setStatus('settings-status', 'Google Maps Embed URL must begin with https://www.google.com/maps/embed.', 'err');
        return;
      }
    }

    const dirUrl = getVal('set-maps-dir');
    if (dirUrl && dirUrl.indexOf('https://') !== 0) {
      core.setStatus('settings-status', 'Directions Link must begin with https://.', 'err');
      return;
    }

    const fb = getVal('set-facebook');
    if (fb && fb.indexOf('https://') !== 0) {
      core.setStatus('settings-status', 'Facebook URL must begin with https://.', 'err');
      return;
    }
    const yt = getVal('set-youtube');
    if (yt && yt.indexOf('https://') !== 0) {
      core.setStatus('settings-status', 'YouTube URL must begin with https://.', 'err');
      return;
    }
    const wa = getVal('set-whatsapp');
    if (wa && wa.indexOf('https://') !== 0) {
      core.setStatus('settings-status', 'WhatsApp URL must begin with https://.', 'err');
      return;
    }

    let baseUrl = getVal('set-base-url');
    if (baseUrl && baseUrl.indexOf('https://') !== 0) {
      core.setStatus('settings-status', 'Site Base URL must begin with https://.', 'err');
      return;
    }
    if (baseUrl && baseUrl.slice(-1) !== '/') baseUrl += '/';

    if (!getVal('set-name-en') && !getVal('set-name-si')) {
      core.setStatus('settings-status', 'School Full Name is required.', 'err');
      return;
    }

    const formId = getVal('set-adm-form-id');
    if (!formId) {
      core.setStatus('settings-status', 'Admissions Public Google Form ID is required.', 'err');
      return;
    }

    const entries = {
      studentName: getVal('set-adm-entry-student-name'),
      dob: getVal('set-adm-entry-dob'),
      gender: getVal('set-adm-entry-gender'),
      grade: getVal('set-adm-entry-grade'),
      parentName: getVal('set-adm-entry-parent-name'),
      phone: getVal('set-adm-entry-phone'),
      email: getVal('set-adm-entry-email'),
      address: getVal('set-adm-entry-address')
    };
    try {
      validateEntryId(entries.studentName, 'Student Name');
      validateEntryId(entries.dob, 'Date of Birth');
      validateEntryId(entries.gender, 'Gender');
      validateEntryId(entries.grade, 'Grade');
      validateEntryId(entries.parentName, 'Parent Name');
      validateEntryId(entries.phone, 'Phone');
      validateEntryId(entries.email, 'Email');
      validateEntryId(entries.address, 'Address');
    } catch (valErr) {
      core.setStatus('settings-status', valErr.message, 'err');
      return;
    }

    const prev = settingsData || {};
    const updatedSettings = Object.assign({}, prev, {
      schoolName: {
        si: getVal('set-name-si') || getVal('set-name-en'),
        ta: getVal('set-name-ta') || getVal('set-name-en'),
        en: getVal('set-name-en') || getVal('set-name-si')
      },
      shortName: {
        si: getVal('set-short-si') || getVal('set-short-en'),
        ta: getVal('set-short-ta') || getVal('set-short-en'),
        en: getVal('set-short-en') || getVal('set-short-si')
      },
      motto: { si: getVal('set-motto-si'), ta: getVal('set-motto-ta'), en: getVal('set-motto-en') },
      nationalStatus: { si: getVal('set-status-si'), ta: getVal('set-status-ta'), en: getVal('set-status-en') },
      address: { si: getVal('set-addr-si'), ta: getVal('set-addr-ta'), en: getVal('set-addr-en') },
      phones: [getVal('set-phone-1'), getVal('set-phone-2')].filter(Boolean),
      email: getVal('set-email'),
      officeHours: { si: getVal('set-hours-si'), ta: getVal('set-hours-ta'), en: getVal('set-hours-en') },
      rtiOfficer: {
        name: { si: getVal('set-rti-name-si'), ta: getVal('set-rti-name-ta'), en: getVal('set-rti-name-en') },
        designation: {
          si: (prev.rtiOfficer && prev.rtiOfficer.designation && prev.rtiOfficer.designation.si) || 'තොරතුරු නිලධාරී / විදුහල්පති',
          ta: (prev.rtiOfficer && prev.rtiOfficer.designation && prev.rtiOfficer.designation.ta) || 'தகவல் அதிகாரி / அதிபர்',
          en: getVal('set-rti-desig-en') || 'Information Officer / Principal'
        },
        phone: getVal('set-rti-phone'),
        email: getVal('set-rti-email')
      },
      facebookUrl: fb,
      youtubeUrl: yt,
      whatsappUrl: wa,
      googleMaps: { embedUrl: cleanEmbedUrl, directionsUrl: dirUrl },
      admissionsForm: {
        formId: formId,
        entries: entries,
        successMessage: {
          si: getVal('set-adm-success-si') || DEFAULT_ADMISSIONS_FORM.successMessage.si,
          ta: getVal('set-adm-success-ta') || DEFAULT_ADMISSIONS_FORM.successMessage.ta,
          en: getVal('set-adm-success-en') || DEFAULT_ADMISSIONS_FORM.successMessage.en
        }
      },
      footerText: { si: getVal('set-footer-si'), ta: getVal('set-footer-ta'), en: getVal('set-footer-en') },
      siteBaseUrl: baseUrl || prev.siteBaseUrl || 'https://max403565-hash.github.io/school-website/',
      developerCredit: getVal('set-dev-credit') || 'Website developed by S.A.Chanuk Mithuja'
    });

    core.showSafetyConfirmation({
      title: 'Save Site Settings?',
      whatWillHappen: 'Update content/settings.json including school info and Admissions Google Form settings.',
      pagesAffected: 'All public pages (header, footer, contact, admissions)',
      howToUndo: 'Use Activity & Undo tab.',
      onConfirm: async function () {
        core.setStatus('settings-status', 'Saving settings to GitHub…', 'info');
        try {
          const res = await core.saveJSONFile('content/settings.json', updatedSettings, 'Update site settings via content editor', settingsSha);
          if (res && res.content && res.content.sha) settingsSha = res.content.sha;
          settingsData = updatedSettings;
          core.state.settingsData = updatedSettings;
          core.state.settingsSha = settingsSha;
          setVal('set-maps-embed', cleanEmbedUrl);
          core.setStatus('settings-status', 'Site Settings saved and published successfully!', 'ok');
          core.toast('Site Settings saved.', 'ok');
        } catch (err) {
          core.setStatus('settings-status', 'Failed to save settings: ' + err.message, 'err');
        }
      }
    });
  }

  async function regenerateSitemap() {
    const statusBox = document.getElementById('set-sitemap-status');
    core.setStatus(statusBox, 'Building sitemap.xml…', 'info');
    try {
      let baseUrl = getVal('set-base-url') || (settingsData && settingsData.siteBaseUrl) || 'https://max403565-hash.github.io/school-website/';
      if (baseUrl.slice(-1) !== '/') baseUrl += '/';

      const staticPages = [
        { path: '', priority: '1.0' },
        { path: 'index.html', priority: '1.0' },
        { path: 'about.html', priority: '0.8' },
        { path: 'academic.html', priority: '0.8' },
        { path: 'student-life.html', priority: '0.8' },
        { path: 'admissions.html', priority: '0.9' },
        { path: 'news.html', priority: '0.8' },
        { path: 'notices.html', priority: '0.8' },
        { path: 'gallery.html', priority: '0.7' },
        { path: 'downloads.html', priority: '0.7' },
        { path: 'sds-parents.html', priority: '0.7' },
        { path: 'contact.html', priority: '0.8' },
        { path: 'privacy.html', priority: '0.4' },
        { path: 'terms.html', priority: '0.4' }
      ];

      let customPages = [];
      try {
        const cf = await core.ghGetFile('content/custom-pages.json');
        if (cf) customPages = JSON.parse(cf.content);
      } catch (_) {
        try {
          const r = await fetch('../content/custom-pages.json');
          if (r.ok) customPages = await r.json();
        } catch (__) {}
      }

      const today = new Date().toISOString().slice(0, 10);
      const xmlLines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
      staticPages.forEach(function (sp) {
        xmlLines.push('  <url><loc>' + baseUrl + sp.path + '</loc><lastmod>' + today + '</lastmod><priority>' + sp.priority + '</priority></url>');
      });
      (customPages || []).forEach(function (cp) {
        if (cp && cp.published === true && cp.slug) {
          xmlLines.push('  <url><loc>' + baseUrl + 'page.html?p=' + encodeURIComponent(cp.slug) + '</loc><lastmod>' + (cp.updated || today) + '</lastmod><priority>0.6</priority></url>');
        }
      });
      xmlLines.push('</urlset>\n');

      const xmlStr = xmlLines.join('\n');
      const existing = await core.ghGetFile('sitemap.xml');
      await core.ghPutFile('sitemap.xml', xmlStr, 'Regenerate sitemap.xml via Site Settings', existing ? existing.sha : null);
      core.setStatus(statusBox, 'sitemap.xml regenerated and committed (' + (staticPages.length + (customPages || []).filter(function (c) { return c && c.published; }).length) + ' URLs).', 'ok');
      core.toast('sitemap.xml updated!', 'ok');
    } catch (err) {
      core.setStatus(statusBox, 'Failed to regenerate sitemap.xml: ' + err.message, 'err');
    }
  }

  core.registerActions({
    'settings-refresh': function (ctx) { return loadSettingsTab(ctx); },
    'settings-save': function (ctx) {
      if (ctx.dryRun) return;
      return saveSettingsTab();
    },
    'settings-regen-sitemap': function (ctx) {
      if (ctx.dryRun) return;
      return regenerateSitemap();
    }
  });

  core.registerTab('settings', {
    requiredIds: [
      'settings-refresh-btn', 'settings-save-btn', 'settings-save-bottom-btn', 'settings-status',
      'set-name-en', 'set-name-si', 'set-name-ta', 'set-base-url', 'set-sitemap-regen-btn',
      'set-adm-form-id', 'set-adm-form-help', 'set-adm-entry-student-name', 'set-adm-entry-dob',
      'set-adm-entry-gender', 'set-adm-entry-grade', 'set-adm-entry-parent-name',
      'set-adm-entry-phone', 'set-adm-entry-email', 'set-adm-entry-address',
      'set-adm-success-si', 'set-adm-success-ta', 'set-adm-success-en'
    ],
    onOpen: function (ctx) { return loadSettingsTab(ctx); }
  });
})();
