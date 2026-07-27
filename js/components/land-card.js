// ===== Land Card Component =====
(function () {
  'use strict';

  function renderLandCard(land) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var isAr = lang === 'ar';

    var title = isAr ? land.title_ar : land.title_en;
    var location = isAr ? land.location_ar : land.location_en;
    var dims = isAr ? land.dims_ar : land.dims_en;
    var typeText = t('lands.' + land.type);

    return '<div class="card land-card" data-id="' + land.id + '">'
      + '<div class="card-image">'
      + '<img src="' + land.image + '" alt="' + title + '" loading="lazy">'
      + '<span class="card-badge sale">' + t('lands.for_sale') + '</span>'
      + '<div class="card-actions">'
      + '<button class="card-action-btn favorite-btn" onclick="toggleFavorite(\'' + land.id + '\',\'land\')" title="' + t('property.save') + '">♡</button>'
      + '</div></div>'
      + '<div class="card-body">'
      + '<h3 class="card-title"><a href="land-details.html?id=' + land.id + '">' + title + '</a></h3>'
      + '<div class="card-location"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ' + location + '</div>'
      + '<div class="card-price">' + window.EdrakHelpers.formatPrice(land.total_price, lang) + '</div>'
      + '<div class="card-features">'
      + '<div class="card-feature"><svg viewBox="0 0 24 24"><path d="M3 21h18v-2H3v2zM3 3v18h18V3H3zm16 16H5V5h14v14z"/></svg> ' + window.EdrakHelpers.formatArea(land.area, lang) + '</div>'
      + '<div class="card-feature"><svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> ' + typeText + '</div>'
      + '<div class="card-feature"><span>' + dims + '</span></div>'
      + '</div></div></div>';
  }

  window.renderLandCard = renderLandCard;
})();
