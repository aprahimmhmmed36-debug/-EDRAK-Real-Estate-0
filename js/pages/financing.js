// ===== Financing Page (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;

  function formatCurrency(value) {
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    return lang === 'ar' ? value.toLocaleString('ar-SA') : value.toLocaleString('en-US');
  }

  function calculateMortgage() {
    var propertyValue = parseFloat(document.getElementById('calcPropertySlider').value) || 1000000;
    var downPercent = parseFloat(document.getElementById('calcDownSlider').value) || 20;
    var years = parseFloat(document.getElementById('calcYearsSlider').value) || 25;
    var annualRate = parseFloat(document.getElementById('calcRateSlider').value) || 4.5;

    document.getElementById('calcPropertyValue').textContent = formatCurrency(propertyValue);
    document.getElementById('calcDownPercent').textContent = downPercent;
    document.getElementById('calcYears').textContent = years;
    document.getElementById('calcRate').textContent = annualRate.toFixed(1);

    var updateDisplay = function (result) {
      document.getElementById('calcMonthlyResult').textContent = formatCurrency(Math.round(result.monthlyPayment));
      document.getElementById('calcFinancingAmount').textContent = formatCurrency(Math.round(result.loanAmount));
      document.getElementById('calcDownPayment').textContent = formatCurrency(Math.round(result.downPayment));
      document.getElementById('calcTotalPayment').textContent = formatCurrency(Math.round(result.totalPayment));
    };

    // Local calculation as instant display
    var downPayment = propertyValue * (downPercent / 100);
    var loanAmount = propertyValue - downPayment;
    var monthlyRate = (annualRate / 100) / 12;
    var numPayments = years * 12;
    var monthlyPayment;
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / numPayments;
    } else {
      monthlyPayment = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments) / (Math.pow(1 + monthlyRate, numPayments) - 1);
    }
    var totalPayment = monthlyPayment * numPayments;

    updateDisplay({ monthlyPayment: monthlyPayment, loanAmount: loanAmount, downPayment: downPayment, totalPayment: totalPayment });

    // Then get server-side calculation
    if (api) {
      api.financing.calculate({ propertyValue: propertyValue, downPayment: downPayment, years: years, rate: annualRate }).then(updateDisplay).catch(function () {});
    }
  }

  function submitFinancingForm(e) {
    e.preventDefault();
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var data = {
      fullName: document.getElementById('finName') ? document.getElementById('finName').value : '',
      email: document.getElementById('finEmail') ? document.getElementById('finEmail').value : '',
      phone: document.getElementById('finPhone') ? document.getElementById('finPhone').value : '',
      propertyValue: document.getElementById('finPropertyValue') ? document.getElementById('finPropertyValue').value : '',
      downPayment: document.getElementById('finDownPayment') ? document.getElementById('finDownPayment').value : '',
      employment: document.getElementById('finEmployment') ? document.getElementById('finEmployment').value : '',
      monthlyIncome: document.getElementById('finIncome') ? document.getElementById('finIncome').value : ''
    };

    var btn = e.target.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = t('contact.sending'); }

    var done = function () {
      if (btn) { btn.disabled = false; btn.textContent = t('financing.apply'); }
      if (window.showToast) window.showToast(t('financing.form_success'), 'success');
      e.target.reset();
    };

    var fail = function () {
      if (btn) { btn.disabled = false; btn.textContent = t('financing.apply'); }
      if (window.showToast) window.showToast(t('contact.error'), 'error');
    };

    if (api) {
      api.financing.apply(data).then(done).catch(fail);
    } else {
      done();
    }
  }
  window.submitFinancingForm = submitFinancingForm;

  function trackApplication() {
    var input = document.getElementById('trackInput');
    var statusEl = document.getElementById('trackStatus');
    var iconEl = document.getElementById('trackIcon');
    var textEl = document.getElementById('trackStatusText');
    var descEl = document.getElementById('trackStatusDesc');
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };

    if (!input || !input.value.trim()) {
      statusEl.className = 'track-status';
      return;
    }

    statusEl.className = 'track-status show';
    var id = input.value.trim().toUpperCase();

    var render = function (result) {
      iconEl.textContent = result.icon;
      textEl.textContent = result.text;
      descEl.textContent = result.desc;
      statusEl.classList.add(result.statusClass);
    };

    if (api) {
      api.financing.track(id).then(function (res) {
        if (res.status === 'approved') render({ icon: '✅', text: t('financing.track_approved'), desc: t('financing.track_approved'), statusClass: 'approved' });
        else if (res.status === 'rejected') render({ icon: '❌', text: t('financing.track_rejected'), desc: t('financing.track_rejected'), statusClass: 'rejected' });
        else render({ icon: '⏳', text: t('financing.track_pending'), desc: t('financing.track_pending'), statusClass: 'pending' });
      }).catch(function () {
        render({ icon: '⏳', text: t('financing.track_pending'), desc: t('financing.track_pending_desc'), statusClass: 'pending' });
      });
    } else {
      if (id === 'FIN-001') render({ icon: '✅', text: t('financing.track_approved'), desc: t('financing.track_approved'), statusClass: 'approved' });
      else if (id === 'FIN-002') render({ icon: '❌', text: t('financing.track_rejected'), desc: t('financing.track_rejected'), statusClass: 'rejected' });
      else render({ icon: '⏳', text: t('financing.track_pending'), desc: t('financing.track_pending_desc'), statusClass: 'pending' });
    }
  }
  window.trackApplication = trackApplication;

  function initFinancing() {
    calculateMortgage();
    var sliders = ['calcPropertySlider', 'calcDownSlider', 'calcYearsSlider', 'calcRateSlider'];
    sliders.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', calculateMortgage);
    });
    document.addEventListener('languageChanged', calculateMortgage);

    var loading = document.getElementById('loadingOverlay');
    if (loading) loading.style.display = 'none';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFinancing);
  } else {
    initFinancing();
  }
})();
