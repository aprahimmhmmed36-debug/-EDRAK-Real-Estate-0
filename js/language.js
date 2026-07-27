// ===== EDRAK i18n System =====
(function () {
  'use strict';

  const STORAGE_KEY = 'edrak_lang';
  const DEFAULT_LANG = 'ar';

  let currentLang = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
  let translations = {};

  function getTranslations() {
    if (currentLang === 'ar') return AR;
    return EN;
  }

  function setDocumentDirection(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

  function getT(key) {
    return translations[key] || key;
  }

  function translatePage() {
    translations = getTranslations();

    // Translate elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const val = translations[key];
      if (!val) { console.warn('[i18n] Missing:', key); return; }

      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.getAttribute('data-i18n-type') === 'placeholder') el.placeholder = val;
        if (el.getAttribute('data-i18n-type') === 'value') el.value = val;
        return;
      }

      if (el.tagName === 'SELECT') {
        el.querySelectorAll('option').forEach(function (opt) {
          var ok = opt.getAttribute('data-i18n');
          if (ok && translations[ok]) opt.textContent = translations[ok];
        });
        return;
      }

      if (el.tagName === 'TITLE') {
        el.textContent = val + ' - ' + translations['app.name'];
        return;
      }

      el.textContent = val;
    });

    // Also handle [data-i18n-type] elements that lack data-i18n (use placeholder as key hint)
    document.querySelectorAll('[data-i18n-type]:not([data-i18n])').forEach(function (el) {
      var type = el.getAttribute('data-i18n-type');
      if (type === 'placeholder') {
        var ph = el.getAttribute('placeholder');
        if (ph && translations[ph]) el.placeholder = translations[ph];
      }
    });

    // Translate attributes
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var parts = pair.trim().split(':');
        if (parts.length === 2) {
          var attr = parts[0].trim(), key = parts[1].trim();
          if (translations[key]) el.setAttribute(attr, translations[key]);
        }
      });
    });

    // Translate titles
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-title');
      if (translations[key]) el.title = translations[key];
    });

    // Translate hardcoded filter spans inside labels (properties/lands etc.)
    document.querySelectorAll('.filter-check span, .filter-label-text').forEach(function (el) {
      var text = el.textContent.trim();
      if (text && translations[text]) el.textContent = translations[text];
    });
  }

  function switchLanguage(lang) {
    if (lang === currentLang) return;

    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    setDocumentDirection(lang);
    translatePage();

    // Update language switcher button text
    document.querySelectorAll('[data-i18n-switch]').forEach(function (el) {
      var switchKey = el.getAttribute('data-i18n-switch');
      if (translations[switchKey]) {
        el.textContent = translations[switchKey];
      }
    });

    // Update select city placeholder
    document.querySelectorAll('[data-i18n-city]').forEach(function (el) {
      var cityKey = el.getAttribute('data-i18n-city');
      if (translations[cityKey]) {
        el.textContent = translations[cityKey];
      }
    });

    document.dispatchEvent(new CustomEvent('languageChanged', {
      detail: { lang: lang }
    }));
  }

  function initLanguage() {
    setDocumentDirection(currentLang);
    translatePage();

    // Set up language switcher — toggle between ar/en
    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-lang-switch]');
      if (target) {
        var newLang = currentLang === 'ar' ? 'en' : 'ar';
        switchLanguage(newLang);
      }
    });
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLanguage);
  } else {
    initLanguage();
  }

  // Expose globally
  window.EdrakLang = {
    getCurrent: function () { return currentLang; },
    getTranslations: function () { return translations; },
    switchTo: switchLanguage,
    t: function (key) {
      return translations[key] || key;
    }
  };
})();
