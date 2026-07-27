// ===== EDRAK Storage Utility =====
(function () {
  'use strict';

  const PREFIX = 'edrak_';

  const Storage = {
    get: function (key) {
      try {
        var data = localStorage.getItem(PREFIX + key);
        return data ? JSON.parse(data) : null;
      } catch (e) {
        console.warn('Storage.get error:', e);
        return null;
      }
    },

    set: function (key, value) {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (e) {
        console.warn('Storage.set error:', e);
      }
    },

    remove: function (key) {
      try {
        localStorage.removeItem(PREFIX + key);
      } catch (e) {
        console.warn('Storage.remove error:', e);
      }
    },

    getFavorites: function () {
      return this.get('favorites') || [];
    },

    addFavorite: function (id, type) {
      var favorites = this.getFavorites();
      if (!favorites.some(function (f) { return f.id === id && f.type === type; })) {
        favorites.push({ id: id, type: type });
        this.set('favorites', favorites);
      }
      return favorites;
    },

    removeFavorite: function (id, type) {
      var favorites = this.getFavorites().filter(function (f) {
        return !(f.id === id && f.type === type);
      });
      this.set('favorites', favorites);
      return favorites;
    },

    isFavorite: function (id, type) {
      return this.getFavorites().some(function (f) {
        return f.id === id && f.type === type;
      });
    },

    getCompare: function () {
      return this.get('compare') || [];
    },

    addCompare: function (id) {
      var compare = this.getCompare();
      if (compare.length >= 4) return compare;
      if (compare.indexOf(id) === -1) {
        compare.push(id);
        this.set('compare', compare);
      }
      return compare;
    },

    removeCompare: function (id) {
      var compare = this.getCompare().filter(function (f) { return f !== id; });
      this.set('compare', compare);
      return compare;
    },

    isCompare: function (id) {
      return this.getCompare().indexOf(id) !== -1;
    },

    getAuth: function () {
      return this.get('auth') || null;
    },

    setAuth: function (data) {
      this.set('auth', data);
    },

    clearAuth: function () {
      this.remove('auth');
    },

    isLoggedIn: function () {
      return !!this.getAuth();
    },

    getLang: function () {
      return localStorage.getItem(PREFIX + 'lang') || 'ar';
    },

    setLang: function (lang) {
      localStorage.setItem(PREFIX + 'lang', lang);
    }
  };

  window.EdrakStorage = Storage;
})();
