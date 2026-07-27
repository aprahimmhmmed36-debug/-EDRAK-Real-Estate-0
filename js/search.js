// ===== Search System =====
(function () {
  'use strict';

  function filterProperties(filters) {
    var data = window.EdrakData;
    if (!data) return [];

    return data.properties.filter(function (p) {
      var match = true;

      if (filters.type && p.type !== filters.type) match = false;
      if (filters.city && p.city !== filters.city) match = false;
      if (filters.status && p.status !== filters.status) match = false;
      if (filters.minPrice && p.price < filters.minPrice) match = false;
      if (filters.maxPrice && p.price > filters.maxPrice) match = false;
      if (filters.beds && p.beds < parseInt(filters.beds)) match = false;
      if (filters.searchText) {
        var text = filters.searchText.toLowerCase();
        var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
        var title = lang === 'ar' ? p.title_ar : p.title_en;
        var loc = lang === 'ar' ? p.location_ar : p.location_en;
        if (title.toLowerCase().indexOf(text) === -1 && loc.toLowerCase().indexOf(text) === -1) {
          match = false;
        }
      }

      return match;
    });
  }

  function sortProperties(properties, sortBy) {
    var sorted = properties.slice();

    switch (sortBy) {
      case 'price_asc':
        sorted.sort(function (a, b) { return a.price - b.price; });
        break;
      case 'price_desc':
        sorted.sort(function (a, b) { return b.price - a.price; });
        break;
      case 'area_asc':
        sorted.sort(function (a, b) { return a.area - b.area; });
        break;
      case 'area_desc':
        sorted.sort(function (a, b) { return b.area - a.area; });
        break;
      default:
        sorted.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
    }

    return sorted;
  }

  function paginate(items, page, perPage) {
    var start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }

  window.EdrakSearch = {
    filter: filterProperties,
    sort: sortProperties,
    paginate: paginate
  };
})();
