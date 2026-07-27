// ===== Land Details Page =====
(function () {
  'use strict';

  var currentLand = null;

  function getLandId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  function fetchLand(id) {
    if (window.EdrakAPI) {
      return window.EdrakAPI.lands.get(id).catch(function () {
        return getLandFromMock(id);
      });
    }
    return new Promise(function (resolve) {
      resolve(getLandFromMock(id));
    });
  }

  function getLandFromMock(id) {
    var data = window.EdrakData;
    if (!data || !data.lands) return null;
    for (var i = 0; i < data.lands.length; i++) {
      if (data.lands[i].id === id) return data.lands[i];
    }
    return null;
  }

  function getTitle(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? land.title_ar : land.title_en;
  }

  function getLocation(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? land.location_ar : land.location_en;
  }

  function getDescription(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? land.description_ar : land.description_en;
  }

  function getDims(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? land.dims_ar : land.dims_en;
  }

  function renderDetails(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };

    var images = land.images || [land.image];
    var typeText = t('lands.' + land.type);

    // Main column
    var mainHTML = '';

    // Gallery
    mainHTML += '<div class="gallery-section">'
      + '<div class="gallery-main">'
      + '<img src="' + images[0] + '" alt="' + getTitle(land) + '">'
      + '</div></div>';

    // Overview
    mainHTML += '<div class="overview-section">'
      + '<div class="overview-header">'
      + '<h1 class="overview-title">' + getTitle(land) + '</h1>'
      + '<div class="overview-price">' + window.EdrakHelpers.formatPrice(land.total_price, lang) + '</div>'
      + '</div>'
      + '<div class="overview-meta">'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M3 21h18v-2H3v2zM3 3v18h18V3H3zm16 16H5V5h14v14z"/></svg> ' + window.EdrakHelpers.formatArea(land.area, lang) + '</div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> ' + typeText + '</div>'
      + '<div class="overview-meta-item"><span>' + getDims(land) + '</span></div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + getLocation(land) + '</div>'
      + '<div class="overview-meta-item"><span class="card-badge sale">' + t('lands.for_sale') + '</span></div>'
      + '</div>'
      + '<p class="overview-description">' + getDescription(land) + '</p>'
      + '</div>';

    // Price breakdown
    mainHTML += '<div class="specs-section">'
      + '<h2 data-i18n="properties.price">' + t('properties.price') + '</h2>'
      + '<table class="specs-table">'
      + '<tr><td data-i18n="lands.total_price">' + t('lands.total_price') + '</td><td>' + window.EdrakHelpers.formatPrice(land.total_price, lang) + '</td></tr>'
      + '<tr><td data-i18n="lands.price_per_meter">' + t('lands.price_per_meter') + '</td><td>' + window.EdrakHelpers.formatPricePerMeter(land.price_per_meter, lang) + '</td></tr>'
      + '<tr><td data-i18n="lands.area">' + t('lands.area') + '</td><td>' + window.EdrakHelpers.formatArea(land.area, lang) + '</td></tr>'
      + '<tr><td data-i18n="lands.land_dims">' + t('lands.land_dims') + '</td><td>' + getDims(land) + '</td></tr>'
      + '<tr><td data-i18n="lands.type">' + t('lands.type') + '</td><td>' + typeText + '</td></tr>'
      + '</table></div>';

    // Location
    mainHTML += '<div class="location-section">'
      + '<h2 data-i18n="property.detail.location">' + t('property.detail.location') + '</h2>'
      + '<div class="location-map">'
      + '<div class="location-map-placeholder">'
      + '<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>'
      + '<span>' + getLocation(land) + '</span>'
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
      + '<button class="btn btn-outline" onclick="toggleFavorite(\'' + land.id + '\',\'land\')" data-i18n="property.save">' + t('property.save') + '</button>'
      + '<button class="btn btn-outline" data-i18n="common.share">' + t('common.share') + '</button>'
      + '</div></div>';

    var container = document.getElementById('landDetails');
    if (container) {
      container.innerHTML = '<div class="details-main">' + mainHTML + '</div><div class="details-sidebar">' + sidebarHTML + '</div>';
    }
  }

  function renderSimilar() {
    if (!currentLand) return;

    function renderFromList(lands) {
      var similar = lands.filter(function (l) {
        return l.id !== currentLand.id && (l.type === currentLand.type || l.city === currentLand.city);
      }).slice(0, 3);

      var container = document.getElementById('similarLands');
      if (container) {
        container.innerHTML = similar.map(function (l) {
          return window.renderLandCard(l);
        }).join('');
      }
    }

    if (window.EdrakAPI) {
      window.EdrakAPI.lands.list().then(function (res) {
        renderFromList(res.data || []);
      }).catch(function () {
        var data = window.EdrakData;
        if (data && data.lands) renderFromList(data.lands);
      });
    } else {
      var data = window.EdrakData;
      if (data && data.lands) renderFromList(data.lands);
    }
  }

  function init() {
    var id = getLandId();
    if (!id) {
      var container = document.getElementById('landDetails');
      if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
      return;
    }

    fetchLand(id).then(function (land) {
      if (!land) {
        var container = document.getElementById('landDetails');
        if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
        return;
      }
      currentLand = land;
      renderDetails(land);
      renderSimilar();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('languageChanged', function () {
    if (currentLand) {
      renderDetails(currentLand);
      renderSimilar();
    }
  });
})();
