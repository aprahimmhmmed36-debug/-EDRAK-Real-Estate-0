// ===== EDRAK API Client =====
(function () {
  'use strict';

  var API_BASE = localStorage.getItem('edrak_api_base') || 'http://localhost:4000/api';

  function getToken() {
    return localStorage.getItem('edrak_token');
  }

  function getRefreshToken() {
    return localStorage.getItem('edrak_refresh_token');
  }

  function setTokens(accessToken, refreshToken) {
    if (accessToken) localStorage.setItem('edrak_token', accessToken);
    if (refreshToken) localStorage.setItem('edrak_refresh_token', refreshToken);
  }

  function clearTokens() {
    localStorage.removeItem('edrak_token');
    localStorage.removeItem('edrak_refresh_token');
  }

  function request(method, path, body, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      var url = API_BASE + path;
      var headers = { 'Content-Type': 'application/json' };

      var token = getToken();
      if (token) headers['Authorization'] = 'Bearer ' + token;

      var fetchOpts = {
        method: method,
        headers: headers
      };

      if (body && method !== 'GET') {
        fetchOpts.body = JSON.stringify(body);
      }

      fetch(url, fetchOpts)
        .then(function (response) {
          if (!response.ok) {
            return response.json().then(function (err) {
              var error = new Error(err.message || 'Request failed');
              error.status = response.status;
              error.code = err.error;
              throw error;
            }).catch(function (e) {
              if (e.status) throw e;
              var error = new Error('Request failed');
              error.status = response.status;
              throw error;
            });
          }
          return response.json();
        })
        .then(function (data) {
          if (opts.raw) resolve(data);
          else resolve(data);
        })
        .catch(function (err) {
          // Try refresh token on 401
          if (err.status === 401 && err.code === 'TokenExpired') {
            var refreshToken = getRefreshToken();
            if (refreshToken) {
              fetch(API_BASE + '/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: refreshToken })
              }).then(function (r) { return r.json(); })
                .then(function (data) {
                  if (data.accessToken) {
                    setTokens(data.accessToken, data.refreshToken);
                    // Retry original request
                    headers['Authorization'] = 'Bearer ' + data.accessToken;
                    fetch(url, fetchOpts).then(function (r) { return r.json(); }).then(resolve).catch(reject);
                  } else {
                    clearTokens();
                    reject(err);
                  }
                }).catch(function () {
                  clearTokens();
                  reject(err);
                });
            } else {
              clearTokens();
              reject(err);
            }
          } else {
            reject(err);
          }
        });
    });
  }

  // ===== API Methods =====
  var API = {
    setBaseUrl: function (url) { API_BASE = url; },

    // Auth
    auth: {
      login: function (email, password) {
        return request('POST', '/auth/login', { email: email, password: password }).then(function (data) {
          if (data.accessToken) setTokens(data.accessToken, data.refreshToken);
          return data;
        });
      },
      register: function (data) {
        return request('POST', '/auth/register', data).then(function (res) {
          if (res.accessToken) setTokens(res.accessToken, res.refreshToken);
          return res;
        });
      },
      me: function () { return request('GET', '/auth/me'); },
      verifyOTP: function (email, otp) { return request('POST', '/auth/verify-otp', { email: email, otp: otp }); },
      forgotPassword: function (email) { return request('POST', '/auth/forgot-password', { email: email }); },
      logout: function () { clearTokens(); }
    },

    // Properties
    properties: {
      list: function (params) {
        var qs = [];
        if (params) {
          Object.keys(params).forEach(function (k) {
            if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
              qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
            }
          });
        }
        var query = qs.length > 0 ? '?' + qs.join('&') : '';
        return request('GET', '/properties' + query);
      },
      get: function (id) { return request('GET', '/properties/' + id); },
      create: function (data) { return request('POST', '/properties', data); },
      update: function (id, data) { return request('PUT', '/properties/' + id, data); },
      delete: function (id) { return request('DELETE', '/properties/' + id); },
      featured: function () { return request('GET', '/properties/featured'); }
    },

    // Lands
    lands: {
      list: function (params) {
        var qs = [];
        if (params) {
          Object.keys(params).forEach(function (k) {
            if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
              qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
            }
          });
        }
        var query = qs.length > 0 ? '?' + qs.join('&') : '';
        return request('GET', '/lands' + query);
      },
      get: function (id) { return request('GET', '/lands/' + id); }
    },

    // Projects
    projects: {
      list: function (params) {
        var qs = [];
        if (params) {
          Object.keys(params).forEach(function (k) {
            if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
              qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
            }
          });
        }
        var query = qs.length > 0 ? '?' + qs.join('&') : '';
        return request('GET', '/projects' + query);
      },
      get: function (id) { return request('GET', '/projects/' + id); }
    },

    // Partners
    partners: {
      list: function (type) {
        var qs = type ? '?type=' + encodeURIComponent(type) : '';
        return request('GET', '/partners' + qs);
      },
      create: function (data) { return request('POST', '/partners', data); }
    },

    // Favorites
    favorites: {
      list: function () { return request('GET', '/favorites'); },
      toggle: function (itemId, type) { return request('POST', '/favorites', { itemId: itemId, type: type }); }
    },

    // Compare
    compare: {
      list: function () { return request('GET', '/compare'); },
      toggle: function (itemId) { return request('POST', '/compare', { itemId: itemId }); }
    },

    // Financing
    financing: {
      calculate: function (data) { return request('POST', '/financing/calculate', data); },
      apply: function (data) { return request('POST', '/financing/apply', data); },
      track: function (id) { return request('GET', '/financing/track/' + id); },
      list: function () { return request('GET', '/financing'); }
    },

    // AI
    ai: {
      evaluate: function (data) { return request('POST', '/ai/evaluate', data); },
      feasibility: function (data) { return request('POST', '/ai/feasibility', data); },
      marketAnalysis: function (data) { return request('POST', '/ai/market-analysis', data); },
      chat: function (message) { return request('POST', '/ai/chat', { message: message }); },
      costEstimate: function (data) { return request('POST', '/ai/cost-estimate', data); },
      contractReview: function (data) { return request('POST', '/ai/contract-review', data); }
    },

    // Contact
    contact: {
      send: function (data) { return request('POST', '/contact', data); }
    },

    // Dashboard
    dashboard: {
      stats: function () { return request('GET', '/dashboard/stats'); },
      activities: function () { return request('GET', '/dashboard/activities'); }
    },

    // Upload
    upload: {
      image: function (file) { return uploadFile('/upload/image', file); },
      document: function (file) { return uploadFile('/upload/document', file); },
      video: function (file) { return uploadFile('/upload/video', file); }
    },

    // Notifications
    notifications: {
      list: function () { return request('GET', '/notifications'); },
      unreadCount: function () { return request('GET', '/notifications/unread-count'); },
      markRead: function (id) { return request('PUT', '/notifications/' + id + '/read'); },
      markAllRead: function () { return request('PUT', '/notifications/read-all'); }
    },

    isLoggedIn: function () { return !!getToken(); },
    getToken: getToken
  };

  function uploadFile(path, file) {
    return new Promise(function (resolve, reject) {
      var formData = new FormData();
      formData.append('file', file);

      var xhr = new XMLHttpRequest();
      xhr.open('POST', API_BASE + path, true);
      xhr.setRequestHeader('Authorization', 'Bearer ' + getToken());

      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          try { reject(JSON.parse(xhr.responseText)); } catch (e) { reject({ error: 'UploadFailed' }); }
        }
      };

      xhr.onerror = function () { reject({ error: 'NetworkError' }); };
      xhr.send(formData);
    });
  }

  window.EdrakAPI = API;
})();
