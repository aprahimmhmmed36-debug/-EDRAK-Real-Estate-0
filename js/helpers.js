// ===== EDRAK Helpers =====
(function () {
  'use strict';

  var Helpers = {
    formatPrice: function (price, lang) {
      if (lang === 'ar') {
        return price.toLocaleString('ar-SA') + ' ريال';
      }
      return 'SAR ' + price.toLocaleString('en-US');
    },

    formatPricePerMeter: function (price, lang) {
      if (lang === 'ar') {
        return price.toLocaleString('ar-SA') + ' ريال/م²';
      }
      return 'SAR ' + price.toLocaleString('en-US') + '/m²';
    },

    formatArea: function (area, lang) {
      if (lang === 'ar') {
        return area.toLocaleString('ar-SA') + ' م²';
      }
      return area.toLocaleString('en-US') + ' m²';
    },

    formatDate: function (dateStr, lang) {
      var date = new Date(dateStr);
      var options = { year: 'numeric', month: 'long', day: 'numeric' };
      return date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', options);
    },

    truncate: function (text, length) {
      if (!text) return '';
      if (text.length <= length) return text;
      return text.substring(0, length) + '...';
    },

    debounce: function (fn, delay) {
      var timer;
      return function () {
        var context = this;
        var args = arguments;
        clearTimeout(timer);
        timer = setTimeout(function () {
          fn.apply(context, args);
        }, delay);
      };
    },

    validateEmail: function (email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    validatePhone: function (phone) {
      return /^[\d\s\-\+\(\)]{7,20}$/.test(phone);
    },

    getUrlParam: function (name) {
      var urlParams = new URLSearchParams(window.location.search);
      return urlParams.get(name);
    },

    scrollTo: function (element, offset) {
      offset = offset || 0;
      var top = element.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    },

    getStatusBadgeClass: function (status) {
      var map = {
        'sale': 'card-badge sale',
        'rent': 'card-badge rent',
        'featured': 'card-badge featured',
        'new': 'card-badge new',
        'ongoing': 'project-status ongoing',
        'completed': 'project-status completed',
        'upcoming': 'project-status upcoming'
      };
      return map[status] || 'card-badge';
    },

    generateId: function () {
      return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },

    toggleBodyScroll: function (lock) {
      if (lock) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    },

    copyToClipboard: function (text) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
      }
    }
  };

  window.EdrakHelpers = Helpers;
})();
