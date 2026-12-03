/**
 * Mo/Pelwatta Navodya Secondary College - Common Layout, Navigation, Search, Lightbox & Dynamic SEO
 * Pure vanilla JS, zero third-party dependencies, relative paths only, safe DOM construction.
 */
(function (window, document) {
  'use strict';

  const SITE_DEFAULT_BASE = 'https://max403565-hash.github.io/school-website/';

  const DEFAULT_MENU = [
    {
      id: 'home',
      href: 'index.html',
      label: { si: 'මුල් පිටුව', ta: 'முகப்பு', en: 'Home' },
      visible: true
    },
    {
      id: 'about',
      href: 'about.html',
      label: { si: 'පාසල පිළිබඳව', ta: 'எங்களைப் பற்றி', en: 'About Us' },
      visible: true
    },
    {
      id: 'academic',
      href: 'academic.html',
      label: { si: 'අධ්‍යයන', ta: 'கல்வி', en: 'Academics' },
      visible: true
    },
    {
      id: 'student-life',
      href: 'student-life.html',
      label: { si: 'ශිෂ්‍ය ජීවිතය', ta: 'மாணவர் வாழ்க்கை', en: 'Student Life' },
      visible: true
    },
    {
      id: 'media',
      label: { si: 'මාධ්‍ය සහ පුවත්', ta: 'ஊடகம்', en: 'Media' },
      visible: true,
      children: [
        { id: 'news', href: 'news.html', label: { si: 'පුවත් සහ සිදුවීම්', ta: 'செய்திகள்', en: 'News & Events' }, visible: true },
        { id: 'notices', href: 'notices.html', label: { si: 'නිවේදන', ta: 'அறிவிப்புகள்', en: 'Notices' }, visible: true },
        { id: 'gallery', href: 'gallery.html', label: { si: 'ඡායාරූප ගැලරිය', ta: 'படத்தொகுப்பு', en: 'Photo Gallery' }, visible: true }
      ]
    },
    {
      id: 'admissions',
      href: 'admissions.html',
      label: { si: 'ඇතුළත් වීම්', ta: 'சேர்க்கை', en: 'Admissions' },
      visible: true
    },
    {
      id: 'contact',
      href: 'contact.html',
      label: { si: 'සම්බන්ධ වන්න', ta: 'தொடர்பு', en: 'Contact Us' },
      visible: true
    },
    {
      id: 'more',
      label: { si: 'තවත්', ta: 'மேலும்', en: 'More' },
      visible: true,
      children: [
        { id: 'downloads', href: 'downloads.html', label: { si: 'බාගත කිරීම් (PDF)', ta: 'பதிவிறக்கங்கள்', en: 'Downloads' }, visible: true },
        { id: 'sds', href: 'sds-parents.html', label: { si: 'සංවර්ධන සමිතිය', ta: 'அபிவிருத்தி சங்கம்', en: 'SDS & Parents' }, visible: true }
      ]
    }
  ];

  // Keep unfilled fields empty by default so no invented facts ever appear on the public site
  const DEFAULT_SETTINGS = {
    schoolName: {
      si: 'මො/පැල්වත්ත නවෝද්‍යා ද්විතීයික විද්‍යාලය',
      ta: 'மொ/பெல்வத்தை நவோத்யா இரண்டாம் நிலை கல்லூரி',
      en: 'Mo/Pelwatta Navodya Secondary College'
    },
    shortName: { si: '', ta: '', en: '' },
    motto: { si: '', ta: '', en: '' },
    nationalStatus: { si: '', ta: '', en: '' },
    address: { si: '', ta: '', en: '' },
    phones: [],
    email: '',
    officeHours: { si: '', ta: '', en: '' },
    facebookUrl: '',
    youtubeUrl: '',
    whatsappUrl: '',
    censusNo: '',
    googleMaps: { embedUrl: '', directionsUrl: '' },
    footerText: { si: '', ta: '', en: '' },
    siteBaseUrl: SITE_DEFAULT_BASE,
    developerCredit: 'Website developed by S.A.Chanuk Mithuja'
  };

  const PAGE_META = {
    home: {
      image: 'images/campus-hero.jpg',
      title: {
        si: 'මුල් පිටුව',
        ta: 'முகப்பு',
        en: 'Home'
      },
      desc: {
        si: 'මො/පැල්වත්ත නවෝද්‍යා ද්විතීයික විද්‍යාලයේ නිල වෙබ් අඩවිය — අධ්‍යයන අංශ, පුවත්, නිවේදන සහ ඇතුළත් වීම්.',
        ta: 'மொ/பெல்வத்தை நவோத்யா இரண்டாம் நிலை கல்லூரியின் உத்தியோகபூர்வ இணையத்தளம்.',
        en: 'Official trilingual website of Mo/Pelwatta Navodya Secondary College — academics, news, notices, and admissions.'
      }
    },
    about: {
      image: 'images/campus-hero.jpg',
      title: { si: 'පාසල පිළිබඳව', ta: 'எங்களைப் பற்றி', en: 'About Us' },
      desc: {
        si: 'පාසලේ ඉතිහාසය, දැක්ම, මෙහෙවර සහ පිහිටීම පිළිබඳ තොරතුරු.',
        ta: 'பாடசாலையின் வரலாறு, தொலைநோக்கு, பணிக்கூற்று மற்றும் அமைவிடம்.',
        en: 'School history, vision, mission, and campus location of Mo/Pelwatta Navodya Secondary College.'
      }
    },
    academic: {
      image: 'images/science-lab.jpg',
      title: { si: 'අධ්‍යයන අංශය', ta: 'கல்விப் பிரிவு', en: 'Academic Streams' },
      desc: {
        si: '1 ශ්‍රේණියේ සිට උසස් පෙළ විද්‍යා, වාණිජ, කලා සහ තාක්ෂණවේදය අධ්‍යයන අංශ.',
        ta: 'தரம் 1 முதல் உயர்தர விஞ்ஞானம், வணிகம், கலை மற்றும் தொழில்நுட்ப பிரிவுகள்.',
        en: 'Primary, Ordinary Level, and Advanced Level Science, Commerce, Arts, and Technology streams.'
      }
    },
    'student-life': {
      image: 'images/sports-meet.jpg',
      title: { si: 'ශිෂ්‍ය ජීවිතය', ta: 'மாணவர் வாழ்க்கை', en: 'Student Life' },
      desc: {
        si: 'ක්‍රීඩා, ශිෂ්‍ය සමිති සමාගම්, පරිසර නියමු බලකාය සහ ශිෂ්‍ය නායකත්වය.',
        ta: 'விளையாட்டு, மாணவர் சங்கங்கள், சுற்றாடல் முன்னோடி மற்றும் மாணவர் தலைமைத்துவம்.',
        en: 'Sports teams, student societies, Environmental Pioneers, and Prefects Guild.'
      }
    },
    admissions: {
      image: 'images/campus-hero.jpg',
      title: { si: 'ඇතුළත් වීම්', ta: 'சேர்க்கை', en: 'Admissions' },
      desc: {
        si: 'ශ්‍රී ලංකා රජයේ නොමිලේ පාසල් ඇතුළත් වීම් මාර්ගෝපදේශ සහ අයදුම්පත් ලියාපදිංචිය.',
        ta: 'இலவச அரச பாடசாலை சேர்க்கை வழிகாட்டல் மற்றும் இணையவழி விண்ணப்பம்.',
        en: 'Free government school admissions guidance and online application registration.'
      }
    },
    news: {
      image: 'images/campus-hero.jpg',
      title: { si: 'පුවත් සහ සිදුවීම්', ta: 'செய்திகள் & நிகழ்வுகள்', en: 'News & Events' },
      desc: {
        si: 'පාසලේ නවතම පුවත්, වාර විභාග තොරතුරු, ක්‍රීඩා ජයග්‍රහණ සහ නිල චක්‍රලේඛ.',
        ta: 'பாடசாலையின் சமீபத்திய செய்திகள், பரீட்சைகள் மற்றும் சுற்றறிக்கைகள்.',
        en: 'Official school news, examination updates, sports milestones, and circulars.'
      }
    },
    'news-detail': {
      image: 'images/campus-hero.jpg',
      title: { si: 'පුවත් විස්තරය', ta: 'செய்தி விபரம்', en: 'News Article' },
      desc: {
        si: 'විද්‍යාලයීය නිල පුවත් වාර්තාව සහ සම්පූර්ණ විස්තර.',
        ta: 'கல்லூரியின் உத்தியோகபூர்வ செய்தி விபரம்.',
        en: 'Official school news announcement and full details.'
      }
    },
    notices: {
      image: 'images/campus-hero.jpg',
      title: { si: 'නිවේදන සහ සිදුවීම් දින දර්ශනය', ta: 'அறிவிப்புகள் & நிகழ்வுகள்', en: 'Notices & Events Calendar' },
      desc: {
        si: 'විද්‍යාලයීය නිල නිවේදන පුවරුව සහ ඉදිරි සිදුවීම් දින දර්ශනය.',
        ta: 'பாடசாலை அறிவிப்புப் பலகை மற்றும் வரவிருக்கும் நிகழ்வுகள்.',
        en: 'Official school notice board and upcoming events calendar.'
      }
    },
    gallery: {
      image: 'images/cultural-ceremony.jpg',
      title: { si: 'ඡායාරූප ගැලරිය', ta: 'படத்தொகுப்பு', en: 'Photo Gallery' },
      desc: {
        si: 'පාසල් පරිශ්‍රය, ක්‍රීඩා උත්සව, විද්‍යාගාර සහ සංස්කෘතික උත්සව ඡායාරූප එකතුව.',
        ta: 'பாடசாலை நிகழ்வுகள், விளையாட்டு மற்றும் கலாச்சார படத்தொகுப்பு.',
        en: 'Campus photo gallery featuring school facilities, sports, and ceremonies.'
      }
    },
    downloads: {
      image: 'images/campus-hero.jpg',
      title: { si: 'බාගත කිරීම් (PDF)', ta: 'பதிவிறக்கங்கள் (PDF)', en: 'Downloads & Circulars' },
      desc: {
        si: 'විභාග කාලසටහන්, අධ්‍යයන දින දර්ශන සහ නිල චක්‍රලේඛ PDF ලේඛන බාගත කරන්න.',
        ta: 'பரீட்சை அட்டவணைகள், கல்வி நாட்காட்டி மற்றும் சுற்றறிக்கைகள் (PDF).',
        en: 'Download examination timetables, academic calendars, and official Ministry circulars.'
      }
    },
    'sds-parents': {
      image: 'images/campus-hero.jpg',
      title: { si: 'පාසල් සංවර්ධන සමිතිය සහ දෙමාපියන්', ta: 'அபிவிருத்தி சங்கம் & பெற்றோர்', en: 'SDS & Parents' },
      desc: {
        si: 'පාසල් සංවර්ධන සමිතිය, දෙමාපිය හමු සහ පාසල් සංවර්ධන ව්‍යාපෘති.',
        ta: 'பாடசாலை அபிவிருத்தி சங்கம், பெற்றோர் கூட்டங்கள் மற்றும் திட்டங்கள்.',
        en: 'School Development Society initiatives, parent conferences, and alumni engagement.'
      }
    },
    contact: {
      image: 'images/campus-hero.jpg',
      title: { si: 'සම්බන්ධ වන්න', ta: 'தொடர்பு கொள்ள', en: 'Contact Us' },
      desc: {
        si: 'පාසල් කාර්යාලය, ලිපිනය, දුරකථන, ඊමේල් සහ ස්ථාන සිතියම.',
        ta: 'பாடசாலை அலுவலக முகவரி, தொலைபேசி, மின்னஞ்சல் மற்றும் அமைவிடம்.',
        en: 'School contact information, office details, and directions.'
      }
    },
    privacy: {
      image: 'images/campus-hero.jpg',
      title: { si: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය', ta: 'தனியுரிமைக் கொள்கை', en: 'Privacy Policy' },
      desc: {
        si: 'ශ්‍රී ලංකා පෞද්ගලික දත්ත ආරක්ෂණ පනතට අනුකූල පෞද්ගලිකත්ව ප්‍රතිපත්තිය.',
        ta: 'தனிநபர் தரவுப் பாதுகாப்பு சட்டத்திற்கு அமைவான தனியுரிமைக் கொள்கை.',
        en: 'Personal Data Protection Act compliance and visitor privacy policy.'
      }
    },
    terms: {
      image: 'images/campus-hero.jpg',
      title: { si: 'භාවිත නියමයන්', ta: 'பயன்பாட்டு விதிமுறைகள்', en: 'Terms of Use' },
      desc: {
        si: 'නිල වෙබ් අඩවිය භාවිත කිරීමේ නියමයන් සහ කොන්දේසි.',
        ta: 'உத்தியோகபூர்வ இணையத்தள பயன்பாட்டு விதிமுறைகள்.',
        en: 'Terms of use and intellectual property policy for the official school website.'
      }
    },
    page: {
      image: 'images/campus-hero.jpg',
      title: { si: 'පාසල් පිටුව', ta: 'பாடசாலை பக்கம்', en: 'School Page' },
      desc: {
        si: 'මො/පැල්වත්ත නවෝද්‍යා ද්විතීයික විද්‍යාලයේ නිල තොරතුරු පිටුව.',
        ta: 'மொ/பெல்வத்தை நவோத்யா இரண்டாம் நிலை கல்லூரியின் தகவல் பக்கம்.',
        en: 'Information page of Mo/Pelwatta Navodya Secondary College.'
      }
    },
    '404': {
      image: 'images/campus-hero.jpg',
      title: { si: 'පිටුව හමු නොවීය (404)', ta: 'பக்கம் கிடைக்கவில்லை (404)', en: 'Page Not Found (404)' },
      desc: {
        si: 'ඔබ සොයන පිටුව හමු නොවීය.',
        ta: 'நீங்கள் தேடும் பக்கம் கிடைக்கவில்லை.',
        en: 'The page you are looking for could not be found.'
      }
    }
  };

  let menuItems = DEFAULT_MENU;
  let siteSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  let customSeoOverride = null;
  let searchIndex = null;
  let isSearchLoading = false;
  let lastFocusedBeforeSearch = null;
  let globalListenersBound = false;

  // =========================================================================
  // CORE DOM & UTILITY HELPERS (NO innerHTML WITH USER/JSON STRINGS)
  // =========================================================================
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach(key => {
        const val = attrs[key];
        if (val == null || val === false) return;
        if (key === 'className' || key === 'class') {
          node.className = String(val);
        } else if (key === 'style' && typeof val === 'string') {
          node.style.cssText = val;
        } else if (key === 'style' && typeof val === 'object') {
          Object.assign(node.style, val);
        } else if (key.startsWith('on') && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val === true) {
          node.setAttribute(key, '');
        } else {
          node.setAttribute(key, String(val));
        }
      });
    }
    appendChildren(node, children);
    return node;
  }

  function appendChildren(parent, children) {
    if (children == null || children === false) return;
    if (Array.isArray(children)) {
      children.forEach(c => appendChildren(parent, c));
    } else if (children instanceof Node) {
      parent.appendChild(children);
    } else {
      parent.appendChild(document.createTextNode(String(children)));
    }
  }

  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function pickText(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.si || obj.en || obj.ta || '';
  }

  function cleanRelPath(p) {
    if (!p || typeof p !== 'string') return '';
    return p.trim().replace(/^\/+/, '');
  }

  function isRealExternalUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url.trim()) && !url.includes('YOUR_PAGE');
  }

  function getRootPrefix() {
    const path = window.location.pathname || '';
    if (path.includes('/xk92m-manage/')) return '../';
    return '';
  }

  function getCurrentPageKey() {
    const metaPage = document.querySelector('meta[name="pelwatta-page"]');
    if (metaPage && metaPage.getAttribute('content')) {
      return metaPage.getAttribute('content').trim();
    }
    const path = window.location.pathname || '';
    const segments = path.split('/').filter(Boolean);
    let last = (segments[segments.length - 1] || 'index.html').split('?')[0].split('#')[0];
    if (!last || last === 'school-website' || !last.includes('.')) {
      return 'home';
    }
    const key = last.replace(/\.html$/i, '');
    if (key === 'index') return 'home';
    return PAGE_META[key] ? key : '404';
  }

  function getCurrentPageName() {
    const key = getCurrentPageKey();
    if (key === 'home') return 'index.html';
    if (key === '404') return '404.html';
    return key + '.html';
  }

  function getShortLang(lang) {
    if (lang === 'si') return 'සිං';
    if (lang === 'ta') return 'த';
    return 'EN';
  }

  function getLang() {
    return (window.i18n && window.i18n.getLanguage)
      ? window.i18n.getLanguage()
      : (localStorage.getItem('pelwatta_lang') || localStorage.getItem('site_lang') || 'si');
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const ms = timeoutMs || 10000;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      const opts = Object.assign({}, options || {});
      if (ctrl) opts.signal = ctrl.signal;
      return await fetch(cleanRelPath(url).startsWith('http') ? url : url, opts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function ensureWebFontsLoaded() {
    if (document.getElementById('pelwatta-google-fonts')) return;
    const link = document.createElement('link');
    link.id = 'pelwatta-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Sinhala:wght@400;600;700;800&family=Noto+Sans+Tamil:wght@400;600;700;800&display=swap';
    document.head.appendChild(link);
  }

  // =========================================================================
  // HEADER RENDERING & KEYBOARD NAVIGATION
  // =========================================================================
  function closeAllDesktopDropdowns(root, exceptItem) {
    const scope = root || document;
    scope.querySelectorAll('.nav-item.has-dropdown').forEach(item => {
      if (exceptItem && item === exceptItem) return;
      item.classList.remove('open');
      const sub = item.querySelector('.nav-submenu');
      if (sub) sub.classList.remove('open');
      const btn = item.querySelector('.dropdown-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function renderHeader() {
    const root = document.getElementById('site-header-root') || document.getElementById('site-header');
    if (!root) return;

    const prefix = getRootPrefix();
    const current = getCurrentPageName();
    const curLang = getLang();
    const shortLabel = getShortLang(curLang);

    const s = siteSettings || DEFAULT_SETTINGS;
    const schoolNameStr = pickText(s.schoolName, curLang) || pickText(DEFAULT_SETTINGS.schoolName, curLang);
    const mottoStr = pickText(s.motto, curLang).trim();
    const nationalNoticeStr = pickText(s.nationalStatus, curLang).trim();
    const addressStr = pickText(s.address, curLang).trim();
    const phoneStr = (s.phones && Array.isArray(s.phones) && s.phones.length > 0 && s.phones[0]) ? String(s.phones[0]).trim() : '';
    const emailStr = (s.email || '').trim();

    // Build Navigation Menu Items Safely
    const navList = el('ul', { class: 'nav-menu', id: 'primary-nav-menu' });
    (menuItems || DEFAULT_MENU).forEach(item => {
      if (item.visible === false) return;
      if (item.children && Array.isArray(item.children) && item.children.length > 0) {
        const visibleChildren = item.children.filter(c => c.visible !== false);
        if (visibleChildren.length === 0) return;
        const isChildActive = visibleChildren.some(c => current === c.href);

        const submenuUl = el('ul', { class: 'nav-submenu', id: 'submenu-' + item.id });
        visibleChildren.forEach(c => {
          const isActive = current === c.href;
          submenuUl.appendChild(
            el('li', null,
              el('a', {
                href: prefix + cleanRelPath(c.href),
                class: 'submenu-link' + (isActive ? ' active' : '')
              }, pickText(c.label, curLang))
            )
          );
        });

        const toggleBtn = el('button', {
          type: 'button',
          class: 'dropdown-toggle' + (isChildActive ? ' active' : ''),
          'data-group': item.id,
          'aria-haspopup': 'true',
          'aria-expanded': 'false'
        }, [
          el('span', null, pickText(item.label, curLang)),
          ' ',
          el('span', { class: 'arrow-indicator', 'aria-hidden': 'true' }, '▾')
        ]);

        navList.appendChild(
          el('li', { class: 'nav-item has-dropdown', id: 'nav-item-' + item.id }, [toggleBtn, submenuUl])
        );
      } else if (item.href) {
        const cleanHref = cleanRelPath(item.href);
        const isActive = current === cleanHref || (current === '' && cleanHref === 'index.html');
        navList.appendChild(
          el('li', { class: 'nav-item' },
            el('a', {
              href: prefix + cleanHref,
              class: 'nav-link' + (isActive ? ' active' : '')
            }, pickText(item.label, curLang))
          )
        );
      }
    });

    // Top Contact Bar Content
    const topContactList = el('ul', { class: 'top-contact-list' });
    if (addressStr) {
      topContactList.appendChild(el('li', { class: 'top-contact-item' }, [
        el('span', { 'aria-hidden': 'true' }, '📍'),
        el('span', null, addressStr)
      ]));
    }
    if (phoneStr) {
      topContactList.appendChild(el('li', { class: 'top-contact-item' }, [
        el('span', { 'aria-hidden': 'true' }, '📞'),
        el('a', { href: 'tel:' + phoneStr.replace(/[^0-9+]/g, ''), style: 'color:inherit;text-decoration:none;' }, phoneStr)
      ]));
    }
    if (emailStr) {
      topContactList.appendChild(el('li', { class: 'top-contact-item' }, [
        el('span', { 'aria-hidden': 'true' }, '✉️'),
        el('a', { href: 'mailto:' + emailStr, style: 'color:inherit;text-decoration:none;' }, emailStr)
      ]));
    }
    if (!addressStr && !phoneStr && !emailStr) {
      topContactList.appendChild(el('li', { class: 'top-contact-item' }, [
        el('span', null, schoolNameStr)
      ]));
    }

    const searchLabel = curLang === 'si' ? 'වෙබ් අඩවිය සොයන්න' : (curLang === 'ta' ? 'இணையத்தளத்தில் தேடுக' : 'Search website');

    // Header Nodes
    const headerChildren = [];
    if (nationalNoticeStr) {
      headerChildren.push(
        el('div', { class: 'national-notice-bar' },
          el('div', { class: 'container' },
            el('span', { class: 'national-notice-text' }, nationalNoticeStr)
          )
        )
      );
    }

    headerChildren.push(
      el('div', { class: 'top-bar desktop-only-bar' },
        el('div', { class: 'container top-bar-inner' }, [
          topContactList,
          el('div', { style: 'display:flex;align-items:center;gap:12px;' }, [
            el('button', {
              type: 'button',
              class: 'search-trigger-btn',
              'aria-label': searchLabel,
              title: searchLabel
            }, '🔍'),
            el('div', { class: 'lang-desktop-switch', role: 'group', 'aria-label': 'Language Selector' }, [
              el('button', { type: 'button', class: 'lang-btn' + (curLang === 'si' ? ' active' : ''), 'data-lang': 'si', 'aria-pressed': curLang === 'si' ? 'true' : 'false' }, 'සිංහල'),
              el('button', { type: 'button', class: 'lang-btn' + (curLang === 'ta' ? ' active' : ''), 'data-lang': 'ta', 'aria-pressed': curLang === 'ta' ? 'true' : 'false' }, 'தமிழ்'),
              el('button', { type: 'button', class: 'lang-btn' + (curLang === 'en' ? ' active' : ''), 'data-lang': 'en', 'aria-pressed': curLang === 'en' ? 'true' : 'false' }, 'English')
            ])
          ])
        ])
      )
    );

    const brandTextChildren = [el('span', { class: 'brand-title' }, schoolNameStr)];
    if (addressStr) brandTextChildren.push(el('span', { class: 'brand-subtitle desktop-only-sub' }, addressStr));
    if (mottoStr) brandTextChildren.push(el('span', { class: 'brand-motto desktop-only-sub' }, mottoStr));

    const headerEl = el('header', { class: 'site-header' }, [
      ...headerChildren,
      el('div', { class: 'brand-bar-wrapper' },
        el('div', { class: 'container' },
          el('div', { class: 'brand-nav-bar' }, [
            el('a', { href: prefix + 'index.html', class: 'brand-link', 'aria-label': schoolNameStr }, [
              el('img', { src: prefix + 'images/crest.svg', alt: schoolNameStr, class: 'crest-img', width: '40', height: '40' }),
              el('div', { class: 'brand-text' }, brandTextChildren)
            ]),
            el('div', { class: 'header-actions' }, [
              el('button', {
                type: 'button',
                class: 'search-trigger-btn',
                'aria-label': searchLabel,
                title: searchLabel
              }, '🔍'),
              el('div', { class: 'lang-mobile-dropdown', id: 'lang-mobile-dropdown' }, [
                el('button', {
                  type: 'button',
                  class: 'lang-dropdown-btn',
                  id: 'mobile-lang-btn',
                  'aria-haspopup': 'true',
                  'aria-expanded': 'false',
                  'aria-label': 'Select Language'
                }, el('span', { id: 'mobile-lang-label' }, shortLabel + ' ▾')),
                el('div', { class: 'lang-dropdown-menu', id: 'mobile-lang-menu', role: 'menu' }, [
                  el('button', { type: 'button', class: 'lang-menu-item' + (curLang === 'si' ? ' active' : ''), 'data-lang': 'si', role: 'menuitem' }, 'සිංහල (Sinhala)'),
                  el('button', { type: 'button', class: 'lang-menu-item' + (curLang === 'ta' ? ' active' : ''), 'data-lang': 'ta', role: 'menuitem' }, 'தமிழ் (Tamil)'),
                  el('button', { type: 'button', class: 'lang-menu-item' + (curLang === 'en' ? ' active' : ''), 'data-lang': 'en', role: 'menuitem' }, 'English (English)')
                ])
              ]),
              el('button', {
                type: 'button',
                class: 'mobile-toggle',
                id: 'mobile-nav-toggle',
                'aria-label': 'Toggle navigation menu',
                'aria-expanded': 'false',
                'aria-controls': 'primary-nav-menu'
              }, '☰')
            ]),
            el('nav', { class: 'nav-container', id: 'nav-container', 'aria-label': 'Primary Navigation' }, navList)
          ])
        )
      )
    ]);

    clearEl(root);
    root.appendChild(headerEl);
    attachHeaderEvents(root);
  }

  function switchLanguage(lang) {
    if (window.i18n && window.i18n.setLanguage) {
      window.i18n.setLanguage(lang);
    } else {
      try {
        localStorage.setItem('pelwatta_lang', lang);
        localStorage.setItem('site_lang', lang);
      } catch (e) {}
      document.documentElement.lang = lang;
      document.documentElement.className = 'lang-' + lang;
      renderHeader();
      renderFooter();
      updateSeoMetadata();
      window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
    }
  }

  function attachHeaderEvents(root) {
    root.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        switchLanguage(btn.getAttribute('data-lang'));
      });
    });

    const mobileLangBtn = root.querySelector('#mobile-lang-btn');
    const mobileLangMenu = root.querySelector('#mobile-lang-menu');
    if (mobileLangBtn && mobileLangMenu) {
      mobileLangBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = mobileLangMenu.classList.toggle('open');
        mobileLangBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    const mobileNavToggle = root.querySelector('#mobile-nav-toggle');
    const navMenu = root.querySelector('#primary-nav-menu');
    if (mobileNavToggle && navMenu) {
      mobileNavToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = navMenu.classList.toggle('open');
        mobileNavToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        mobileNavToggle.textContent = isOpen ? '✕' : '☰';
      });
      navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navMenu.classList.remove('open');
          mobileNavToggle.setAttribute('aria-expanded', 'false');
          mobileNavToggle.textContent = '☰';
        });
      });
    }

    root.querySelectorAll('.dropdown-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const parent = btn.closest('.has-dropdown');
        if (!parent) return;
        const willOpen = !parent.classList.contains('open');
        closeAllDesktopDropdowns(root, parent);
        parent.classList.toggle('open', willOpen);
        const sub = parent.querySelector('.nav-submenu');
        if (sub) sub.classList.toggle('open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      btn.addEventListener('keydown', (e) => {
        const parent = btn.closest('.has-dropdown');
        const sub = parent ? parent.querySelector('.nav-submenu') : null;
        if (e.key === 'ArrowDown' && parent && sub) {
          e.preventDefault();
          closeAllDesktopDropdowns(root, parent);
          parent.classList.add('open');
          sub.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          const firstLink = sub.querySelector('a');
          if (firstLink) firstLink.focus();
        } else if (e.key === 'Escape' && parent) {
          closeAllDesktopDropdowns(root);
          btn.focus();
        }
      });
    });

    root.querySelectorAll('.nav-submenu').forEach(sub => {
      sub.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const parent = sub.closest('.has-dropdown');
          const toggle = parent ? parent.querySelector('.dropdown-toggle') : null;
          closeAllDesktopDropdowns(root);
          if (toggle) toggle.focus();
        }
      });
    });

    root.querySelectorAll('.search-trigger-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openSearchOverlay(btn);
      });
    });

    if (!globalListenersBound) {
      globalListenersBound = true;
      document.addEventListener('click', () => {
        const mMenu = document.getElementById('mobile-lang-menu');
        const mBtn = document.getElementById('mobile-lang-btn');
        if (mMenu && mMenu.classList.contains('open')) {
          mMenu.classList.remove('open');
          if (mBtn) mBtn.setAttribute('aria-expanded', 'false');
        }
        closeAllDesktopDropdowns(document);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeAllDesktopDropdowns(document);
          const mMenu = document.getElementById('mobile-lang-menu');
          const mBtn = document.getElementById('mobile-lang-btn');
          if (mMenu && mMenu.classList.contains('open')) {
            mMenu.classList.remove('open');
            if (mBtn) {
              mBtn.setAttribute('aria-expanded', 'false');
              mBtn.focus();
            }
          }
          const nav = document.getElementById('primary-nav-menu');
          const toggle = document.getElementById('mobile-nav-toggle');
          if (nav && nav.classList.contains('open')) {
            nav.classList.remove('open');
            if (toggle) {
              toggle.setAttribute('aria-expanded', 'false');
              toggle.textContent = '☰';
              toggle.focus();
            }
          }
        }
      });
    }
  }

  // =========================================================================
  // FOOTER RENDERING (NO UNFILLED OR INVENTED DETAILS)
  // =========================================================================
  function renderFooter() {
    const root = document.getElementById('site-footer-root') || document.getElementById('site-footer');
    if (!root) return;

    const prefix = getRootPrefix();
    const curLang = getLang();
    const s = siteSettings || DEFAULT_SETTINGS;

    const schoolNameStr = pickText(s.schoolName, curLang) || pickText(DEFAULT_SETTINGS.schoolName, curLang);
    const mottoStr = pickText(s.motto, curLang).trim();
    const addressStr = pickText(s.address, curLang).trim();
    const hoursStr = pickText(s.officeHours, curLang).trim();
    const footerTextStr = pickText(s.footerText, curLang).trim();
    const devCredit = (s.developerCredit || 'Website developed by S.A.Chanuk Mithuja').trim();
    const censusNo = (s.censusNo && String(s.censusNo).trim()) ? String(s.censusNo).trim() : '';

    const phoneStr = (s.phones && Array.isArray(s.phones) && s.phones.length > 0 && s.phones[0]) ? String(s.phones[0]).trim() : '';
    const emailStr = (s.email || '').trim();
    const isRealFb = isRealExternalUrl(s.facebookUrl) && s.facebookUrl.toLowerCase().includes('facebook.com');
    const isRealYt = isRealExternalUrl(s.youtubeUrl);
    const isRealWa = isRealExternalUrl(s.whatsappUrl);

    const freeEduText = (curLang === 'si')
      ? 'ශ්‍රී ලංකා රජයේ නිදහස් අධ්‍යාපන සේවාවකි'
      : (curLang === 'ta' ? 'இலங்கை அரச இலவச கல்வி சேவை' : 'Free Government Education Service of Sri Lanka');

    const quickLinksTitle = (curLang === 'si') ? 'ක්ෂණික සබැඳි' : (curLang === 'ta' ? 'விரைவு இணைப்புகள்' : 'Quick Links');
    const servicesTitle = (curLang === 'si') ? 'සේවාවන් හා නීතිමය' : (curLang === 'ta' ? 'சேவைகள் & சட்டம்' : 'Services & Legal');
    const contactTitle = (curLang === 'si') ? 'සම්බන්ධතා' : (curLang === 'ta' ? 'தொடர்புகள்' : 'Contact');

    // Social Links Container (shown only if real URLs saved)
    let socialRow = null;
    if (isRealFb || isRealYt || isRealWa) {
      const links = [];
      if (isRealFb) links.push(el('a', { href: s.facebookUrl, target: '_blank', rel: 'noopener noreferrer', style: 'color:var(--gold-light);font-size:0.95rem;', 'aria-label': 'Facebook' }, '📘 Facebook'));
      if (isRealYt) links.push(el('a', { href: s.youtubeUrl, target: '_blank', rel: 'noopener noreferrer', style: 'color:var(--gold-light);font-size:0.95rem;', 'aria-label': 'YouTube' }, '▶️ YouTube'));
      if (isRealWa) links.push(el('a', { href: s.whatsappUrl, target: '_blank', rel: 'noopener noreferrer', style: 'color:var(--gold-light);font-size:0.95rem;', 'aria-label': 'WhatsApp' }, '💬 WhatsApp'));
      socialRow = el('div', { style: 'display:flex;gap:12px;margin-top:12px;align-items:center;flex-wrap:wrap;' }, links);
    }

    const col1Children = [
      el('div', { style: 'display:flex;align-items:center;gap:0.75rem;margin-bottom:1rem;' }, [
        el('img', { src: prefix + 'images/crest.svg', alt: schoolNameStr, width: '48', height: '48', style: 'width:48px;height:48px;' }),
        el('div', null, [
          el('h4', { style: 'color:#ffffff;font-size:1.05rem;font-weight:800;margin:0;' }, schoolNameStr),
          mottoStr ? el('p', { style: 'color:var(--gold-light);font-size:0.8125rem;font-weight:600;margin:2px 0 0;' }, mottoStr) : null
        ])
      ])
    ];
    if (footerTextStr) {
      col1Children.push(el('p', { style: 'color:#cbd5e1;font-size:0.875rem;line-height:1.6;margin-bottom:1rem;' }, footerTextStr));
    }
    if (censusNo) {
      col1Children.push(el('p', { style: 'font-size:0.8125rem;color:#cbd5e1;margin:2px 0;' }, '🏛️ Census No: ' + censusNo + ' · MoE Sri Lanka'));
    }
    if (socialRow) col1Children.push(socialRow);

    const quickList = [
      ['index.html', { si: 'මුල් පිටුව', ta: 'முகப்பு', en: 'Home' }],
      ['about.html', { si: 'පාසල පිළිබඳව', ta: 'எங்களைப் பற்றி', en: 'About Us' }],
      ['academic.html', { si: 'අධ්‍යයන අංශය', ta: 'கல்விப் பிரிவு', en: 'Academics' }],
      ['student-life.html', { si: 'ශිෂ්‍ය ජීවිතය', ta: 'மாணவர் வாழ்க்கை', en: 'Student Life' }],
      ['gallery.html', { si: 'ඡායාරූප ගැලරිය', ta: 'படத்தொகுப்பு', en: 'Gallery' }],
      ['news.html', { si: 'පුවත් සහ නිවේදන', ta: 'செய்திகள்', en: 'News & Events' }],
      ['notices.html', { si: 'නිවේදන සහ දින දර්ශනය', ta: 'அறிவிப்புகள்', en: 'Notices' }]
    ];
    const svcList = [
      ['admissions.html', { si: 'ඇතුළත් වීම්', ta: 'சேர்க்கை', en: 'Admissions' }],
      ['downloads.html', { si: 'බාගත කිරීම් (PDF)', ta: 'பதிவிறக்கங்கள்', en: 'Downloads' }],
      ['sds-parents.html', { si: 'පාසල් සංවර්ධන සමිතිය', ta: 'அபிவிருத்தி சங்கம்', en: 'SDS & Parents' }],
      ['contact.html', { si: 'සම්බන්ධ කර ගැනීමට', ta: 'தொடர்பு', en: 'Contact Us' }],
      ['privacy.html', { si: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය', ta: 'தனியுரிமைக் கொள்கை', en: 'Privacy Policy' }],
      ['terms.html', { si: 'භාවිත නියමයන්', ta: 'விதிமுறைகள்', en: 'Terms of Use' }]
    ];

    const contactInfoNodes = [];
    if (addressStr) contactInfoNodes.push(el('p', { style: 'margin:0;' }, '📍 ' + addressStr));
    if (phoneStr) {
      contactInfoNodes.push(el('p', { style: 'margin:0.45rem 0 0;' }, [
        '📞 ',
        el('a', { href: 'tel:' + phoneStr.replace(/[^0-9+]/g, ''), style: 'color:inherit;text-decoration:none;' }, phoneStr)
      ]));
    }
    if (emailStr) {
      contactInfoNodes.push(el('p', { style: 'margin:0.4rem 0 0;' }, [
        '✉️ ',
        el('a', { href: 'mailto:' + emailStr, style: 'color:inherit;text-decoration:none;' }, emailStr)
      ]));
    }
    if (hoursStr) {
      contactInfoNodes.push(el('p', { style: 'margin:0.5rem 0 0;color:var(--gold-light);' }, '🕒 ' + hoursStr));
    }
    contactInfoNodes.push(
      el('p', { style: 'margin-top:0.65rem;' },
        el('a', { href: prefix + 'contact.html', style: 'color:var(--gold-light);font-weight:600;' },
          (curLang === 'si' ? 'සම්බන්ධතා පිටුව බලන්න' : (curLang === 'ta' ? 'தொடர்பு பக்கத்தைப் பார்க்கவும்' : 'View Contact Page')) + ' →'
        )
      )
    );

    const footerEl = el('footer', { class: 'site-footer' }, [
      el('div', { class: 'container footer-grid' }, [
        el('div', null, col1Children),
        el('div', null, [
          el('h4', { class: 'footer-col-title' }, quickLinksTitle),
          el('ul', { class: 'footer-links' }, quickList.map(([h, lbl]) =>
            el('li', null, el('a', { href: prefix + h }, pickText(lbl, curLang)))
          ))
        ]),
        el('div', null, [
          el('h4', { class: 'footer-col-title' }, servicesTitle),
          el('ul', { class: 'footer-links' }, svcList.map(([h, lbl]) =>
            el('li', null, el('a', { href: prefix + h }, pickText(lbl, curLang)))
          ))
        ]),
        el('div', null, [
          el('h4', { class: 'footer-col-title' }, contactTitle),
          el('div', { style: 'font-size:0.875rem;color:#cbd5e1;line-height:1.7;' }, contactInfoNodes)
        ])
      ]),
      el('div', { class: 'footer-bottom' },
        el('div', { class: 'container', style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;' }, [
          el('div', null, [
            document.createTextNode('© ' + new Date().getFullYear() + ' ' + schoolNameStr + '. '),
            el('div', { style: 'font-size:0.75rem;opacity:0.85;margin-top:0.25rem;' }, devCredit)
          ]),
          el('div', null,
            el('span', { style: 'font-size:0.85rem;color:var(--gold-light);' }, freeEduText)
          )
        ])
      )
    ]);

    clearEl(root);
    root.appendChild(footerEl);
  }

  // =========================================================================
  // SITE SEARCH OVERLAY (SAFE DOM + FOCUS RESTORE)
  // =========================================================================
  async function loadSearchIndex() {
    if (searchIndex) return searchIndex;
    if (isSearchLoading) return [];
    isSearchLoading = true;
    const prefix = getRootPrefix();
    const items = [];

    try {
      const menuRes = await fetchWithTimeout(prefix + 'content/menu.json?_v=1.0', null, 8000).catch(() => null);
      if (menuRes && menuRes.ok) {
        const menu = await menuRes.json();
        const walkMenu = (list) => {
          (list || []).forEach(m => {
            if (m.visible !== false && m.href) {
              items.push({
                type: 'menu',
                typeLabel: { si: 'මෙනුව', ta: 'பட்டி', en: 'Menu' },
                title: m.label,
                snippet: m.label,
                href: prefix + cleanRelPath(m.href)
              });
            }
            if (m.children) walkMenu(m.children);
          });
        };
        walkMenu(menu);
      }
    } catch (e) {}

    try {
      const newsRes = await fetchWithTimeout(prefix + 'content/news/index.json?_v=1.0', null, 8000).catch(() => null);
      if (newsRes && newsRes.ok) {
        const newsData = await newsRes.json();
        const arr = Array.isArray(newsData) ? newsData : (newsData.articles || []);
        arr.forEach(n => {
          items.push({
            type: 'news',
            typeLabel: { si: 'පුවත්', ta: 'செய்தி', en: 'News' },
            title: n.title,
            snippet: n.excerpt || n.summary || n.title,
            href: prefix + 'news-detail.html?id=' + encodeURIComponent(n.id)
          });
        });
      }
    } catch (e) {}

    try {
      const noticesRes = await fetchWithTimeout(prefix + 'content/notices.json?_v=1.0', null, 8000).catch(() => null);
      if (noticesRes && noticesRes.ok) {
        const notices = await noticesRes.json();
        (notices || []).forEach(n => {
          items.push({
            type: 'notice',
            typeLabel: { si: 'නිවේදන', ta: 'அறிவிப்பு', en: 'Notice' },
            title: n.title,
            snippet: n.text || n.content || n.title,
            href: prefix + 'notices.html'
          });
        });
      }
    } catch (e) {}

    try {
      const dlRes = await fetchWithTimeout(prefix + 'content/downloads/index.json?_v=1.0', null, 8000).catch(() => null);
      if (dlRes && dlRes.ok) {
        const dl = await dlRes.json();
        (dl.documents || []).forEach(d => {
          items.push({
            type: 'download',
            typeLabel: { si: 'බාගත කිරීම්', ta: 'பதிவிறக்கம்', en: 'PDF Download' },
            title: d.title,
            snippet: d.filename,
            href: prefix + 'downloads/' + cleanRelPath(d.filename)
          });
        });
      }
    } catch (e) {}

    try {
      const galRes = await fetchWithTimeout(prefix + 'content/gallery-items.json?_v=1.0', null, 8000).catch(() => null);
      if (galRes && galRes.ok) {
        const gal = await galRes.json();
        (gal || []).forEach(g => {
          items.push({
            type: 'gallery',
            typeLabel: { si: 'ඡායාරූප', ta: 'படம்', en: 'Gallery' },
            title: g.caption || g.alt || { si: 'ඡායාරූපය', ta: 'படம்', en: 'Photo' },
            snippet: g.caption || g.alt || '',
            href: prefix + 'gallery.html'
          });
        });
      }
    } catch (e) {}

    try {
      const cpRes = await fetchWithTimeout(prefix + 'content/custom-pages.json?_v=1.0', null, 8000).catch(() => null);
      if (cpRes && cpRes.ok) {
        const cp = await cpRes.json();
        (cp || []).forEach(p => {
          if (p.published) {
            items.push({
              type: 'page',
              typeLabel: { si: 'පිටුව', ta: 'பக்கம்', en: 'Page' },
              title: p.title,
              snippet: p.subtitle || p.description || p.title,
              href: prefix + 'page.html?p=' + encodeURIComponent(p.slug)
            });
          }
        });
      }
    } catch (e) {}

    searchIndex = items;
    isSearchLoading = false;
    return searchIndex;
  }

  function ensureSearchOverlayDom() {
    let overlay = document.getElementById('site-search-overlay');
    if (!overlay) {
      const input = el('input', {
        type: 'search',
        class: 'search-modal-input',
        id: 'search-modal-input',
        placeholder: 'පාසල් තොරතුරු සොයන්න / Search school website...',
        autocomplete: 'off',
        'aria-label': 'Search school website'
      });
      const closeBtn = el('button', {
        type: 'button',
        class: 'search-modal-close',
        id: 'search-modal-close',
        'aria-label': 'Close search',
        onClick: closeSearchOverlay
      }, '✕');

      overlay = el('div', {
        id: 'site-search-overlay',
        class: 'search-overlay',
        onClick: (e) => { if (e.target === overlay) closeSearchOverlay(); }
      },
        el('div', { class: 'search-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search Website' }, [
          el('div', { class: 'search-modal-header' }, [
            el('span', { class: 'search-modal-icon', 'aria-hidden': 'true' }, '🔍'),
            input,
            closeBtn
          ]),
          el('ul', { class: 'search-results-list', id: 'search-results-list' })
        ])
      );
      document.body.appendChild(overlay);

      input.addEventListener('input', () => performSearch(input.value));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) {
          closeSearchOverlay();
        }
      });
    }
    return overlay;
  }

  function openSearchOverlay(triggerEl) {
    lastFocusedBeforeSearch = triggerEl || document.activeElement;
    const overlay = ensureSearchOverlayDom();
    const curLang = getLang();
    const input = document.getElementById('search-modal-input');
    if (input) {
      input.placeholder = (curLang === 'si')
        ? 'පාසල් තොරතුරු සොයන්න (උදා: විභාග, පුවත්, ක්‍රීඩා)...'
        : (curLang === 'ta' ? 'தேடுக (எ.கா: பரீட்சை, செய்திகள்)...' : 'Search school website (e.g. exams, news, admissions)...');
      input.value = '';
    }
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { if (input) input.focus(); }, 40);

    loadSearchIndex().then(() => performSearch(''));
  }

  function closeSearchOverlay() {
    const overlay = document.getElementById('site-search-overlay');
    if (overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
    if (lastFocusedBeforeSearch && typeof lastFocusedBeforeSearch.focus === 'function') {
      lastFocusedBeforeSearch.focus();
      lastFocusedBeforeSearch = null;
    }
  }

  function appendHighlightedText(container, text, query) {
    if (!text) return;
    if (!query || !query.trim()) {
      container.appendChild(document.createTextNode(text));
      return;
    }
    const q = query.trim();
    const lowerText = text.toLowerCase();
    const lowerQ = q.toLowerCase();
    let idx = 0;
    while (idx < text.length) {
      const matchIdx = lowerText.indexOf(lowerQ, idx);
      if (matchIdx === -1) {
        container.appendChild(document.createTextNode(text.slice(idx)));
        break;
      }
      if (matchIdx > idx) {
        container.appendChild(document.createTextNode(text.slice(idx, matchIdx)));
      }
      container.appendChild(el('mark', null, text.slice(matchIdx, matchIdx + q.length)));
      idx = matchIdx + q.length;
    }
  }

  async function performSearch(query) {
    const listEl = document.getElementById('search-results-list');
    if (!listEl) return;

    const trimmed = (query || '').trim().toLowerCase();
    const curLang = getLang();

    if (!searchIndex) {
      clearEl(listEl);
      listEl.appendChild(el('li', { class: 'search-no-results' },
        curLang === 'si' ? 'දත්ත සූදානම් වෙමින් පවතී...' : (curLang === 'ta' ? 'தகவல் ஏற்றப்படுகிறது...' : 'Loading search index...')
      ));
      await loadSearchIndex();
    }

    clearEl(listEl);

    if (!trimmed) {
      listEl.appendChild(
        el('li', { style: 'padding:18px 14px;text-align:center;color:var(--color-gray-600);font-size:0.9rem;' },
          curLang === 'si'
            ? 'සොයන වචනය ඇතුළත් කරන්න (සිංහල, தமிழ், හෝ English).'
            : (curLang === 'ta' ? 'தேடல் சொல்லை உள்ளிடவும்.' : 'Type a keyword to search across news, pages, downloads, and gallery.')
        )
      );
      return;
    }

    const matches = [];
    (searchIndex || []).forEach(item => {
      const titleStr = pickText(item.title, curLang);
      const snippetStr = pickText(item.snippet, curLang);
      const allText = (
        titleStr + ' ' + snippetStr + ' ' +
        pickText(item.title, 'en') + ' ' + pickText(item.title, 'si') + ' ' + pickText(item.title, 'ta')
      ).toLowerCase();
      if (allText.includes(trimmed)) {
        matches.push({ item, titleStr, snippetStr });
      }
    });

    if (matches.length === 0) {
      const noResText = (curLang === 'si')
        ? '"' + query + '" සඳහා කිසිදු ප්‍රතිඵලයක් හමු නොවීය.'
        : (curLang === 'ta' ? '"' + query + '" க்கான முடிவுகள் எதுவும் இல்லை.' : 'No results found matching "' + query + '".');
      listEl.appendChild(el('li', { class: 'search-no-results' }, noResText));
      return;
    }

    matches.slice(0, 15).forEach(m => {
      const typeText = pickText(m.item.typeLabel, curLang);
      const badgeClass = m.item.type === 'news'
        ? 'badge-maroon'
        : (m.item.type === 'notice' ? 'badge-warning' : (m.item.type === 'download' ? 'badge-gold' : 'badge-neutral'));

      const titleSpan = el('span', { class: 'search-result-title' });
      appendHighlightedText(titleSpan, m.titleStr, query);

      const snippetDiv = el('div', { class: 'search-result-snippet' });
      appendHighlightedText(snippetDiv, m.snippetStr, query);

      const link = el('a', {
        href: m.item.href,
        class: 'search-result-item',
        onClick: () => closeSearchOverlay()
      }, [
        el('div', { class: 'search-result-top' }, [
          titleSpan,
          el('span', { class: 'badge ' + badgeClass }, typeText)
        ]),
        snippetDiv
      ]);

      listEl.appendChild(el('li', null, link));
    });
  }

  // =========================================================================
  // SHARED ACCESSIBLE LIGHTBOX (KEYBOARD + SWIPE + CONTROLS)
  // =========================================================================
  let lbItems = [];
  let lbIndex = 0;
  let lbPrevFocus = null;

  function ensureLightboxDom() {
    let modal = document.getElementById('shared-lightbox-modal');
    if (modal) return modal;

    const closeBtn = el('button', { type: 'button', class: 'lightbox-ctrl-btn lightbox-close', id: 'slb-close', 'aria-label': 'Close gallery image', onClick: closeLightbox }, '✕');
    const prevBtn = el('button', { type: 'button', class: 'lightbox-ctrl-btn lightbox-prev', id: 'slb-prev', 'aria-label': 'Previous image', onClick: () => stepLightbox(-1) }, '❮');
    const nextBtn = el('button', { type: 'button', class: 'lightbox-ctrl-btn lightbox-next', id: 'slb-next', 'aria-label': 'Next image', onClick: () => stepLightbox(1) }, '❯');
    const img = el('img', { class: 'lightbox-img', id: 'slb-img', alt: '' });
    const cap = el('div', { class: 'lightbox-caption', id: 'slb-caption' });
    const counter = el('div', { class: 'lightbox-counter', id: 'slb-counter' });

    modal = el('div', {
      id: 'shared-lightbox-modal',
      class: 'lightbox-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Image Gallery Lightbox',
      onClick: (e) => { if (e.target === modal) closeLightbox(); }
    },
      el('div', { class: 'lightbox-content' }, [closeBtn, prevBtn, nextBtn, img, cap, counter])
    );

    let startX = 0;
    let startY = 0;
    modal.addEventListener('touchstart', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      }
    }, { passive: true });
    modal.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });

    document.body.appendChild(modal);
    return modal;
  }

  function updateLightboxView() {
    if (!lbItems.length) return;
    const item = lbItems[lbIndex] || {};
    const imgEl = document.getElementById('slb-img');
    const capEl = document.getElementById('slb-caption');
    const cntEl = document.getElementById('slb-counter');
    const prevBtn = document.getElementById('slb-prev');
    const nextBtn = document.getElementById('slb-next');

    if (imgEl) {
      imgEl.src = cleanRelPath(item.src || item.image || '');
      imgEl.alt = item.alt || item.caption || '';
    }
    if (capEl) capEl.textContent = item.caption || '';
    if (cntEl) cntEl.textContent = lbItems.length > 1 ? (lbIndex + 1) + ' / ' + lbItems.length : '';
    if (prevBtn) prevBtn.style.display = lbItems.length > 1 ? 'flex' : 'none';
    if (nextBtn) nextBtn.style.display = lbItems.length > 1 ? 'flex' : 'none';
  }

  function stepLightbox(delta) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    updateLightboxView();
  }

  function openLightbox(itemsOrUrl, indexOrCaption) {
    lbPrevFocus = document.activeElement;
    const modal = ensureLightboxDom();
    if (Array.isArray(itemsOrUrl)) {
      lbItems = itemsOrUrl;
      lbIndex = Math.max(0, Math.min(indexOrCaption || 0, lbItems.length - 1));
    } else {
      lbItems = [{ src: String(itemsOrUrl || ''), caption: String(indexOrCaption || '') }];
      lbIndex = 0;
    }
    updateLightboxView();
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    const closeBtn = document.getElementById('slb-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    const modal = document.getElementById('shared-lightbox-modal');
    if (modal) modal.classList.remove('open');
    const imgEl = document.getElementById('slb-img');
    if (imgEl) imgEl.removeAttribute('src');
    document.body.style.overflow = '';
    if (lbPrevFocus && typeof lbPrevFocus.focus === 'function') {
      lbPrevFocus.focus();
      lbPrevFocus = null;
    }
  }

  // =========================================================================
  // DYNAMIC PER-PAGE SEO METADATA & SCHEMA.ORG SCHOOL JSON-LD
  // =========================================================================
  function ensureMetaTag(attrName, attrVal, content) {
    if (!content) return;
    let tag = document.querySelector('meta[' + attrName + '="' + attrVal + '"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attrName, attrVal);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  }

  function updateSeoMetadata(override) {
    if (override) customSeoOverride = override;
    const curLang = getLang();
    const s = siteSettings || DEFAULT_SETTINGS;
    let baseUrl = (s.siteBaseUrl && /^https?:\/\//i.test(s.siteBaseUrl)) ? s.siteBaseUrl.trim() : SITE_DEFAULT_BASE;
    if (!baseUrl.endsWith('/')) baseUrl += '/';

    const schoolName = pickText(s.schoolName, curLang) || pickText(DEFAULT_SETTINGS.schoolName, curLang);
    const pageKey = getCurrentPageKey();
    const metaDef = PAGE_META[pageKey] || PAGE_META.home;

    const titlePart = (customSeoOverride && customSeoOverride.title) || pickText(metaDef.title, curLang);
    const descStr = (customSeoOverride && customSeoOverride.description) || pickText(metaDef.desc, curLang);
    const relImg = cleanRelPath((customSeoOverride && customSeoOverride.image) || metaDef.image || 'images/campus-hero.jpg');
    const absImage = /^https?:\/\//i.test(relImg) ? relImg : (baseUrl + relImg);
    const fullTitle = pageKey === 'home' ? schoolName : (titlePart + ' — ' + schoolName);
    const pageUrl = baseUrl + (pageKey === 'home' ? '' : (pageKey + '.html'));

    document.title = fullTitle;
    ensureMetaTag('name', 'description', descStr);
    ensureMetaTag('property', 'og:type', pageKey === 'news-detail' ? 'article' : 'website');
    ensureMetaTag('property', 'og:site_name', schoolName);
    ensureMetaTag('property', 'og:title', fullTitle);
    ensureMetaTag('property', 'og:description', descStr);
    ensureMetaTag('property', 'og:image', absImage);
    ensureMetaTag('property', 'og:url', pageUrl);
    ensureMetaTag('name', 'twitter:card', 'summary_large_image');
    ensureMetaTag('name', 'twitter:title', fullTitle);
    ensureMetaTag('name', 'twitter:description', descStr);
    ensureMetaTag('name', 'twitter:image', absImage);

    // Build Schema.org School JSON-LD strictly from verified settings.json values
    const schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'School',
      name: pickText(s.schoolName, 'en') || schoolName,
      alternateName: [
        pickText(s.schoolName, 'si'),
        pickText(s.schoolName, 'ta')
      ].filter(Boolean),
      url: baseUrl,
      logo: baseUrl + 'images/crest.svg',
      image: absImage
    };

    const addrEn = pickText(s.address, curLang).trim();
    if (addrEn) {
      schemaObj.address = {
        '@type': 'PostalAddress',
        streetAddress: addrEn,
        addressCountry: 'LK'
      };
    }
    if (Array.isArray(s.phones) && s.phones.length > 0 && s.phones[0]) {
      schemaObj.telephone = String(s.phones[0]).trim();
    }
    if (s.email && String(s.email).trim()) {
      schemaObj.email = String(s.email).trim();
    }
    const sameAs = [];
    if (isRealExternalUrl(s.facebookUrl) && s.facebookUrl.includes('facebook.com')) sameAs.push(s.facebookUrl.trim());
    if (isRealExternalUrl(s.youtubeUrl)) sameAs.push(s.youtubeUrl.trim());
    if (sameAs.length > 0) schemaObj.sameAs = sameAs;

    let ldScript = document.getElementById('school-jsonld');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'school-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(schemaObj);
  }

  // =========================================================================
  // INITIALIZATION
  // =========================================================================
  async function loadSettings() {
    try {
      const prefix = getRootPrefix();
      const res = await fetchWithTimeout(prefix + 'content/settings.json?_v=1.0', null, 8000);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          siteSettings = Object.assign({}, DEFAULT_SETTINGS, data);
          renderHeader();
          renderFooter();
          updateSeoMetadata();
          window.dispatchEvent(new CustomEvent('settingsLoaded', { detail: { settings: siteSettings } }));
        }
      }
    } catch (e) {}
  }

  async function loadMenu() {
    try {
      const prefix = getRootPrefix();
      const res = await fetchWithTimeout(prefix + 'content/menu.json?_v=1.0', null, 8000);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          menuItems = data;
          renderHeader();
        }
      }
    } catch (e) {}
  }

  function initLayout() {
    ensureWebFontsLoaded();
    renderHeader();
    renderFooter();
    updateSeoMetadata();
    loadSettings();
    loadMenu();

    if (window.i18n && window.i18n.onLanguageChange) {
      window.i18n.onLanguageChange(() => {
        renderHeader();
        renderFooter();
        updateSeoMetadata();
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: getLang() } }));
      });
    }
  }

  window.Pelwatta = {
    getSettings: () => siteSettings,
    getMenu: () => menuItems,
    el,
    clearEl,
    pickText,
    cleanRelPath,
    isRealExternalUrl,
    fetchWithTimeout,
    openSearch: openSearchOverlay,
    closeSearch: closeSearchOverlay,
    openLightbox,
    closeLightbox,
    setPageMeta: updateSeoMetadata
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLayout);
  } else {
    initLayout();
  }
})(window, document);
