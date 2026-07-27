// ===== Auth Page JS =====
(function () {
  'use strict';

  function getT(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  function showError(input, message) {
    var group = input.closest('.form-group');
    if (!group) return;
    input.classList.add('error');
    var errorEl = group.querySelector('.form-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(input) {
    input.classList.remove('error');
    var group = input.closest('.form-group');
    if (!group) return;
    var errorEl = group.querySelector('.form-error');
    if (errorEl) errorEl.textContent = '';
  }

  function clearAllErrors(form) {
    form.querySelectorAll('.form-control.error').forEach(function (el) {
      el.classList.remove('error');
    });
    form.querySelectorAll('.form-error').forEach(function (el) {
      el.textContent = '';
    });
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return /^05\d{8}$/.test(phone);
  }

  // ===== Tab Switching =====
  function initTabs() {
    document.querySelectorAll('.auth-tabs').forEach(function (tabsContainer) {
      tabsContainer.addEventListener('click', function (e) {
        var tab = e.target.closest('.auth-tab');
        if (!tab) return;

        tabsContainer.querySelectorAll('.auth-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');

        var target = tab.getAttribute('data-tab');
        var container = tabsContainer.closest('.auth-main') || tabsContainer.closest('.auth-container');
        var forms = container.querySelectorAll('.auth-form');
        forms.forEach(function (f) {
          f.classList.remove('active');
          clearAllErrors(f);
        });
        var targetForm = container.querySelector('#register' + target.charAt(0).toUpperCase() + target.slice(1)) ||
                         container.querySelector('#login' + target.charAt(0).toUpperCase() + target.slice(1));
        if (targetForm) targetForm.classList.add('active');
      });
    });
  }

  // ===== Login Form =====
  function initLoginForms() {
    document.querySelectorAll('form[id^="login"]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearAllErrors(form);
        var valid = true;

        var email = form.querySelector('[name="email"]');
        var password = form.querySelector('[name="password"]');

        if (!email.value.trim()) {
          showError(email, getT('common.required'));
          valid = false;
        } else if (!validateEmail(email.value.trim())) {
          showError(email, getT('common.error'));
          valid = false;
        }

        if (!password.value) {
          showError(password, getT('common.required'));
          valid = false;
        } else if (password.value.length < 6) {
          showError(password, getT('common.error'));
          valid = false;
        }

        if (valid && window.EdrakAPI) {
          var loginBtn = form.querySelector('button[type="submit"]');
          if (loginBtn) { loginBtn.disabled = true; loginBtn.textContent = getT('common.loading'); }

          window.EdrakAPI.auth.login(email.value.trim(), password.value)
            .then(function (data) {
              // Store user data
              if (data.user) localStorage.setItem('edrak_user', JSON.stringify(data.user));
              if (window.showToast) window.showToast(getT('common.success'), 'success');
              setTimeout(function () {
                var role = data.user && data.user.role;
                if (role === 'admin') window.location.href = 'dashboard.html';
                else window.location.href = '../index.html';
              }, 800);
            })
            .catch(function (err) {
              if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = getT('auth.login_btn'); }
              if (err.status === 401) {
                showError(email, getT('common.error'));
                showError(password, getT('common.error'));
              } else if (window.showToast) {
                window.showToast(err.message || getT('common.error'), 'error');
              }
            });
        }
      });

      form.querySelectorAll('.form-control').forEach(function (input) {
        input.addEventListener('input', function () {
          clearError(input);
        });
      });
    });
  }

  // ===== Register Form =====
  function initRegisterForms() {
    document.querySelectorAll('form[id^="register"]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearAllErrors(form);
        var valid = true;

        var name = form.querySelector('[name="name"]');
        var email = form.querySelector('[name="email"]');
        var phone = form.querySelector('[name="phone"]');
        var password = form.querySelector('[name="password"]');
        var confirmPassword = form.querySelector('[name="confirmPassword"]');
        var company = form.querySelector('[name="company"]');
        var crNumber = form.querySelector('[name="crNumber"]');
        var type = form.closest('.auth-container').querySelector('.auth-tab.active');
        var userType = type ? type.getAttribute('data-tab') : 'individual';

        if (name && !name.value.trim()) {
          showError(name, getT('common.required'));
          valid = false;
        }

        if (company && !company.value.trim() && userType === 'corporate') {
          showError(company, getT('common.required'));
          valid = false;
        }

        if (crNumber && !crNumber.value.trim() && userType === 'corporate') {
          showError(crNumber, getT('common.required'));
          valid = false;
        }

        if (email) {
          if (!email.value.trim()) {
            showError(email, getT('common.required'));
            valid = false;
          } else if (!validateEmail(email.value.trim())) {
            showError(email, getT('common.error'));
            valid = false;
          }
        }

        if (phone) {
          if (!phone.value.trim()) {
            showError(phone, getT('common.required'));
            valid = false;
          } else if (!validatePhone(phone.value.trim())) {
            showError(phone, getT('common.error'));
            valid = false;
          }
        }

        if (password) {
          if (!password.value) {
            showError(password, getT('common.required'));
            valid = false;
          } else if (password.value.length < 6) {
            showError(password, getT('common.error'));
            valid = false;
          }
        }

        if (confirmPassword) {
          if (password && password.value !== confirmPassword.value) {
            showError(confirmPassword, getT('common.error'));
            valid = false;
          }
        }

        if (valid && window.EdrakAPI) {
          var btn = form.querySelector('button[type="submit"]');
          if (btn) { btn.disabled = true; btn.textContent = getT('common.loading'); }

          var payload = {
            name: name ? name.value.trim() : '',
            email: email ? email.value.trim() : '',
            phone: phone ? phone.value.trim() : '',
            password: password ? password.value : '',
            type: userType
          };
          if (userType === 'corporate') {
            payload.company = company ? company.value.trim() : '';
            payload.crNumber = crNumber ? crNumber.value.trim() : '';
          }

          window.EdrakAPI.auth.register(payload)
            .then(function (data) {
              if (data.user) localStorage.setItem('edrak_user', JSON.stringify(data.user));
              if (window.showToast) window.showToast(getT('common.success'), 'success');
              setTimeout(function () { window.location.href = '../index.html'; }, 800);
            })
            .catch(function (err) {
              if (btn) { btn.disabled = false; btn.textContent = getT('auth.register_btn'); }
              if (err.status === 409) {
                showError(email, getT('common.error'));
              } else if (window.showToast) {
                window.showToast(err.message || getT('common.error'), 'error');
              }
            });
        }
      });

      form.querySelectorAll('.form-control').forEach(function (input) {
        input.addEventListener('input', function () {
          clearError(input);
        });
      });
    });
  }

  // ===== OTP Modal =====
  var otpTimerInterval = null;
  var otpSeconds = 30;

  function showOTPModal() {
    var backdrop = document.getElementById('otpBackdrop');
    var modal = document.getElementById('otpModal');
    if (backdrop) backdrop.classList.add('open');
    if (modal) modal.classList.add('open');
    startOTPTimer();
  }

  function hideOTPModal() {
    var backdrop = document.getElementById('otpBackdrop');
    var modal = document.getElementById('otpModal');
    if (backdrop) backdrop.classList.remove('open');
    if (modal) modal.classList.remove('open');
    clearInterval(otpTimerInterval);
  }

  function startOTPTimer() {
    otpSeconds = 30;
    var timerEl = document.getElementById('otpTimer');
    if (timerEl) timerEl.textContent = '00:30';
    clearInterval(otpTimerInterval);
    otpTimerInterval = setInterval(function () {
      otpSeconds--;
      if (timerEl) {
        var m = Math.floor(otpSeconds / 60);
        var s = otpSeconds % 60;
        timerEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      }
      if (otpSeconds <= 0) {
        clearInterval(otpTimerInterval);
        if (timerEl) timerEl.textContent = '00:00';
      }
    }, 1000);
  }

  function initOTP() {
    var closeBtn = document.getElementById('otpClose');
    var backdrop = document.getElementById('otpBackdrop');
    var verifyBtn = document.getElementById('otpVerifyBtn');
    var resendBtn = document.getElementById('otpResend');

    if (closeBtn) closeBtn.addEventListener('click', hideOTPModal);
    if (backdrop) backdrop.addEventListener('click', hideOTPModal);

    if (verifyBtn) {
      verifyBtn.addEventListener('click', function () {
        hideOTPModal();
        var toast = window.showToast || function (msg, type) { alert(msg); };
        if (window.showToast) {
          window.showToast(getT('common.success'), 'success');
        }
        setTimeout(function () {
          window.location.href = 'dashboard.html';
        }, 1000);
      });
    }

    if (resendBtn) {
      resendBtn.addEventListener('click', function () {
        startOTPTimer();
      });
    }

    // Auto-focus OTP inputs
    var otpInputs = document.querySelectorAll('.otp-input');
    otpInputs.forEach(function (input, index) {
      input.addEventListener('input', function () {
        if (this.value.length === 1 && index < otpInputs.length - 1) {
          otpInputs[index + 1].focus();
        }
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !this.value && index > 0) {
          otpInputs[index - 1].focus();
        }
        if (e.key === 'Enter') {
          verifyBtn.click();
        }
      });
    });
  }

  // ===== Forgot Password =====
  function initForgotPassword() {
    var showBtns = document.querySelectorAll('#showForgotBtn, #showForgotBtn2');
    var forgotForm = document.getElementById('forgotForm');
    var backBtn = document.getElementById('forgotBack');
    var forgotPwdForm = document.getElementById('forgotPasswordForm');

    showBtns.forEach(function (btn) {
      if (btn) {
        btn.addEventListener('click', function () {
          if (forgotForm) forgotForm.classList.add('open');
          var forms = document.querySelectorAll('.auth-form');
          forms.forEach(function (f) { f.style.display = 'none'; });
          var divider = document.querySelector('.auth-divider');
          if (divider) divider.style.display = 'none';
          var social = document.querySelector('.auth-social');
          if (social) social.style.display = 'none';
          var footer = document.querySelector('.auth-footer');
          if (footer) footer.style.display = 'none';
          var tabs = document.querySelector('.auth-tabs');
          if (tabs) tabs.style.display = 'none';
        });
      }
    });

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (forgotForm) forgotForm.classList.remove('open');
        var forms = document.querySelectorAll('.auth-form');
        forms.forEach(function (f) { f.style.display = ''; });
        var divider = document.querySelector('.auth-divider');
        if (divider) divider.style.display = '';
        var social = document.querySelector('.auth-social');
        if (social) social.style.display = '';
        var footer = document.querySelector('.auth-footer');
        if (footer) footer.style.display = '';
        var tabs = document.querySelector('.auth-tabs');
        if (tabs) tabs.style.display = '';
      });
    }

    if (forgotPwdForm) {
      forgotPwdForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = forgotPwdForm.querySelector('[name="email"]');
        if (email && email.value.trim() && validateEmail(email.value.trim())) {
          var forgotBtn = forgotPwdForm.querySelector('button[type="submit"]');
          if (forgotBtn) { forgotBtn.disabled = true; forgotBtn.textContent = getT('common.loading'); }
          if (window.EdrakAPI) {
            window.EdrakAPI.auth.forgotPassword(email.value.trim())
              .then(function () {
                if (window.showToast) window.showToast(getT('common.success'), 'success');
                backBtn.click();
              })
              .catch(function (err) {
                if (forgotBtn) { forgotBtn.disabled = false; forgotBtn.textContent = getT('auth.reset_btn'); }
                if (window.showToast) window.showToast(err.message || getT('common.error'), 'error');
              });
          } else {
            if (window.showToast) window.showToast(getT('common.success'), 'success');
            backBtn.click();
          }
        } else {
          showError(email || forgotPwdForm.querySelector('[name="email"]'), getT('common.error'));
        }
      });
    }
  }

  // ===== Social Login/Register =====
  function initSocial() {
    document.querySelectorAll('#googleLogin, #googleRegister, #appleLogin, #appleRegister').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showOTPModal();
      });
    });
  }

  // ===== Init =====
  function init() {
    initTabs();
    initLoginForms();
    initRegisterForms();
    initOTP();
    initForgotPassword();
    initSocial();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
