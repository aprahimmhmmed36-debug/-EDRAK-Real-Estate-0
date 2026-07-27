// ===== Properties Page (API-connected) =====
(function () {
  'use strict';

  var currentPage = 1;
  var perPage = 6;
  var currentView = 'grid';
  var api = window.EdrakAPI;

  function renderProperties() {
    var filters = window.EdrakFilter ? window.EdrakFilter.getActive() : {};
    var sortBy = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : 'latest';

    var params = { page: currentPage, limit: perPage, sort: sortBy };
    if (filters.type) params.type = filters.type;
    if (filters.city) params.city = filters.city;
    if (filters.status) {
      if (Array.isArray(filters.status)) params.status = filters.status[0];
      else params.status = filters.status;
    }
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.beds) params.beds = filters.beds;

    var countEl = document.getElementById('resultsCount');
    var grid = document.getElementById('propertiesGrid');
    var empty = document.getElementById('emptyState');

    var render = function (data) {
      if (countEl) countEl.textContent = data.total;
      if (grid) {
        if (data.data && data.data.length > 0) {
          if (empty) empty.style.display = 'none';
          grid.innerHTML = data.data.map(function (p) { return window.renderPropertyCard(p); }).join('');
        } else {
          grid.innerHTML = '';
          if (empty) empty.style.display = 'block';
        }
      }
      renderPagination(data.totalPages || 1);
    };

    if (api) {
      api.properties.list(params).then(render).catch(function () {
        if (countEl) countEl.textContent = '0';
        if (empty) empty.style.display = 'block';
      });
    } else {
      // Fallback to local mock
      var mockData = window.EdrakData;
      if (mockData && mockData.properties) {
        render({ data: mockData.properties, total: mockData.properties.length, totalPages: 1 });
      }
    }
  }

  function renderPagination(totalPages) {
    var container = document.getElementById('pagination');
    if (!container) return;
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    var html = '<button class="page-btn' + (currentPage <= 1 ? ' disabled' : '') + '" onclick="goToPage(' + (currentPage - 1) + ')" ' + (currentPage <= 1 ? 'disabled' : '') + '>‹</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button class="page-btn' + (i === currentPage ? ' active' : '') + '" onclick="goToPage(' + i + ')">' + i + '</button>';
    }
    html += '<button class="page-btn' + (currentPage >= totalPages ? ' disabled' : '') + '" onclick="goToPage(' + (currentPage + 1) + ')" ' + (currentPage >= totalPages ? 'disabled' : '') + '>›</button>';
    container.innerHTML = html;
  }

  window.goToPage = function (page) {
    currentPage = page;
    renderProperties();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function setView(view) {
    currentView = view;
    var grid = document.getElementById('propertiesGrid');
    if (!grid) return;
    grid.className = 'properties-grid';
    if (view === 'list') grid.classList.add('list-view');
    var gridBtn = document.getElementById('viewGrid');
    var listBtn = document.getElementById('viewList');
    if (gridBtn) gridBtn.classList.toggle('active', view === 'grid');
    if (listBtn) listBtn.classList.toggle('active', view === 'list');
  }
  window.setView = setView;

  function resetFilters() {
    document.querySelectorAll('[data-filter]').forEach(function (el) {
      if (el.type === 'checkbox') el.checked = false;
      else if (el.type === 'number') el.value = '';
      else el.value = '';
    });
    currentPage = 1;
    renderProperties();
  }
  window.resetFilters = resetFilters;

  function initProperties() {
    renderProperties();
    document.addEventListener('change', function () { currentPage = 1; renderProperties(); });
    document.addEventListener('input', function () { currentPage = 1; renderProperties(); });
    var sortEl = document.getElementById('sortSelect');
    if (sortEl) sortEl.addEventListener('change', function () { currentPage = 1; renderProperties(); });
    document.addEventListener('languageChanged', function () { renderProperties(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProperties);
  } else {
    initProperties();
  }
})();
