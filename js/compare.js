// ===== Compare System (API-connected) =====
(function () {
  'use strict';

  var api = window.EdrakAPI;

  function toggleCompare(id) {
    var storage = window.EdrakStorage;

    if (api) {
      api.compare.toggle(id).then(function (res) {
        var added = res.added;
        var msg = added ? 'Added to comparison' : 'Removed from comparison';
        var type2 = added ? 'success' : 'warning';
        if (window.showToast) window.showToast(msg, type2);
        updateCompareUI(id, added);
      }).catch(function () {
        toggleCompareLocal(id);
      });
    } else {
      toggleCompareLocal(id);
    }
  }

  function toggleCompareLocal(id) {
    var storage = window.EdrakStorage;
    if (!storage) return;

    var isComp = storage.isCompare(id);
    if (isComp) {
      storage.removeCompare(id);
      if (window.showToast) window.showToast('Removed from comparison', 'warning');
    } else {
      var compareList = storage.getCompare();
      if (compareList.length >= 4) {
        if (window.showToast) window.showToast('Maximum 4 items for comparison', 'error');
        return;
      }
      storage.addCompare(id);
      if (window.showToast) window.showToast('Added to comparison', 'success');
    }
    updateCompareUI(id, storage.isCompare(id));
  }

  function updateCompareUI(id, isComp) {
    var btns = document.querySelectorAll('.compare-btn[data-id="' + id + '"]');
    btns.forEach(function (btn) {
      btn.classList.toggle('active', isComp);
      btn.textContent = isComp ? '⇔' : '⇆';
    });
  }

  window.toggleCompare = toggleCompare;
})();
