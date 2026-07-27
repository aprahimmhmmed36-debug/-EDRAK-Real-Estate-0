// ===== Home Page Renderer (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;
  var mock = window.EdrakData;

  function renderFeaturedProperties() {
    var container = document.getElementById('featuredProperties');
    if (!container) return;

    var render = function (properties) {
      container.innerHTML = properties.map(function (p) {
        return window.renderPropertyCard(p);
      }).join('');
    };

    if (api) {
      api.properties.featured().then(render).catch(function () {
        if (mock) render(mock.properties.filter(function (p) { return p.featured; }).slice(0, 3));
      });
    } else if (mock) {
      render(mock.properties.filter(function (p) { return p.featured; }).slice(0, 3));
    }
  }

  function renderStats() {
    var container = document.getElementById('statsGrid');
    if (!container) return;

    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };

    var render = function (stats) {
      var items = [
        { num: stats.properties || 0, label: t('stats.properties') },
        { num: stats.lands || 0, label: t('stats.lands') },
        { num: stats.clients || 0, label: t('stats.clients') },
        { num: stats.partners || 0, label: t('stats.partners') }
      ];
      container.innerHTML = items.map(function (item) {
        var numStr = lang === 'ar' ? item.num.toLocaleString('ar-SA') : item.num.toLocaleString('en-US');
        return '<div class="stat-item light" data-animate="fadeInUp"><div class="stat-number">' + numStr + '+</div><div class="stat-label">' + item.label + '</div></div>';
      }).join('');
      setTimeout(function () {
        document.querySelectorAll('#statsGrid .stat-item').forEach(function (el) { el.classList.add('animated'); });
      }, 100);
    };

    if (api) {
      api.dashboard.stats().then(function (data) { render(data.stats); }).catch(function () {
        if (mock && mock.stats) render(mock.stats);
      });
    } else if (mock && mock.stats) {
      render(mock.stats);
    }
  }

  function renderFeaturedProjects() {
    var container = document.getElementById('featuredProjects');
    if (!container) return;

    var render = function (projects) {
      container.innerHTML = projects.slice(0, 3).map(function (p) {
        return window.renderProjectCard(p);
      }).join('');
    };

    if (api) {
      api.projects.list({ limit: 3 }).then(function (data) { render(data.data); }).catch(function () {
        if (mock) render(mock.projects);
      });
    } else if (mock) {
      render(mock.projects);
    }
  }

  function renderFeaturedLands() {
    var container = document.getElementById('featuredLands');
    if (!container) return;

    var render = function (lands) {
      container.innerHTML = lands.map(function (l) {
        return window.renderLandCard(l);
      }).join('');
    };

    if (api) {
      api.lands.list({ limit: 3 }).then(function (data) { render(data.data); }).catch(function () {
        if (mock) render(mock.lands.filter(function (l) { return l.featured; }));
      });
    } else if (mock) {
      render(mock.lands.filter(function (l) { return l.featured; }));
    }
  }

  function renderTestimonials() {
    var container = document.getElementById('testimonialsGrid');
    if (!container || !mock || !mock.testimonials) return;
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var isAr = lang === 'ar';
    var icons = window.EdrakIcons;
    container.innerHTML = mock.testimonials.map(function (t) {
      var stars = '';
      for (var i = 0; i < t.rating; i++) stars += icons ? icons.inline('star', 18).replace('stroke="currentColor"', 'fill="var(--color-warning)" stroke="var(--color-warning)"') : '★';
      var name = isAr ? t.name_ar : t.name_en;
      var title = isAr ? t.title_ar : t.title_en;
      var text = isAr ? t.text_ar : t.text_en;
      return '<div class="card testimonial-card" data-animate="fadeInUp"><div class="testimonial-stars">' + stars + '</div><p class="testimonial-text">"' + text + '"</p><div class="testimonial-author"><div style="width:48px;height:48px;border-radius:50%;background:var(--color-primary);display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:18px">' + name.charAt(0) + '</div><div><div class="testimonial-author-name">' + name + '</div><div class="testimonial-author-title">' + title + '</div></div></div></div>';
    }).join('');
  }

  function renderPartners() {
    var container = document.getElementById('partnersStrip');
    if (!container || !mock || !mock.partners) return;
    container.innerHTML = mock.partners.map(function (p) {
      return window.renderPartnerLogo(p);
    }).join('');
  }

  function renderAIFeatures() {
    var container = document.getElementById('aiFeatures');
    if (!container) return;
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var icons = window.EdrakIcons;
    if (!icons) return;
    var features = [
      { icon: 'bar-chart-3', key: 'ai.evaluate' },
      { icon: 'trending-up', key: 'ai.feasibility' },
      { icon: 'search', key: 'ai.market' },
      { icon: 'bot', key: 'ai.assistant' },
    ];
    container.innerHTML = features.map(function (f) {
      return '<div class="ai-feature-card" onclick="location.href=\'pages/ai-center.html\'" data-animate="fadeInUp"><div class="ai-feature-icon">' + icons.inline(f.icon, 32) + '</div><h4>' + t(f.key) + '</h4><p style="font-size:var(--font-size-sm);color:var(--color-text-muted);margin-top:var(--spacing-sm)">' + t(f.key + '_desc') + '</p></div>';
    }).join('');
  }

  function initHome() {
    renderFeaturedProperties();
    renderStats();
    renderFeaturedProjects();
    renderFeaturedLands();
    renderTestimonials();
    renderPartners();
    renderAIFeatures();

    document.addEventListener('languageChanged', function () {
      renderFeaturedProperties();
      renderStats();
      renderFeaturedProjects();
      renderFeaturedLands();
      renderTestimonials();
      renderPartners();
      renderAIFeatures();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHome);
  } else {
    initHome();
  }
})();
