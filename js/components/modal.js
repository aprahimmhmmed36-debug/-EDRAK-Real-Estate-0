// ===== Modal Component =====
(function () {
  'use strict';

  function openModal(config) {
    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';

    var modal = document.createElement('div');
    modal.className = 'modal';

    var headerHTML = config.title
      ? '<div class="modal-header"><h3 class="modal-title">' + config.title + '</h3><button class="modal-close" onclick="closeModal()">×</button></div>'
      : '';

    modal.innerHTML = headerHTML
      + '<div class="modal-body">' + (config.body || '') + '</div>'
      + (config.footer ? '<div class="modal-footer">' + config.footer + '</div>' : '');

    document.body.appendChild(backdrop);
    document.body.appendChild(modal);
    window.EdrakHelpers.toggleBodyScroll(true);

    requestAnimationFrame(function () {
      backdrop.classList.add('open');
      modal.classList.add('open');
    });

    backdrop.onclick = function () {
      closeModal();
    };

    document.addEventListener('keydown', closeOnEscape);
  }

  function closeModal() {
    var backdrop = document.querySelector('.modal-backdrop');
    var modal = document.querySelector('.modal');

    if (backdrop) backdrop.classList.remove('open');
    if (modal) modal.classList.remove('open');

    if (backdrop) {
      setTimeout(function () {
        if (backdrop.parentElement) backdrop.remove();
      }, 300);
    }
    if (modal) {
      setTimeout(function () {
        if (modal.parentElement) modal.remove();
      }, 300);
    }

    window.EdrakHelpers.toggleBodyScroll(false);
    document.removeEventListener('keydown', closeOnEscape);
  }

  function closeOnEscape(e) {
    if (e.key === 'Escape') closeModal();
  }

  window.openModal = openModal;
  window.closeModal = closeModal;
})();
