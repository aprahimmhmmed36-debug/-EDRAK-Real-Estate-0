// ===== Property Card Component =====
(function () {
  'use strict';

  function renderPropertyCard(property) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var isAr = lang === 'ar';

    var title = isAr ? property.title_ar : property.title_en;
    var location = isAr ? property.location_ar : property.location_en;
    var statusText = property.status === 'sale' ? t('property.sale') : t('property.rent');
    var statusClass = property.status === 'sale' ? 'sale' : 'rent';
    var price = property.status === 'sale'
      ? window.EdrakHelpers.formatPrice(property.price, lang)
      : window.EdrakHelpers.formatPrice(property.price_rent, lang) + '/' + t('property.peryear');

    var badgeHTML = property.featured
      ? '<span class="card-badge featured">' + t('property.featured') + '</span>'
      : '<span class="card-badge ' + statusClass + '">' + statusText + '</span>';

    return '<div class="card property-card" data-id="' + property.id + '">'
      + '<div class="card-image">'
      + '<img src="' + property.image + '" alt="' + title + '" loading="lazy">'
      + badgeHTML
      + '<div class="card-actions">'
      + '<button class="card-action-btn favorite-btn" onclick="toggleFavorite(\'' + property.id + '\',\'property\')" title="' + t('property.save') + '">♡</button>'
      + '<button class="card-action-btn compare-btn" onclick="toggleCompare(\'' + property.id + '\')" title="' + t('property.compare') + '">⇆</button>'
      + '</div></div>'
      + '<div class="card-body">'
      + '<h3 class="card-title"><a href="property-details.html?id=' + property.id + '">' + title + '</a></h3>'
      + '<div class="card-location"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + location + '</div>'
      + '<div class="card-price">' + price + '</div>'
      + '<div class="card-features">'
      + '<div class="card-feature"><svg viewBox="0 0 24 24"><path d="M10 2v2h4V2h-4zm-1 4v2h6V6H9zm-5 4v10h16V10H4zm8 2h4v4h-4v-4z"/></svg> ' + property.beds + ' ' + t('property.beds') + '</div>'
      + '<div class="card-feature"><svg viewBox="0 0 24 24"><path d="M2 20h20v-2H2v2zm2-8h16v6H4v-6zm0-8h16v6H4V4z"/></svg> ' + property.baths + ' ' + t('property.baths') + '</div>'
      + '<div class="card-feature"><svg viewBox="0 0 24 24"><path d="M3 21h18v-2H3v2zM3 3v18h18V3H3zm16 16H5V5h14v14z"/></svg> ' + window.EdrakHelpers.formatArea(property.area, lang) + '</div>'
      + '</div></div></div>';
  }

  window.renderPropertyCard = renderPropertyCard;
})();
