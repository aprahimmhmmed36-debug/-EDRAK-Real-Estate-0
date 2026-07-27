// ===== Partners Page (API-connected) =====
(function () {
  'use strict';

  var currentFilter = 'all';
  var api = window.EdrakAPI;
  var mock = window.EdrakData;

  function renderPartners() {
    var grid = document.getElementById('partnersGrid');
    var count = document.getElementById('partnersCount');
    if (!grid) return;

    var render = function (data) {
      var list = data || [];
      var filtered = currentFilter === 'all' ? list : list.filter(function (p) { return p.type === currentFilter; });
      if (count) count.textContent = filtered.length;
      if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty-state"><p>' + (window.EdrakLang ? window.EdrakLang.t('common.no_results') : 'No results found') + '</p></div>';
        return;
      }
      grid.innerHTML = filtered.map(function (p) {
        return window.renderPartnerCard ? window.renderPartnerCard(p) : '<div class="partner-card"><h3>' + (p.name || p.name_en) + '</h3></div>';
      }).join('');
    };

    if (api) {
      api.partners.list(currentFilter === 'all' ? undefined : currentFilter).then(render).catch(function () {
        if (mock && mock.partners) render(mock.partners);
      });
    } else if (mock && mock.partners) {
      render(mock.partners);
    }
  }

  window.filterPartners = function (type) {
    currentFilter = type;
    renderPartners();
    document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.filter === type); });
  };

  function init() {
    renderPartners();
    document.addEventListener('languageChanged', renderPartners);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
