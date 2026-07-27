// ===== Filter System =====
(function () {
  'use strict';

  function getActiveFilters() {
    var filters = {};

    var typeInput = document.querySelector('[data-filter="type"]');
    if (typeInput) filters.type = typeInput.value;

    var cityInput = document.querySelector('[data-filter="city"]');
    if (cityInput) filters.city = cityInput.value;

    var statusInputs = document.querySelectorAll('[data-filter="status"]:checked');
    if (statusInputs.length > 0) {
      filters.status = [];
      statusInputs.forEach(function (el) {
        filters.status.push(el.value);
      });
    }

    var minPrice = document.querySelector('[data-filter="min-price"]');
    var maxPrice = document.querySelector('[data-filter="max-price"]');
    if (minPrice && minPrice.value) filters.minPrice = parseInt(minPrice.value);
    if (maxPrice && maxPrice.value) filters.maxPrice = parseInt(maxPrice.value);

    var bedsInput = document.querySelector('[data-filter="beds"]');
    if (bedsInput) filters.beds = bedsInput.value;

    return filters;
  }

  function initFilterListeners(callback) {
    document.addEventListener('change', function (e) {
      if (e.target.closest('[data-filter]')) {
        if (typeof callback === 'function') callback();
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target.closest('[data-filter]')) {
        if (typeof callback === 'function') callback();
      }
    });
  }

  window.EdrakFilter = {
    getActive: getActiveFilters,
    init: initFilterListeners
  };
})();
