// ===== Project Details Page =====
(function () {
  'use strict';

  var currentProject = null;

  function getProjectId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  function fetchProject(id) {
    if (window.EdrakAPI) {
      return window.EdrakAPI.projects.get(id).catch(function () {
        return getProjectFromMock(id);
      });
    }
    return new Promise(function (resolve) {
      resolve(getProjectFromMock(id));
    });
  }

  function getProjectFromMock(id) {
    var data = window.EdrakData;
    if (!data || !data.projects) return null;
    for (var i = 0; i < data.projects.length; i++) {
      if (data.projects[i].id === id) return data.projects[i];
    }
    return null;
  }

  function getTitle(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? project.title_ar : project.title_en;
  }

  function getLocation(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? project.location_ar : project.location_en;
  }

  function getDescription(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? project.description_ar : project.description_en;
  }

  function getDeveloper(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? project.developer_ar : project.developer_en;
  }

  function getFeatures(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? project.features_ar : project.features_en;
  }

  function renderDetails(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };

    var images = project.images || [project.image];
    var statusKey = 'projects.status.' + project.status;
    var statusText = t(statusKey);
    var features = getFeatures(project);

    // Main column
    var mainHTML = '';

    // Gallery
    mainHTML += '<div class="gallery-section">'
      + '<div class="gallery-main">'
      + '<img src="' + images[0] + '" alt="' + getTitle(project) + '">'
      + '</div></div>';

    // Overview
    mainHTML += '<div class="overview-section">'
      + '<div class="overview-header">'
      + '<h1 class="overview-title">' + getTitle(project) + '</h1>'
      + '<div class="overview-price"><span class="project-status ' + project.status + '">' + statusText + '</span></div>'
      + '</div>'
      + '<div class="overview-meta">'
      + '<div class="overview-meta-item"><strong>' + project.units + '</strong> ' + t('projects.units') + '</div>'
      + '<div class="overview-meta-item"><strong>' + getDeveloper(project) + '</strong></div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + getLocation(project) + '</div>'
      + '</div>'
      + '<p class="overview-description">' + getDescription(project) + '</p>'
      + '</div>';

    // Progress
    mainHTML += '<div class="overview-section">'
      + '<h2 data-i18n="projects.progress">' + t('projects.progress') + '</h2>'
      + '<div class="project-progress" style="margin-top:var(--spacing-lg)">'
      + '<div class="progress-bar"><div class="progress-fill" style="width:' + project.progress + '%"></div></div>'
      + '<div class="progress-text" style="margin-top:var(--spacing-sm)"><span>' + project.progress + '%</span></div>'
      + '</div></div>';

    // Project details
    mainHTML += '<div class="specs-section">'
      + '<h2 data-i18n="property.detail.specs">' + t('property.detail.specs') + '</h2>'
      + '<table class="specs-table">'
      + '<tr><td data-i18n="projects.developer">' + t('projects.developer') + '</td><td>' + getDeveloper(project) + '</td></tr>'
      + '<tr><td data-i18n="projects.status.ongoing">' + t('projects.status.ongoing') + '</td><td>' + statusText + '</td></tr>'
      + '<tr><td data-i18n="projects.units">' + t('projects.units') + '</td><td>' + project.units + '</td></tr>'
      + '<tr><td data-i18n="projects.progress">' + t('projects.progress') + '</td><td>' + project.progress + '%</td></tr>'
      + '<tr><td data-i18n="projects.start_date">' + t('projects.start_date') + '</td><td>' + window.EdrakHelpers.formatDate(project.start_date, lang) + '</td></tr>'
      + '<tr><td data-i18n="projects.end_date">' + t('projects.end_date') + '</td><td>' + window.EdrakHelpers.formatDate(project.end_date, lang) + '</td></tr>'
      + '</table></div>';

    // Features
    if (features && features.length) {
      mainHTML += '<div class="features-section">'
        + '<h2 data-i18n="property.detail.features">' + t('property.detail.features') + '</h2>'
        + '<div class="features-grid">';
      for (var f = 0; f < features.length; f++) {
        mainHTML += '<div class="feature-item">' + features[f] + '</div>';
      }
      mainHTML += '</div></div>';
    }

    // Location
    mainHTML += '<div class="location-section">'
      + '<h2 data-i18n="property.detail.location">' + t('property.detail.location') + '</h2>'
      + '<div class="location-map">'
      + '<div class="location-map-placeholder">'
      + '<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>'
      + '<span>' + getLocation(project) + '</span>'
      + '</div></div></div>';

    // Sidebar
    var sidebarHTML = '';

    sidebarHTML += '<div class="contact-card">'
      + '<h3 data-i18n="property.detail.contact">' + t('property.detail.contact') + '</h3>'
      + '<div class="contact-btn-group">'
      + '<button class="btn btn-primary" data-i18n="property.detail.contact">' + t('property.detail.contact') + '</button>'
      + '<button class="btn btn-success" data-i18n="property.detail.whatsapp"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> ' + t('property.detail.whatsapp') + '</button>'
      + '<button class="btn btn-outline" data-i18n="property.detail.appointment">' + t('property.detail.appointment') + '</button>'
      + '</div></div>';

    sidebarHTML += '<div class="contact-card">'
      + '<div class="action-buttons">'
      + '<button class="btn btn-outline" data-i18n="common.share">' + t('common.share') + '</button>'
      + '</div></div>';

    var container = document.getElementById('projectDetails');
    if (container) {
      container.innerHTML = '<div class="details-main">' + mainHTML + '</div><div class="details-sidebar">' + sidebarHTML + '</div>';
    }
  }

  function renderSimilar() {
    if (!currentProject) return;

    function renderFromList(projects) {
      var similar = projects.filter(function (p) {
        return p.id !== currentProject.id && (p.status === currentProject.status || p.city === currentProject.city);
      }).slice(0, 3);

      var container = document.getElementById('similarProjects');
      if (container) {
        container.innerHTML = similar.map(function (p) {
          return window.renderProjectCard(p);
        }).join('');
      }
    }

    if (window.EdrakAPI) {
      window.EdrakAPI.projects.list().then(function (res) {
        renderFromList(res.data || []);
      }).catch(function () {
        var data = window.EdrakData;
        if (data && data.projects) renderFromList(data.projects);
      });
    } else {
      var data = window.EdrakData;
      if (data && data.projects) renderFromList(data.projects);
    }
  }

  function init() {
    var id = getProjectId();
    if (!id) {
      var container = document.getElementById('projectDetails');
      if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
      return;
    }

    fetchProject(id).then(function (project) {
      if (!project) {
        var container = document.getElementById('projectDetails');
        if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
        return;
      }
      currentProject = project;
      renderDetails(project);
      renderSimilar();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('languageChanged', function () {
    if (currentProject) {
      renderDetails(currentProject);
      renderSimilar();
    }
  });
})();
