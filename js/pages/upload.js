// ===== Upload Page JS =====
(function () {
  'use strict';

  var currentStep = 1;
  var totalSteps = 3;
  var uploadedFiles = { images: [], videos: [], documents: [] };

  function getT(key) {
    return window.EdrakLang ? window.EdrakLang.t(key) : key;
  }

  // ===== Step Navigation =====
  function goToStep(step) {
    if (step < 1 || step > totalSteps) return;
    currentStep = step;

    document.querySelectorAll('.upload-step-content').forEach(function (el) {
      el.classList.remove('active');
    });
    var target = document.querySelector('.upload-step-content[data-step="' + step + '"]');
    if (target) target.classList.add('active');

    document.querySelectorAll('.upload-step').forEach(function (el) {
      var s = parseInt(el.getAttribute('data-step'), 10);
      el.classList.remove('active', 'completed');
      if (s === step) el.classList.add('active');
      else if (s < step) el.classList.add('completed');
    });

    updateButtons();
    updateProgress();
  }

  function updateButtons() {
    var prevBtn = document.getElementById('prevStepBtn');
    var nextBtn = document.getElementById('nextStepBtn');
    var submitBtn = document.getElementById('submitBtn');

    if (prevBtn) {
      prevBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
    }

    if (nextBtn && submitBtn) {
      if (currentStep === totalSteps) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-flex';
      } else {
        nextBtn.style.display = 'inline-flex';
        submitBtn.style.display = 'none';
      }
    }
  }

  function updateProgress() {
    var pct = Math.round(((currentStep - 1) / (totalSteps - 1)) * 100);
    var fill = document.getElementById('uploadProgressFill');
    var text = document.getElementById('uploadProgressText');
    if (fill) fill.style.width = pct + '%';
    if (text) text.textContent = pct + '%';
  }

  function initStepNav() {
    var nextBtn = document.getElementById('nextStepBtn');
    var prevBtn = document.getElementById('prevStepBtn');

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (validateStep(currentStep)) {
          goToStep(currentStep + 1);
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToStep(currentStep - 1);
      });
    }
  }

  // ===== Validation =====
  function validateStep(step) {
    var content = document.querySelector('.upload-step-content[data-step="' + step + '"]');
    if (!content) return true;

    var inputs = content.querySelectorAll('[required]');
    var valid = true;

    inputs.forEach(function (input) {
      var group = input.closest('.form-group');
      if (!group) return;
      var errorEl = group.querySelector('.form-error');
      input.classList.remove('error');
      if (errorEl) errorEl.textContent = '';

      if (!input.value.trim()) {
        input.classList.add('error');
        if (errorEl) errorEl.textContent = getT('common.required');
        valid = false;
      }
    });

    return valid;
  }

  function clearErrors() {
    document.querySelectorAll('.form-control.error').forEach(function (el) {
      el.classList.remove('error');
    });
    document.querySelectorAll('.form-error').forEach(function (el) {
      el.textContent = '';
    });
  }

  // ===== File Upload - Drag & Drop =====
  function initFileUpload(areaId, inputId, listId, fileType, acceptedTypes, maxSize) {
    var area = document.getElementById(areaId);
    var input = document.getElementById(inputId);
    var list = document.getElementById(listId);
    if (!area || !input || !list) return;

    var files = uploadedFiles[fileType] || [];
    var maxSizeMB = maxSize || 10;

    // Drag events
    area.addEventListener('dragover', function (e) {
      e.preventDefault();
      area.classList.add('dragover');
    });

    area.addEventListener('dragleave', function () {
      area.classList.remove('dragover');
    });

    area.addEventListener('drop', function (e) {
      e.preventDefault();
      area.classList.remove('dragover');
      handleFiles(e.dataTransfer.files, fileType, acceptedTypes, maxSizeMB);
    });

    // Click / input change
    input.addEventListener('change', function () {
      handleFiles(this.files, fileType, acceptedTypes, maxSizeMB);
      this.value = '';
    });

    function handleFiles(fileList, type, accepted, maxMB) {
      var validFiles = [];
      for (var i = 0; i < fileList.length; i++) {
        var file = fileList[i];
        var ext = file.name.split('.').pop().toLowerCase();

        if (accepted && accepted.indexOf('.' + ext) === -1) {
          showFileError(getT('upload.error_format') || 'Invalid file format: ' + file.name);
          continue;
        }

        if (file.size > maxMB * 1024 * 1024) {
          showFileError((getT('upload.max_size') || 'Max size 10MB') + ': ' + file.name);
          continue;
        }

        validFiles.push(file);
      }

      if (validFiles.length > 0) {
        files = files.concat(validFiles);
        uploadedFiles[type] = files;
        renderFilePreviews(list, files, type);
      }
    }

    function showFileError(msg) {
      area.classList.add('has-error');
      setTimeout(function () { area.classList.remove('has-error'); }, 2000);
    }
  }

  function renderFilePreviews(container, files, type) {
    if (!container) return;
    container.innerHTML = files.map(function (file, index) {
      var isImage = file.type && file.type.indexOf('image') === 0;
      var icon = isImage ? '' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';
      var size = (file.size / 1024 / 1024).toFixed(1) + ' MB';
      var src = isImage ? URL.createObjectURL(file) : '';
      return '<div class="file-preview-item">' +
        (isImage ? '<img src="' + src + '" alt="' + file.name + '">' : '<div class="file-preview-icon">' + icon + '<span>' + file.name.substring(0, 10) + '</span></div>') +
        '<button type="button" class="file-preview-remove" data-type="' + type + '" data-index="' + index + '">&times;</button>' +
        '</div>';
    }).join('');

    // Remove handlers
    container.querySelectorAll('.file-preview-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = this.getAttribute('data-type');
        var idx = parseInt(this.getAttribute('data-index'), 10);
        if (uploadedFiles[t]) {
          uploadedFiles[t].splice(idx, 1);
          renderFilePreviews(container, uploadedFiles[t], t);
        }
      });
    });
  }

  // ===== Form Submission =====
  function initFormSubmit() {
    var form = document.getElementById('uploadForm');
    if (!form) return;
    var api = window.EdrakAPI;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      if (!validateStep(currentStep)) return;

      var fill = document.getElementById('uploadProgressFill');
      var text = document.getElementById('uploadProgressText');
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      var formData = new FormData(form);

      // Append uploaded files
      if (uploadedFiles.images) uploadedFiles.images.forEach(function (f) { formData.append('images', f); });
      if (uploadedFiles.videos) uploadedFiles.videos.forEach(function (f) { formData.append('videos', f); });
      if (uploadedFiles.documents) uploadedFiles.documents.forEach(function (f) { formData.append('documents', f); });

      var updateProgress = function (pct) {
        if (fill) fill.style.width = pct + '%';
        if (text) text.textContent = pct + '%';
      };

      var onSuccess = function () {
        updateProgress(100);
        if (window.showToast) showToast(getT('upload.success_msg') || getT('common.success'), 'success');
        setTimeout(function () { window.location.href = 'dashboard.html'; }, 1500);
      };

      var onError = function () {
        if (btn) btn.disabled = false;
        if (window.showToast) showToast(getT('common.error'), 'error');
        updateProgress(0);
      };

      if (api) {
        api.upload.property(formData, function (pct) { updateProgress(Math.round(pct)); })
          .then(onSuccess)
          .catch(onError);
      } else {
        // Simulated fallback
        var pct = 0;
        var interval = setInterval(function () {
          pct += Math.floor(Math.random() * 15) + 5;
          if (pct >= 100) { clearInterval(interval); onSuccess(); }
          else updateProgress(pct);
        }, 400);
      }
    });
  }

  // ===== Save Draft =====
  function initSaveDraft() {
    var btn = document.getElementById('saveDraftBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (window.showToast) {
        showToast(getT('common.success'), 'success');
      }
    });
  }

  // ===== Preview =====
  function initPreview() {
    var previewBtn = document.getElementById('previewBtn');
    var backdrop = document.getElementById('previewBackdrop');
    var modal = document.getElementById('previewModal');
    var closeBtn = document.getElementById('previewClose');
    var body = document.getElementById('previewBody');

    if (previewBtn) {
      previewBtn.addEventListener('click', function () {
        var form = document.getElementById('uploadForm');
        var data = {};
        if (form) {
          var fd = new FormData(form);
          fd.forEach(function (value, key) { data[key] = value; });
        }

        var html = '';
        html += '<div class="preview-section"><h4>' + getT('upload.title_field') + '</h4><p>' + (data.title || '—') + '</p></div>';
        html += '<div class="preview-section"><h4>' + getT('upload.description') + '</h4><p>' + (data.description || '—') + '</p></div>';
        html += '<div class="preview-section"><h4>' + getT('upload.price') + '</h4><p>' + (data.price || '—') + '</p></div>';
        html += '<div class="preview-section"><h4>' + getT('upload.category') + '</h4><p>' + (data.category || '—') + '</p></div>';
        html += '<div class="preview-section"><h4>' + getT('upload.status') + '</h4><p>' + (data.status || '—') + '</p></div>';

        if (uploadedFiles.images.length > 0) {
          html += '<div class="preview-section"><h4>' + getT('upload.images_title') + '</h4><div class="preview-images">';
          uploadedFiles.images.forEach(function (f) {
            if (f.type && f.type.indexOf('image') === 0) {
              html += '<img src="' + URL.createObjectURL(f) + '" alt="">';
            }
          });
          html += '</div></div>';
        }

        if (uploadedFiles.documents.length > 0) {
          html += '<div class="preview-section"><h4>' + getT('upload.documents_title') + '</h4><p>' + uploadedFiles.documents.length + ' ' + getT('common.files') + '</p></div>';
        }

        if (body) body.innerHTML = html;

        if (backdrop) backdrop.classList.add('open');
        if (modal) modal.classList.add('open');
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (backdrop) backdrop.classList.remove('open');
      if (modal) modal.classList.remove('open');
    });

    if (backdrop) backdrop.addEventListener('click', function () {
      backdrop.classList.remove('open');
      if (modal) modal.classList.remove('open');
    });
  }

  // ===== Init =====
  function init() {
    goToStep(1);
    initStepNav();
    initFormSubmit();
    initSaveDraft();
    initPreview();

    initFileUpload('imageUploadArea', 'imageInput', 'imagePreviewList', 'images', ['.jpg', '.jpeg', '.png'], 10);
    initFileUpload('videoUploadArea', 'videoInput', 'videoPreviewList', 'videos', ['.mp4', '.mov', '.avi'], 50);
    initFileUpload('docUploadArea', 'docInput', 'docPreviewList', 'documents', ['.pdf', '.doc', '.docx'], 10);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
