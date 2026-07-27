// ===== Property Details Page =====
(function () {
  'use strict';

  var currentProperty = null;

  function getPropertyId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  function fetchProperty(id) {
    if (window.EdrakAPI) {
      return window.EdrakAPI.properties.get(id).catch(function () {
        return getPropertyFromMock(id);
      });
    }
    return new Promise(function (resolve) {
      resolve(getPropertyFromMock(id));
    });
  }

  function getPropertyFromMock(id) {
    var data = window.EdrakData;
    if (!data || !data.properties) return null;
    for (var i = 0; i < data.properties.length; i++) {
      if (data.properties[i].id === id) return data.properties[i];
    }
    return null;
  }

  function renderGallery(property) {
    var images = property.images || [property.image];

    var html = '<div class="gallery-section">'
      + '<div class="gallery-main" id="galleryMain">'
      + '<img src="' + images[0] + '" alt="' + getTitle(property) + '" id="galleryImg">'
      + '<button class="gallery-nav gallery-prev" onclick="navigateGallery(-1)">‹</button>'
      + '<button class="gallery-nav gallery-next" onclick="navigateGallery(1)">›</button>'
      + '</div>';

    if (images.length > 1) {
      html += '<div class="gallery-thumbs">';
      for (var i = 0; i < images.length; i++) {
        html += '<div class="gallery-thumb' + (i === 0 ? ' active' : '') + '" onclick="setGalleryImage(' + i + ')">'
          + '<img src="' + images[i] + '" alt="' + getTitle(property) + '"></div>';
      }
      html += '</div>';
    }

    html += '</div>';
    return html;
  }

  var galleryIndex = 0;
  var galleryImages = [];

  window.navigateGallery = function (dir) {
    if (!galleryImages.length) return;
    galleryIndex = (galleryIndex + dir + galleryImages.length) % galleryImages.length;
    updateGalleryImage();
  };

  window.setGalleryImage = function (idx) {
    galleryIndex = idx;
    updateGalleryImage();
  };

  function updateGalleryImage() {
    var img = document.getElementById('galleryImg');
    if (img && galleryImages[galleryIndex]) {
      img.src = galleryImages[galleryIndex];
    }
    var thumbs = document.querySelectorAll('.gallery-thumb');
    thumbs.forEach(function (t, i) {
      t.classList.toggle('active', i === galleryIndex);
    });
  }

  function getTitle(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.title_ar : property.title_en;
  }

  function getLocation(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.location_ar : property.location_en;
  }

  function getDescription(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.description_ar : property.description_en;
  }

  function getFeatures(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.features_ar : property.features_en;
  }

  function getSpecs(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.specs_ar : property.specs_en;
  }

  function getAgentName(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? property.agent_ar : property.agent_en;
  }

  function renderDetails(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };

    galleryImages = property.images || [property.image];
    galleryIndex = 0;

    var statusText = property.status === 'sale' ? t('property.sale') : t('property.rent');
    var price = property.status === 'sale'
      ? window.EdrakHelpers.formatPrice(property.price, lang)
      : window.EdrakHelpers.formatPrice(property.price_rent, lang) + '/' + t('property.peryear');

    var features = getFeatures(property);
    var specs = getSpecs(property);

    // Main column
    var mainHTML = '';

    // Gallery
    mainHTML += renderGallery(property);

    // Overview
    mainHTML += '<div class="overview-section">'
      + '<div class="overview-header">'
      + '<h1 class="overview-title">' + getTitle(property) + '</h1>'
      + '<div class="overview-price">' + price + '</div>'
      + '</div>'
      + '<div class="overview-meta">'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M10 2v2h4V2h-4zm-1 4v2h6V6H9zm-5 4v10h16V10H4zm8 2h4v4h-4v-4z"/></svg> ' + property.beds + ' ' + t('property.beds') + '</div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M2 20h20v-2H2v2zm2-8h16v6H4v-6zm0-8h16v6H4V4z"/></svg> ' + property.baths + ' ' + t('property.baths') + '</div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M3 21h18v-2H3v2zM3 3v18h18V3H3zm16 16H5V5h14v14z"/></svg> ' + window.EdrakHelpers.formatArea(property.area, lang) + '</div>'
      + '<div class="overview-meta-item"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + getLocation(property) + '</div>'
      + '<div class="overview-meta-item"><span class="card-badge ' + property.status + '">' + statusText + '</span></div>'
      + '</div>'
      + '<p class="overview-description">' + getDescription(property) + '</p>'
      + '</div>';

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

    // Specs
    if (specs) {
      mainHTML += '<div class="specs-section">'
        + '<h2 data-i18n="property.detail.specs">' + t('property.detail.specs') + '</h2>'
        + '<table class="specs-table">';
      for (var key in specs) {
        mainHTML += '<tr><td>' + key + '</td><td>' + specs[key] + '</td></tr>';
      }
      mainHTML += '</table></div>';
    }

    // Location
    mainHTML += '<div class="location-section">'
      + '<h2 data-i18n="property.detail.location">' + t('property.detail.location') + '</h2>'
      + '<div class="location-map">'
      + '<div class="location-map-placeholder">'
      + '<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>'
      + '<span>' + getLocation(property) + '</span>'
      + '</div></div></div>';

    // Sidebar
    var sidebarHTML = '';

    // Contact Card
    sidebarHTML += '<div class="contact-card">'
      + '<h3 data-i18n="property.detail.contact">' + t('property.detail.contact') + '</h3>'
      + '<div class="contact-info-item"><svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg> ' + getAgentName(property) + '</div>'
      + '<div class="contact-btn-group">'
      + '<button class="btn btn-primary" data-i18n="property.detail.contact">' + t('property.detail.contact') + '</button>'
      + '<button class="btn btn-success" data-i18n="property.detail.whatsapp"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> ' + t('property.detail.whatsapp') + '</button>'
      + '<button class="btn btn-outline" data-i18n="property.detail.appointment">' + t('property.detail.appointment') + '</button>'
      + '</div></div>';

    // Action buttons
    sidebarHTML += '<div class="contact-card">'
      + '<div class="action-buttons">'
      + '<button class="btn btn-outline" onclick="toggleFavorite(\'' + property.id + '\',\'property\')" data-i18n="property.save">' + t('property.save') + '</button>'
      + '<button class="btn btn-outline" onclick="toggleCompare(\'' + property.id + '\')" data-i18n="property.compare">' + t('property.compare') + '</button>'
      + '<button class="btn btn-outline" data-i18n="common.share">' + t('common.share') + '</button>'
      + '</div></div>';

    // Report
    sidebarHTML += '<div class="contact-card">'
      + '<button class="btn btn-ghost btn-block" data-i18n="property.detail.report" style="color:var(--color-text-muted)">' + t('property.detail.report') + '</button>'
      + '</div>';

    var container = document.getElementById('propertyDetails');
    if (container) {
      container.innerHTML = '<div class="details-main">' + mainHTML + '</div><div class="details-sidebar">' + sidebarHTML + '</div>';
    }
  }

  function renderSimilar() {
    if (!currentProperty) return;

    function renderFromList(properties) {
      var similar = properties.filter(function (p) {
        return p.id !== currentProperty.id && (p.type === currentProperty.type || p.city === currentProperty.city);
      }).slice(0, 3);

      var container = document.getElementById('similarProperties');
      if (container) {
        container.innerHTML = similar.map(function (p) {
          return window.renderPropertyCard(p);
        }).join('');
      }
    }

    if (window.EdrakAPI) {
      window.EdrakAPI.properties.list().then(function (res) {
        renderFromList(res.data || []);
      }).catch(function () {
        var data = window.EdrakData;
        if (data && data.properties) renderFromList(data.properties);
      });
    } else {
      var data = window.EdrakData;
      if (data && data.properties) renderFromList(data.properties);
    }
  }

  function init() {
    var id = getPropertyId();
    if (!id) {
      var container = document.getElementById('propertyDetails');
      if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
      return;
    }

    fetchProperty(id).then(function (prop) {
      if (!prop) {
        var container = document.getElementById('propertyDetails');
        if (container) container.innerHTML = '<div class="empty-state"><h3 data-i18n="common.no_data"></h3></div>';
        return;
      }
      currentProperty = prop;
      renderDetails(prop);
      renderSimilar();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('languageChanged', function () {
    if (currentProperty) {
      renderDetails(currentProperty);
      renderSimilar();
    }
  });
})();
