// ===== Partner Card Component =====
(function () {
  'use strict';

  function renderIcon(logo) {
    var icons = window.EdrakIcons;
    if (icons && icons.get(logo)) return icons.inline(logo, 40);
    return logo || '';
  }

  function renderPartnerCard(partner) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var isAr = lang === 'ar';

    var name = isAr ? partner.name_ar : partner.name_en;
    var typeKey = 'partners.' + partner.type;
    var typeText = t(typeKey);

    return '<div class="card partner-card" data-id="' + partner.id + '">'
      + '<div class="partner-logo">' + renderIcon(partner.logo) + '</div>'
      + '<span class="partner-type">' + typeText + '</span>'
      + '<h4>' + name + '</h4>'
      + '</div>';
  }

  function renderPartnerLogo(partner) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var name = lang === 'ar' ? partner.name_ar : partner.name_en;
    return '<span title="' + name + '" style="font-size:2rem;cursor:default">' + renderIcon(partner.logo) + '</span>';
  }

  window.renderPartnerCard = renderPartnerCard;
  window.renderPartnerLogo = renderPartnerLogo;
})();
