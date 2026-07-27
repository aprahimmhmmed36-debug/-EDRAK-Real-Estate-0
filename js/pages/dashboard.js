// ===== Dashboard Page (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;

  function getT(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  var dashboardData = null;

  function loadDashboard() {
    var loading = document.getElementById('loadingOverlay');
    if (loading) loading.style.display = 'flex';

    var render = function (data) {
      dashboardData = data;
      renderStats();
      renderRecentProperties();
      renderRecentRequests();
      if (loading) loading.style.display = 'none';
    };

    if (api) {
      api.dashboard.stats().then(render).catch(function () {
        dashboardData = window.EdrakData || {};
        renderStats();
        renderRecentProperties();
        renderRecentRequests();
        if (loading) loading.style.display = 'none';
      });
    } else {
      dashboardData = window.EdrakData || {};
      renderStats();
      renderRecentProperties();
      renderRecentRequests();
      if (loading) loading.style.display = 'none';
    }
  }

  function renderStats() {
    var container = document.getElementById('statsCards');
    if (!container) return;

    var stats = (dashboardData && dashboardData.stats) || { properties: 1250, lands: 480, clients: 8500, partners: 68 };
    var icons = window.EdrakIcons;

    var cards = [
      { icon: 'home', iconClass: 'primary', count: stats.properties || 0, label: getT('dashboard.properties') + ' | ' + getT('dashboard.total'), change: '+12%', changeClass: 'up' },
      { icon: 'map', iconClass: 'success', count: stats.lands || 0, label: getT('dashboard.lands') + ' | ' + getT('dashboard.active'), change: '+8%', changeClass: 'up' },
      { icon: 'users', iconClass: 'warning', count: stats.clients || 0, label: getT('dashboard.users') + ' | ' + getT('dashboard.pending'), change: '+3%', changeClass: 'up' },
      { icon: 'briefcase', iconClass: 'info', count: stats.partners || 0, label: getT('dashboard.partners') + ' | ' + getT('dashboard.completed'), change: '+5%', changeClass: 'up' }
    ];

    container.innerHTML = cards.map(function (c) {
      return '<div class="stat-card">' +
        '<div class="stat-card-icon ' + c.iconClass + '">' + (icons ? icons.inline(c.icon, 28) : '') + '</div>' +
        '<div class="stat-card-info">' +
        '<div class="stat-card-number">' + c.count.toLocaleString() + '</div>' +
        '<div class="stat-card-label">' + c.label + '</div>' +
        '<div class="stat-card-change ' + c.changeClass + '">' + c.change + '</div>' +
        '</div>' +
        '</div>';
    }).join('');
  }

  function renderRecentProperties() {
    var tbody = document.querySelector('#recentPropertiesTable tbody');
    if (!tbody) return;

    var recent = (dashboardData && dashboardData.recentProperties) || [];

    if (recent.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-text-muted)">' + getT('common.no_data') + '</td></tr>';
      return;
    }

    tbody.innerHTML = recent.slice(0, 5).map(function (p) {
      var title = window.EdrakLang && window.EdrakLang.getCurrent() === 'ar' ? (p.title_ar || p.title) : (p.title_en || p.title);
      var statusText = p.status === 'sale' || p.status === 'for_sale' ? getT('property.sale') : getT('property.rent');
      var statusClass = (p.status === 'sale' || p.status === 'for_sale') ? 'active' : 'pending';
      var price = p.price ? (Number(p.price).toLocaleString() + ' ' + getT('property.sar')) : '—';
      var date = p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : '—';
      return '<tr>' +
        '<td>' + title + '</td>' +
        '<td><span class="status-badge ' + statusClass + '">' + statusText + '</span></td>' +
        '<td>' + price + '</td>' +
        '<td>' + date + '</td>' +
        '</tr>';
    }).join('');
  }

  function renderRecentRequests() {
    var tbody = document.querySelector('#recentRequestsTable tbody');
    if (!tbody) return;

    var recent = (dashboardData && dashboardData.recentRequests) || [];

    if (recent.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-text-muted)">' + getT('common.no_data') + '</td></tr>';
      return;
    }

    tbody.innerHTML = recent.slice(0, 5).map(function (r) {
      var isAr = window.EdrakLang && window.EdrakLang.getCurrent() === 'ar';
      var name = isAr ? (r.name_ar || r.name) : (r.name_en || r.name);
      var type = isAr ? (r.type_ar || r.type) : (r.type_en || r.type);
      var statusClass = r.status || 'pending';
      var statusText = getT('dashboard.' + (r.status || 'pending'));
      var date = r.date || (r.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : '—');
      return '<tr>' +
        '<td>' + name + '</td>' +
        '<td>' + type + '</td>' +
        '<td><span class="status-badge ' + statusClass + '">' + statusText + '</span></td>' +
        '<td>' + date + '</td>' +
        '</tr>';
    }).join('');
  }

  function initSidebar() {
    var navItems = document.querySelectorAll('.dashboard-nav-item');
    navItems.forEach(function (item) {
      item.addEventListener('click', function () {
        navItems.forEach(function (n) { n.classList.remove('active'); });
        item.classList.add('active');

        var section = item.getAttribute('data-section');
        if (section === 'profile' || section === 'logout') {
          if (section === 'logout') {
            if (api) api.logout();
            window.location.href = 'login.html';
          }
          return;
        }

        var sidebar = document.getElementById('dashboardSidebar');
        var overlay = document.getElementById('sidebarOverlay');
        if (sidebar) sidebar.classList.remove('open');
        if (overlay) overlay.classList.remove('open');
      });
    });
  }

  function initMobileSidebar() {
    var toggle = document.getElementById('sidebarToggle');
    var close = document.getElementById('sidebarClose');
    var sidebar = document.getElementById('dashboardSidebar');
    var overlay = document.getElementById('sidebarOverlay');

    if (toggle) toggle.addEventListener('click', function () {
      if (sidebar) sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('open');
    });

    if (close) close.addEventListener('click', function () {
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
    });

    if (overlay) overlay.addEventListener('click', function () {
      if (sidebar) sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });
  }

  function initLanguageListener() {
    document.addEventListener('languageChanged', function () {
      renderStats();
      renderRecentProperties();
      renderRecentRequests();
    });
  }

  function init() {
    loadDashboard();
    initSidebar();
    initMobileSidebar();
    initLanguageListener();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
