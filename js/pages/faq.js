(function () {
  'use strict';

  var faqData = [];
  var currentCategory = 'all';
  var searchQuery = '';

  function getLang() {
    return window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
  }

  function t(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  function buildFaqData() {
    var base = window.EdrakData && window.EdrakData.faq ? window.EdrakData.faq : [];
    var categories = ['general', 'buying', 'selling', 'financing'];
    faqData = base.map(function (item, i) {
      return {
        id: 'faq-' + i,
        category: categories[i % categories.length],
        q_ar: item.q_ar,
        q_en: item.q_en,
        a_ar: item.a_ar,
        a_en: item.a_en
      };
    });
  }

  function renderFaq() {
    var container = document.getElementById('faqList');
    var empty = document.getElementById('faqEmpty');
    if (!container) return;

    var lang = getLang();
    var filtered = faqData;

    if (currentCategory !== 'all') {
      filtered = filtered.filter(function (item) { return item.category === currentCategory; });
    }

    if (searchQuery) {
      var q = searchQuery.toLowerCase();
      filtered = filtered.filter(function (item) {
        var question = lang === 'ar' ? item.q_ar : item.q_en;
        var answer = lang === 'ar' ? item.a_ar : item.a_en;
        return question.toLowerCase().indexOf(q) !== -1 || answer.toLowerCase().indexOf(q) !== -1;
      });
    }

    if (filtered.length === 0) {
      container.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    container.innerHTML = filtered.map(function (item) {
      var question = lang === 'ar' ? item.q_ar : item.q_en;
      var answer = lang === 'ar' ? item.a_ar : item.a_en;
      return '<div class="faq-item" data-id="' + item.id + '">'
        + '<button class="faq-question" onclick="toggleFaq(this)">'
        + '<span>' + question + '</span>'
        + '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" class="faq-arrow"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>'
        + '</button>'
        + '<div class="faq-answer"><p>' + answer + '</p></div></div>';
    }).join('');
  }

  window.toggleFaq = function (btn) {
    var item = btn.parentElement;
    var isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(function (el) {
      el.classList.remove('open');
    });
    if (!isOpen) item.classList.add('open');
  };

  function initFaqTabs() {
    var tabs = document.querySelectorAll('.faq-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        currentCategory = tab.getAttribute('data-category');
        renderFaq();
      });
    });
  }

  function initFaqSearch() {
    var input = document.getElementById('faqSearchInput');
    if (!input) return;

    var debounceTimer;
    input.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        searchQuery = input.value.trim();
        renderFaq();
      }, 300);
    });
  }

  function initFaq() {
    buildFaqData();
    initFaqTabs();
    initFaqSearch();
    renderFaq();

    document.addEventListener('languageChanged', renderFaq);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFaq);
  } else {
    initFaq();
  }
})();
