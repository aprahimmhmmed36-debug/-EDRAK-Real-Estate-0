(function () {
  'use strict';

  var api = window.EdrakAPI;
  var mock = window.EdrakData;
  var diffMode = false;

  function getLang() {
    return window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
  }

  function t(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  function getRowValue(prop, field, lang) {
    var isAr = lang === 'ar';
    switch (field) {
      case 'title': return isAr ? prop.title_ar : prop.title_en;
      case 'location': return isAr ? prop.location_ar : prop.location_en;
      case 'price': return prop.status === 'sale'
        ? window.EdrakHelpers.formatPrice(prop.price, lang)
        : window.EdrakHelpers.formatPrice(prop.price_rent, lang) + '/' + t('property.peryear');
      case 'area': return window.EdrakHelpers.formatArea(prop.area, lang);
      case 'beds': return prop.beds + ' ' + t('property.beds');
      case 'baths': return prop.baths + ' ' + t('property.baths');
      case 'type': return t('search.property_type.' + prop.type);
      case 'status': return t('property.' + prop.status);
      default: return '';
    }
  }

  function shouldHighlight(prop, field, allProps) {
    if (!diffMode) return false;
    var values = allProps.map(function (p) { return getRowValue(p, field, getLang()); });
    return !values.every(function (v) { return v === values[0]; });
  }

  function renderCompare() {
    var wrapper = document.getElementById('compareTableWrapper');
    var empty = document.getElementById('compareEmpty');
    if (!wrapper) return;

    var render = function (props) {
      if (!props || props.length === 0) {
        wrapper.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
      }
      if (empty) empty.style.display = 'none';

      var lang = getLang();
      var fields = ['title', 'location', 'price', 'area', 'type', 'status', 'beds', 'baths'];
      var rows = '';

      rows += '<div class="compare-table"><table><thead><tr><th class="compare-label"></th>';
      props.forEach(function (p) {
        var title = lang === 'ar' ? p.title_ar : p.title_en;
        var img = p.image || '';
        rows += '<th class="compare-col"><div class="compare-img-wrap"><img src="' + img + '" alt="' + title + '" onerror="this.style.display=\'none\'"></div>'
          + '<h4>' + title + '</h4>'
          + '<button class="btn btn-sm btn-outline-danger" onclick="removeFromCompare(\'' + p.id + '\')">' + t('common.delete') + '</button></th>';
      });
      rows += '</tr></thead><tbody>';

      fields.forEach(function (field) {
        rows += '<tr class="' + (shouldHighlight(props[0], field, props) ? 'diff-row' : '') + '">'
          + '<td class="compare-label">' + t('property.detail.' + (field === 'title' ? 'overview' : field)) + '</td>';
        props.forEach(function (p) {
          var highlight = shouldHighlight(p, field, props);
          rows += '<td class="' + (highlight ? 'diff-highlight' : '') + '">' + getRowValue(p, field, lang) + '</td>';
        });
        rows += '</tr>';
      });

      rows += '</tbody></table></div>';
      wrapper.innerHTML = rows;
    };

    if (api) {
      api.compare.list().then(render).catch(function () {
        render(getLocalCompare());
      });
    } else {
      render(getLocalCompare());
    }
  }

  function getLocalCompare() {
    var storage = window.EdrakStorage;
    if (!storage || !mock) return [];
    var ids = storage.getCompare();
    return ids.map(function (id) {
      for (var i = 0; i < mock.properties.length; i++) {
        if (mock.properties[i].id === id) return mock.properties[i];
      }
      return null;
    }).filter(Boolean);
  }

  window.removeFromCompare = function (id) {
    if (api) {
      api.compare.toggle(id).then(function () { renderCompare(); }).catch(function () {});
    }
    var storage = window.EdrakStorage;
    if (storage) {
      storage.removeCompare(id);
      if (window.showToast) window.showToast(t('common.delete'), 'warning');
    }
    renderCompare();
  };

  function initDiffToggle() {
    var btn = document.getElementById('diffToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      diffMode = !diffMode;
      btn.classList.toggle('active', diffMode);
      renderCompare();
    });
  }

  function initComparePage() {
    initDiffToggle();
    renderCompare();
    document.addEventListener('languageChanged', renderCompare);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initComparePage);
  } else {
    initComparePage();
  }
})();
