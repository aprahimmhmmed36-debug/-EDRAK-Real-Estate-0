// ===== Map Page (API-connected) =====
(function () {
  'use strict';

  var activePinId = null;
  var currentItems = [];
  var api = window.EdrakAPI;
  var allProperties = [];

  function getMapScale() {
    var canvas = document.getElementById('mapCanvas');
    if (!canvas) return { minX: 21.3, maxX: 26.5, minY: 39.0, maxY: 50.2 };
    var w = canvas.offsetWidth;
    var h = canvas.offsetHeight;
    var padding = 60;
    return {
      minX: 21.3, maxX: 26.5, minY: 39.0, maxY: 50.2,
      width: w - padding * 2, height: h - padding * 2,
      padding: padding
    };
  }

  function latLngToPixel(lat, lng, scale) {
    var x = ((lng - scale.minY) / (scale.maxY - scale.minY)) * scale.width + scale.padding;
    var y = ((scale.maxX - lat) / (scale.maxX - scale.minX)) * scale.height + scale.padding;
    return { x: x, y: y };
  }

  function loadProperties(callback) {
    if (api) {
      api.properties.list({ limit: 100 }).then(function (data) {
        allProperties = data.data || [];
        callback();
      }).catch(function () {
        allProperties = (window.EdrakData && window.EdrakData.properties) || [];
        callback();
      });
    } else {
      allProperties = (window.EdrakData && window.EdrakData.properties) || [];
      callback();
    }
  }

  function getFilteredItems() {
    var city = document.getElementById('mapFilterCity') ? document.getElementById('mapFilterCity').value : '';
    var type = document.getElementById('mapFilterType') ? document.getElementById('mapFilterType').value : '';

    return allProperties.filter(function (p) {
      if (city && p.city !== city) return false;
      if (type && p.status !== type) return false;
      return true;
    });
  }

  function renderPins() {
    var canvas = document.getElementById('mapCanvas');
    if (!canvas) return;

    var scale = getMapScale();
    currentItems = getFilteredItems();

    var existingPins = canvas.querySelectorAll('.map-pin');
    existingPins.forEach(function (p) { p.remove(); });

    if (currentItems.length === 0) return;

    currentItems.forEach(function (item, index) {
      if (!item.lat || !item.lng) return;
      var pos = latLngToPixel(item.lat, item.lng, scale);
      var pinClass = item.status === 'rent' ? 'pin-rent' : 'pin-sale';
      var pin = document.createElement('div');
      pin.className = 'map-pin ' + pinClass;
      pin.dataset.id = item.id;
      pin.style.left = pos.x + 'px';
      pin.style.top = pos.y + 'px';
      pin.textContent = index + 1;
      pin.title = item.title_ar;

      pin.addEventListener('click', function (e) {
        e.stopPropagation();
        selectPin(item.id);
      });

      canvas.appendChild(pin);
    });
  }

  function selectPin(id) {
    var pins = document.querySelectorAll('.map-pin');
    pins.forEach(function (p) { p.classList.remove('active'); });

    if (activePinId === id) {
      activePinId = null;
      renderPreview([]);
      return;
    }

    activePinId = id;
    var activePin = document.querySelector('.map-pin[data-id="' + id + '"]');
    if (activePin) activePin.classList.add('active');

    var selected = currentItems.filter(function (item) { return item.id === id; });
    renderPreview(selected);
  }

  function renderPreview(items) {
    var list = document.getElementById('previewList');
    var count = document.getElementById('previewCount');
    if (!list) return;

    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var isAr = lang === 'ar';

    if (count) count.textContent = items.length;

    if (!items || items.length === 0) {
      list.innerHTML = '<div class="map-hint"><div><div class="map-hint-icon">📍</div><p class="map-hint-text">' + t('map.select_hint') + '</p></div></div>';
      return;
    }

    list.innerHTML = items.map(function (item) {
      var title = isAr ? item.title_ar : item.title_en;
      var location = isAr ? item.location_ar : item.location_en;
      var price = item.status === 'sale'
        ? window.EdrakHelpers.formatPrice(item.price, lang)
        : window.EdrakHelpers.formatPrice(item.price_rent, lang);

      return '<div class="map-preview-item" onclick="location.href=\'property-details.html?id=' + item.id + '\'">'
        + '<img class="map-preview-img" src="' + item.image + '" alt="' + title + '" loading="lazy">'
        + '<div class="map-preview-info">'
        + '<div class="map-preview-name">' + title + '</div>'
        + '<div class="map-preview-location">' + location + '</div>'
        + '<div class="map-preview-price">' + price + '</div>'
        + '<div class="map-preview-detail">' + item.beds + ' ' + t('property.beds') + ' &middot; ' + item.area + ' ' + t('property.area') + '</div>'
        + '</div></div>';
    }).join('');
  }

  function resetMapFilters() {
    var city = document.getElementById('mapFilterCity');
    var type = document.getElementById('mapFilterType');
    if (city) city.value = '';
    if (type) type.value = '';
    activePinId = null;
    renderPins();
    renderPreview([]);
  }
  window.resetMapFilters = resetMapFilters;

  function onFilterChange() {
    activePinId = null;
    renderPins();
    renderPreview([]);
  }

  function initMap() {
    loadProperties(function () {
      renderPins();
      renderPreview([]);
    });

    var cityEl = document.getElementById('mapFilterCity');
    var typeEl = document.getElementById('mapFilterType');
    if (cityEl) cityEl.addEventListener('change', onFilterChange);
    if (typeEl) typeEl.addEventListener('change', onFilterChange);

    document.addEventListener('languageChanged', function () {
      var items = activePinId ? currentItems.filter(function (i) { return i.id === activePinId; }) : [];
      renderPreview(items);
    });

    var loading = document.getElementById('loadingOverlay');
    if (loading) loading.style.display = 'none';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMap);
  } else {
    initMap();
  }
})();
