// ===== Project Card Component =====
(function () {
  'use strict';

  function renderProjectCard(project) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var isAr = lang === 'ar';

    var title = isAr ? project.title_ar : project.title_en;
    var location = isAr ? project.location_ar : project.location_en;
    var developer = isAr ? project.developer_ar : project.developer_en;
    var statusKey = 'projects.status.' + project.status;
    var statusText = t(statusKey);
    var statusClass = project.status;

    return '<div class="card project-card" data-id="' + project.id + '">'
      + '<div class="card-image">'
      + '<img src="' + project.image + '" alt="' + title + '" loading="lazy">'
      + '<span class="project-status ' + statusClass + '">' + statusText + '</span>'
      + '</div>'
      + '<div class="card-body">'
      + '<h3 class="card-title"><a href="project-details.html?id=' + project.id + '">' + title + '</a></h3>'
      + '<div class="card-location"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + location + '</div>'
      + '<div class="card-features" style="justify-content:space-between;margin-bottom:var(--spacing-md)">'
      + '<div class="card-feature"><strong>' + project.units + '</strong> ' + t('projects.units') + '</div>'
      + '<div class="card-feature"><strong>' + developer + '</strong></div>'
      + '</div>'
      + '<div class="project-progress">'
      + '<div class="progress-bar"><div class="progress-fill" style="width:' + project.progress + '%"></div></div>'
      + '<div class="progress-text"><span>' + t('projects.progress') + '</span><span>' + project.progress + '%</span></div>'
      + '</div></div></div>';
  }

  window.renderProjectCard = renderProjectCard;
})();
