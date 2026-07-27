(function () {
  'use strict';

  var api = window.EdrakAPI;
  var mock = window.EdrakData;

  function getLang() {
    return window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
  }

  function t(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  function renderFavorites() {
    var grid = document.getElementById('favoritesGrid');
    var empty = document.getElementById('favoritesEmpty');
    if (!grid) return;

    var render = function (favorites) {
      if (!favorites || favorites.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.style.display = 'block';
        if (window.updateFavBadge) window.updateFavBadge();
        return;
      }
      if (empty) empty.style.display = 'none';

      var items = [];
      favorites.forEach(function (fav) {
        if (fav.type === 'property' && window.renderPropertyCard) {
          items.push(window.renderPropertyCard(fav.item || fav));
        } else if (fav.type === 'land' && window.renderLandCard) {
          items.push(window.renderLandCard(fav.item || fav));
        }
      });

      grid.innerHTML = items.join('');
      if (window.updateFavBadge) window.updateFavBadge();
    };

    if (api) {
      api.favorites.list().then(render).catch(function () {
        render(getLocalFavorites());
      });
    } else {
      render(getLocalFavorites());
    }
  }

  function getLocalFavorites() {
    var storage = window.EdrakStorage;
    if (!storage || !mock) return [];
    var favorites = storage.getFavorites();
    return favorites.map(function (fav) {
      if (fav.type === 'property') {
        for (var i = 0; i < mock.properties.length; i++) {
          if (mock.properties[i].id === fav.id) return mock.properties[i];
        }
      } else if (fav.type === 'land') {
        for (var j = 0; j < mock.lands.length; j++) {
          if (mock.lands[j].id === fav.id) return mock.lands[j];
        }
      }
      return null;
    }).filter(Boolean);
  }

  function initFavoritesPage() {
    renderFavorites();
    document.addEventListener('languageChanged', renderFavorites);

    var grid = document.getElementById('favoritesGrid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var removeBtn = e.target.closest('.favorite-btn.active');
        if (removeBtn) setTimeout(renderFavorites, 100);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFavoritesPage);
  } else {
    initFavoritesPage();
  }
})();
