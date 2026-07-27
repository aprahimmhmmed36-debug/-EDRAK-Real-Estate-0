// ===== Projects Page =====
(function () {
  'use strict';

  var currentPage = 1;
  var perPage = 6;
  var currentView = 'grid';
  var filteredProjects = [];

  function loadProjects(filters, callback) {
    if (window.EdrakAPI) {
      var params = {};
      if (filters.status) params.status = filters.status;
      if (filters.city) params.city = filters.city;

      window.EdrakAPI.projects.list(params).then(function (res) {
        callback(res.data || []);
      }).catch(function () {
        callback(filterProjectsFromMock(filters));
      });
    } else {
      callback(filterProjectsFromMock(filters));
    }
  }

  function filterProjectsFromMock(filters) {
    var data = window.EdrakData;
    if (!data || !data.projects) return [];

    return data.projects.filter(function (project) {
      var match = true;

      if (filters.status && project.status !== filters.status) match = false;
      if (filters.city && project.city !== filters.city) match = false;

      return match;
    });
  }

  function renderProjects() {
    var filters = getActiveFilters();
    var sortBy = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : 'latest';

    loadProjects(filters, function (projects) {
      filteredProjects = sortProjects(projects, sortBy);

      var total = filteredProjects.length;
      var countEl = document.getElementById('resultsCount');
      if (countEl) countEl.textContent = total;

      var totalPages = Math.ceil(total / perPage);
      if (totalPages < 1) totalPages = 1;
      if (currentPage > totalPages) currentPage = totalPages;

      var pageItems = paginateProjects(filteredProjects, currentPage, perPage);

      var grid = document.getElementById('projectsGrid');
      var empty = document.getElementById('emptyState');

      if (pageItems.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.style.display = 'block';
      } else {
        if (empty) empty.style.display = 'none';
        grid.innerHTML = pageItems.map(function (project) {
          return window.renderProjectCard(project);
        }).join('');
      }

      renderPagination(totalPages);
    });
  }

  function getActiveFilters() {
    var filters = {};

    var statusInput = document.querySelector('[data-filter="status"]:checked');
    if (statusInput && statusInput.value) filters.status = statusInput.value;

    var cityInput = document.querySelector('[data-filter="city"]');
    if (cityInput) filters.city = cityInput.value;

    return filters;
  }

  function sortProjects(projects, sortBy) {
    var sorted = projects.slice();

    switch (sortBy) {
      case 'name_asc':
        sorted.sort(function (a, b) {
          var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
          var aName = lang === 'ar' ? a.title_ar : a.title_en;
          var bName = lang === 'ar' ? b.title_ar : b.title_en;
          return aName < bName ? -1 : 1;
        });
        break;
      default:
        sorted.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
    }

    return sorted;
  }

  function paginateProjects(items, page, perPage) {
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
    renderProjects();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function setView(view) {
    currentView = view;
    var grid = document.getElementById('projectsGrid');
    if (!grid) return;

    grid.className = 'projects-grid';
    if (view === 'list') grid.classList.add('list-view');

    var gridBtn = document.getElementById('viewGrid');
    var listBtn = document.getElementById('viewList');
    if (gridBtn) gridBtn.classList.toggle('active', view === 'grid');
    if (listBtn) listBtn.classList.toggle('active', view === 'list');
  }

  window.setView = setView;

  function resetFilters() {
    document.querySelectorAll('[data-filter]').forEach(function (el) {
      if (el.type === 'radio') el.checked = el.value === '';
      else if (el.type === 'checkbox') el.checked = false;
      else if (el.type === 'number') el.value = '';
      else el.value = '';
    });
    currentPage = 1;
    renderProjects();
  }

  window.resetFilters = resetFilters;

  function initProjects() {
    renderProjects();

    document.addEventListener('change', function () {
      currentPage = 1;
      renderProjects();
    });

    var sortEl = document.getElementById('sortSelect');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        currentPage = 1;
        renderProjects();
      });
    }

    document.addEventListener('languageChanged', function () {
      renderProjects();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjects);
  } else {
    initProjects();
  }
})();
