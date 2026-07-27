// ===== Favorites System (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;

  function toggleFavorite(id, type) {
    var storage = window.EdrakStorage;

    if (api) {
      api.favorites.toggle(id, type).then(function (res) {
        var isFav = res.favorited;
        var msg = isFav ? 'Added to favorites' : 'Removed from favorites';
        var type2 = isFav ? 'success' : 'warning';
        if (window.showToast) window.showToast(msg, type2);
        updateUI(id, isFav);
      }).catch(function () {
        toggleLocal(id, type);
      });
    } else {
      toggleLocal(id, type);
    }
  }

  function toggleLocal(id, type) {
    var storage = window.EdrakStorage;
    if (!storage) return;

    var isFav = storage.isFavorite(id, type);
    if (isFav) {
      storage.removeFavorite(id, type);
      if (window.showToast) window.showToast('Removed from favorites', 'warning');
    } else {
      storage.addFavorite(id, type);
      if (window.showToast) window.showToast('Added to favorites', 'success');
    }
    updateUI(id, storage.isFavorite(id, type));
  }

  function updateUI(id, isFav) {
    var btns = document.querySelectorAll('.favorite-btn[data-id="' + id + '"]');
    btns.forEach(function (btn) {
      btn.classList.toggle('active', isFav);
      btn.textContent = isFav ? '♥' : '♡';
    });
    updateFavBadge();
  }

  function updateFavBadge() {
    var storage = window.EdrakStorage;
    var count = 0;

    if (api && api.isLoggedIn()) {
      // Will be updated asynchronously
    } else if (storage) {
      count = storage.getFavorites().length;
    }

    var badges = document.querySelectorAll('.btn-icon .badge');
    badges.forEach(function (badge) {
      if (badge) badge.textContent = count;
    });
  }

  window.toggleFavorite = toggleFavorite;
  window.updateFavBadge = updateFavBadge;
})();
