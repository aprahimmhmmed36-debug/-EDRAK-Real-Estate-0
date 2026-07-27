// ===== Lands Page =====
(function () {
  'use strict';

  var currentPage = 1;
  var perPage = 6;
  var currentView = 'grid';
  var filteredLands = [];

  function loadLands(filters, callback) {
    if (window.EdrakAPI) {
      var params = {};
      if (filters.type && filters.type.length > 0) params.type = filters.type.join(',');
      if (filters.city) params.city = filters.city;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minArea) params.minArea = filters.minArea;
      if (filters.maxArea) params.maxArea = filters.maxArea;

      window.EdrakAPI.lands.list(params).then(function (res) {
        callback(res.data || []);
      }).catch(function () {
        callback(filterLandsFromMock(filters));
      });
    } else {
      callback(filterLandsFromMock(filters));
    }
  }

  function filterLandsFromMock(filters) {
    var data = window.EdrakData;
    if (!data || !data.lands) return [];

    return data.lands.filter(function (land) {
      var match = true;

      if (filters.type && filters.type.length > 0) {
        if (filters.type.indexOf(land.type) === -1) match = false;
      }
      if (filters.city && land.city !== filters.city) match = false;
      if (filters.minPrice && land.total_price < filters.minPrice) match = false;
      if (filters.maxPrice && land.total_price > filters.maxPrice) match = false;
      if (filters.minArea && land.area < filters.minArea) match = false;
      if (filters.maxArea && land.area > filters.maxArea) match = false;

      return match;
    });
  }

  function renderLands() {
    var filters = getActiveFilters();
    var sortBy = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : 'latest';

    loadLands(filters, function (lands) {
      filteredLands = sortLands(lands, sortBy);

      var total = filteredLands.length;
      var countEl = document.getElementById('resultsCount');
      if (countEl) countEl.textContent = total;

      var totalPages = Math.ceil(total / perPage);
      if (totalPages < 1) totalPages = 1;
      if (currentPage > totalPages) currentPage = totalPages;

      var pageItems = paginateLands(filteredLands, currentPage, perPage);

      var grid = document.getElementById('landsGrid');
      var empty = document.getElementById('emptyState');

      if (pageItems.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.style.display = 'block';
      } else {
        if (empty) empty.style.display = 'none';
        grid.innerHTML = pageItems.map(function (land) {
          return window.renderLandCard(land);
        }).join('');
      }

      renderPagination(totalPages);
    });
  }

  function getActiveFilters() {
    var filters = {};

    var typeInputs = document.querySelectorAll('[data-filter="type"]:checked');
    if (typeInputs.length > 0) {
      filters.type = [];
      typeInputs.forEach(function (el) { filters.type.push(el.value); });
    }

    var cityInput = document.querySelector('[data-filter="city"]');
    if (cityInput) filters.city = cityInput.value;

    var minPrice = document.querySelector('[data-filter="min-price"]');
    var maxPrice = document.querySelector('[data-filter="max-price"]');
    if (minPrice && minPrice.value) filters.minPrice = parseInt(minPrice.value);
    if (maxPrice && maxPrice.value) filters.maxPrice = parseInt(maxPrice.value);

    var minArea = document.querySelector('[data-filter="min-area"]');
    var maxArea = document.querySelector('[data-filter="max-area"]');
    if (minArea && minArea.value) filters.minArea = parseInt(minArea.value);
    if (maxArea && maxArea.value) filters.maxArea = parseInt(maxArea.value);

    return filters;
  }

  function sortLands(lands, sortBy) {
    var sorted = lands.slice();

    switch (sortBy) {
      case 'price_asc':
        sorted.sort(function (a, b) { return a.total_price - b.total_price; });
        break;
      case 'price_desc':
        sorted.sort(function (a, b) { return b.total_price - a.total_price; });
        break;
      case 'area_asc':
        sorted.sort(function (a, b) { return a.area - b.area; });
        break;
      case 'area_desc':
        sorted.sort(function (a, b) { return b.area - a.area; });
        break;
      default:
        sorted.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
    }

    return sorted;
  }

  function paginateLands(items, page, perPage) {
    var start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }

  function renderPagination(totalPages) {
    var container = document.getElementById('pagination');
    if (!container) return;

    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    var html = '';
    html += '<button class="page-btn' + (currentPage <= 1 ? ' disabled' : '') + '" onclick="goToPage(' + (currentPage - 1) + ')" ' + (currentPage <= 1 ? 'disabled' : '') + '>‹</button>';

    for (var i = 1; i <= totalPages; i++) {
      html += '<button class="page-btn' + (i === currentPage ? ' active' : '') + '" onclick="goToPage(' + i + ')">' + i + '</button>';
    }

    html += '<button class="page-btn' + (currentPage >= totalPages ? ' disabled' : '') + '" onclick="goToPage(' + (currentPage + 1) + ')" ' + (currentPage >= totalPages ? 'disabled' : '') + '>›</button>';

    container.innerHTML = html;
  }

  window.goToPage = function (page) {
    currentPage = page;
    renderLands();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function setView(view) {
    currentView = view;
    var grid = document.getElementById('landsGrid');
    if (!grid) return;

    grid.className = 'lands-grid';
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
    document.querySelectorAll('[data-filter="status"][value=""]').forEach(function (el) {
      el.checked = true;
    });
    currentPage = 1;
    renderLands();
  }

  window.resetFilters = resetFilters;

  function initLands() {
    renderLands();

    document.addEventListener('change', function () {
      currentPage = 1;
      renderLands();
    });

    document.addEventListener('input', function () {
      currentPage = 1;
      renderLands();
    });

    var sortEl = document.getElementById('sortSelect');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        currentPage = 1;
        renderLands();
      });
    }

    document.addEventListener('languageChanged', function () {
      renderLands();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLands);
  } else {
    initLands();
  }
})();
