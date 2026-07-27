// ===== Toast Notification Component =====
(function () {
  'use strict';

  function showToast(message, type) {
    type = type || 'success';
    var container = document.getElementById('toastContainer');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast ' + type;

    var icons = {
      success: '✓',
      error: '✕',
      warning: '⚠'
    };

    toast.innerHTML = '<div class="toast-icon">' + (icons[type] || 'i') + '</div>'
      + '<span class="toast-message">' + message + '</span>'
      + '<button class="toast-close" onclick="this.parentElement.remove()">×</button>';

    container.appendChild(toast);

    setTimeout(function () {
      if (toast.parentElement) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(function () { if (toast.parentElement) toast.remove(); }, 300);
      }
    }, 4000);
  }

  window.showToast = showToast;
})();
