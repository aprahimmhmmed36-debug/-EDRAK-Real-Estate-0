// ===== Contact Page (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;

  function initContact() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = window.EdrakLang ? window.EdrakLang.t('contact.sending') : 'Sending...'; }

      var data = {
        name: document.getElementById('contactName') ? document.getElementById('contactName').value : '',
        email: document.getElementById('contactEmail') ? document.getElementById('contactEmail').value : '',
        phone: document.getElementById('contactPhone') ? document.getElementById('contactPhone').value : '',
        subject: document.getElementById('contactSubject') ? document.getElementById('contactSubject').value : '',
        message: document.getElementById('contactMessage') ? document.getElementById('contactMessage').value : ''
      };

      var success = function () {
        if (btn) { btn.disabled = false; btn.textContent = window.EdrakLang ? window.EdrakLang.t('contact.send') : 'Send'; }
        form.innerHTML = '<div class="alert alert-success"><p>' + (window.EdrakLang ? window.EdrakLang.t('contact.success') : 'Message sent successfully!') + '</p></div>';
      };

      var fail = function () {
        if (btn) { btn.disabled = false; btn.textContent = window.EdrakLang ? window.EdrakLang.t('contact.send') : 'Send'; }
        var errEl = document.getElementById('formError');
        if (!errEl) {
          errEl = document.createElement('div');
          errEl.id = 'formError';
          errEl.className = 'alert alert-error';
          form.prepend(errEl);
        }
        errEl.textContent = window.EdrakLang ? window.EdrakLang.t('contact.error') : 'Failed to send message. Please try again.';
      };

      if (api) {
        api.contact.send(data).then(success).catch(fail);
      } else {
        success();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContact);
  } else {
    initContact();
  }
})();
